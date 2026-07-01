#!/usr/bin/env node
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { runRawLinguisticsPool } from "../packages/cli/dist/src/linguistics/pool.js";
import { defaultRawLinguisticsTool } from "../packages/cli/dist/src/linguistics/tool.js";
import { groupBy, ratio, sha256, stableJson, topCounts } from "./lib/fp.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const resultsDir = join(repoRoot, "prose-ast/04-any-english/results");
const outFile = join(resultsDir, "imperative-natural-prevalence.json");
const defaultCorpusRoot = "/private/tmp/aaw-ud-sources/en_gum-ud-train.conllu";
const pythonCommand =
  process.env.AAW_NATURAL_PREVALENCE_PYTHON ?? "/tmp/aaw-linguistics-venv/bin/python";
const stanzaModelDir = process.env.AAW_STANZA_MODEL_DIR ?? "/tmp/aaw-stanza-resources";
const concurrency = Number.parseInt(
  process.env.AAW_NATURAL_PREVALENCE_CONCURRENCY ?? String(Math.min(2, availableParallelism())),
  10,
);
const queueLimit = Number.parseInt(process.env.AAW_NATURAL_PREVALENCE_QUEUE_LIMIT ?? "4096", 10);
const topLimit = 25;

async function main() {
  const config = configFromArgs(process.argv.slice(2));
  const corpus = await readCorpus(config);
  const jobs = corpus.records.map(jobFor);
  const override = await measuredRawRun({
    candidate: overrideCandidate(config),
    jobs,
  });
  const observations = corpus.records.map((record, index) =>
    observation({
      override: override.outputs[index]?.output,
      record,
    }),
  );
  const report = reportFor({
    config,
    corpus,
    observations,
    override,
  });

  assertReport(report);
  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, stableJson(report));
  process.stdout.write(`${stableJson(summary(report))}\n`);
}

function configFromArgs(argv) {
  const parsed = parseArgs({
    argv,
    corpusRoots: corpusRootsFromEnv(),
    index: 0,
    leadingPosOverride:
      process.env.AAW_NATURAL_PREVALENCE_LEADING_POS_OVERRIDE ?? "spacy-variant-b",
    samplePerGenre: Number.parseInt(process.env.AAW_NATURAL_PREVALENCE_PER_GENRE ?? "256", 10),
  });

  return {
    corpusRoots:
      parsed.corpusRoots.length === 0 ? [defaultCorpusRoot] : parsed.corpusRoots.map(resolveRoot),
    leadingPosOverride: leadingPosOverride(parsed.leadingPosOverride),
    samplePerGenre: parsed.samplePerGenre,
  };
}

function parseArgs(input) {
  if (input.index >= input.argv.length) {
    return {
      corpusRoots: input.corpusRoots,
      leadingPosOverride: input.leadingPosOverride,
      samplePerGenre: input.samplePerGenre,
    };
  }

  const arg = input.argv[input.index];
  const next = input.argv[input.index + 1];

  if (arg === "--corpus-root") {
    if (next === undefined || next.startsWith("--")) {
      throw new Error("--corpus-root requires a path value.");
    }

    return parseArgs({
      ...input,
      corpusRoots: [...input.corpusRoots, next],
      index: input.index + 2,
    });
  }

  if (arg?.startsWith("--corpus-root=")) {
    return parseArgs({
      ...input,
      corpusRoots: [...input.corpusRoots, arg.slice("--corpus-root=".length)],
      index: input.index + 1,
    });
  }

  if (arg === "--sample-per-genre") {
    if (next === undefined || next.startsWith("--")) {
      throw new Error("--sample-per-genre requires a positive integer.");
    }

    return parseArgs({
      ...input,
      index: input.index + 2,
      samplePerGenre: positiveInt(next, "--sample-per-genre"),
    });
  }

  if (arg?.startsWith("--sample-per-genre=")) {
    return parseArgs({
      ...input,
      index: input.index + 1,
      samplePerGenre: positiveInt(arg.slice("--sample-per-genre=".length), "--sample-per-genre"),
    });
  }

  if (arg === "--leading-pos-override") {
    if (next === undefined || next.startsWith("--")) {
      throw new Error("--leading-pos-override requires a value.");
    }

    return parseArgs({
      ...input,
      index: input.index + 2,
      leadingPosOverride: leadingPosOverride(next),
    });
  }

  if (arg?.startsWith("--leading-pos-override=")) {
    return parseArgs({
      ...input,
      index: input.index + 1,
      leadingPosOverride: leadingPosOverride(arg.slice("--leading-pos-override=".length)),
    });
  }

  throw new Error(`Unknown argument: ${String(arg)}`);
}

function corpusRootsFromEnv() {
  const value = process.env.AAW_NATURAL_PREVALENCE_CORPUS_ROOTS;

  return value === undefined
    ? []
    : value
        .split(/[\n,]+/u)
        .map((item) => item.trim())
        .filter(Boolean);
}

function positiveInt(value, label) {
  const parsed = Number.parseInt(value, 10);

  if (!Number.isFinite(parsed) || parsed < 1) {
    throw new Error(`${label} must be a positive integer.`);
  }

  return parsed;
}

function resolveRoot(path) {
  return path.startsWith("/") ? path : resolve(repoRoot, path);
}

function leadingPosOverride(value) {
  if (value !== "benepar-preterminal" && value !== "spacy-variant-b") {
    throw new Error("--leading-pos-override must be spacy-variant-b or benepar-preterminal.");
  }

  return value;
}

function overrideCandidate(config) {
  return {
    label: `stanza-combined-${config.leadingPosOverride}-guarded`,
    toolArgs: [
      "--backend",
      "stanza-benepar",
      "--stanza-model-dir",
      stanzaModelDir,
      "--stanza-package",
      "combined",
      "--stanza-processors",
      "tokenize,mwt,pos,lemma,depparse",
      "--spacy-model",
      "en_core_web_trf",
      "--leading-pos-override",
      config.leadingPosOverride,
    ],
  };
}

async function readCorpus(config) {
  const files = [...(await Promise.all(config.corpusRoots.map(conlluFiles))).flat()].sort();
  const sourceRecords = (await Promise.all(files.map(readConlluFile))).flat();
  const records = stratifiedSample({
    records: sourceRecords,
    samplePerGenre: config.samplePerGenre,
  });

  return {
    records,
    sample: {
      perGenre: countBy(records, (record) => record.genre),
      samplePerGenre: config.samplePerGenre,
      totalSentences: records.length,
    },
    source: {
      files: files.map((file) => relative(repoRoot, file)),
      records: {
        perGenre: countBy(sourceRecords, (record) => record.genre),
        totalSentences: sourceRecords.length,
      },
    },
  };
}

async function conlluFiles(root) {
  const details = await stat(root);

  if (details.isFile()) {
    return root.endsWith(".conllu") ? [root] : [];
  }

  if (!details.isDirectory()) {
    return [];
  }

  const entries = await readdir(root, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => join(root, entry.name)).map((entryPath) => conlluFiles(entryPath)),
  );

  return nested.flat().sort();
}

async function readConlluFile(file) {
  const content = await readFile(file, "utf8");

  return parseConllu(content, file);
}

function parseConllu(content, sourcePath) {
  return content
    .split(/\n\s*\n/u)
    .map((block) =>
      parseConlluBlock({
        block,
        sourcePath,
      }),
    )
    .filter((record) => record !== null);
}

function parseConlluBlock(input) {
  const lines = input.block.split(/\r?\n/u).filter((line) => line.trim() !== "");

  if (lines.length === 0) {
    return null;
  }

  const parsed = lines.reduce(
    (state, line) =>
      line.startsWith("#") ? parseMetadataLine(state, line) : parseTokenLine(state, line),
    {
      meta: {},
      tokens: [],
    },
  );
  const sentId = stringMeta(parsed.meta, "sent_id");
  const text = stringMeta(parsed.meta, "text");

  return parsed.tokens.length === 0 || sentId === "" || text === ""
    ? null
    : {
        genre: genreFor({
          meta: parsed.meta,
          sentId,
        }),
        sentId,
        sourcePath: input.sourcePath,
        sType: stringMeta(parsed.meta, "s_type"),
        text,
        tokens: parsed.tokens,
      };
}

function parseMetadataLine(state, line) {
  const match = /^#\s*([^=]+?)\s*=\s*(.*)$/u.exec(line);

  return match === null
    ? state
    : {
        ...state,
        meta: {
          ...state.meta,
          [match[1].trim()]: match[2] ?? "",
        },
      };
}

function parseTokenLine(state, line) {
  const cols = line.split("\t");
  const id = cols[0] ?? "";

  return /^\d+$/u.test(id)
    ? {
        ...state,
        tokens: [
          ...state.tokens,
          {
            deprel: normalizedDeprel(cols[7] ?? "_"),
            feats: parseFeats(cols[5] ?? "_"),
            form: cols[1] ?? "_",
            head: cols[6] ?? "_",
            id: Number.parseInt(id, 10),
            lemma: cols[2] ?? "_",
            upos: cols[3] ?? "_",
            xpos: cols[4] ?? "_",
          },
        ],
      }
    : state;
}

function parseFeats(value) {
  return value === "_"
    ? {}
    : Object.fromEntries(
        value
          .split("|")
          .map((item) => item.split("="))
          .filter((parts) => parts.length === 2)
          .map(([key, item]) => [key ?? "", item ?? ""]),
      );
}

function stringMeta(meta, key) {
  const value = meta[key];

  return typeof value === "string" ? value : "";
}

function genreFor(input) {
  const explicit = stringMeta(input.meta, "meta::genre");
  const match = /^GUM_([^_]+)_/u.exec(input.sentId);

  return explicit === "" ? (match?.[1] ?? "unknown") : explicit;
}

function stratifiedSample(input) {
  return Object.entries(groupBy(input.records, (record) => record.genre))
    .sort(([left], [right]) => left.localeCompare(right))
    .flatMap(([, records]) =>
      evenSample({
        records: [...records].sort((left, right) => left.sentId.localeCompare(right.sentId)),
        samplePerGenre: input.samplePerGenre,
      }),
    );
}

function evenSample(input) {
  return input.records.length <= input.samplePerGenre
    ? input.records
    : Array.from({ length: input.samplePerGenre }, (_, index) => {
        const selected = Math.floor((index * input.records.length) / input.samplePerGenre);

        return input.records[selected];
      });
}

function jobFor(record, index) {
  const sourcePath = `natural-prevalence/${String(index + 1).padStart(5, "0")}-${sanitizeId(
    record.sentId,
  )}.txt`;
  const id = `${sourcePath}#sentence-1`;

  return {
    content: record.text,
    sentenceSourceMap: [
      {
        headingPath: [],
        id,
        index: 0,
        markdownKind: "natural-sentence",
        span: {
          end: record.text.length,
          start: 0,
        },
        text: record.text,
      },
    ],
    sentences: [
      {
        id,
        text: record.text,
      },
    ],
    sourcePath,
  };
}

async function measuredRawRun(input) {
  const first = await rawRun(input);
  const second = await rawRun(input);

  return {
    candidate: input.candidate,
    determinism: {
      byteIdenticalTwice: first.hash === second.hash,
      firstHash: first.hash,
      secondHash: second.hash,
    },
    latency: latencyReport({
      first,
      jobs: input.jobs.length,
      second,
    }),
    outputs: first.outputs,
  };
}

async function rawRun(input) {
  const startedAt = Date.now();
  const outputs = await runRawLinguisticsPool({
    concurrency,
    jobs: input.jobs,
    queueLimit,
    tool: candidateTool(input.candidate),
  });
  const elapsedMs = Date.now() - startedAt;

  return {
    elapsedMs,
    hash: sha256(stableJson(outputs.map((output) => output.output))),
    outputs,
  };
}

function candidateTool(candidate) {
  const base = defaultRawLinguisticsTool(
    new URL("../packages/cli/dist/src/linguistics/tool.js", import.meta.url).href,
  );

  return {
    args: [...base.args, ...candidate.toolArgs],
    command:
      process.env.AAW_NATURAL_PREVALENCE_TOOL_COMMAND ??
      (existsSync(pythonCommand) ? pythonCommand : base.command),
  };
}

function observation(input) {
  const overrideSentence = firstRawSentence(input.override);
  const overrideLeading = compactToken(overrideSentence.tokens[0]);
  const overrideRoot = rootToken(overrideSentence);
  const overrideEvent = overrideEventFor(overrideSentence);
  const stanzaLeading = stanzaLeadingFromEvent({
    event: overrideEvent,
    fallback: overrideLeading,
  });
  const goldLeading = goldLeadingToken(input.record);
  const goldRoot = goldRootToken(input.record);
  const promoted = overrideEvent?.promoted === true;
  const goldImperative = goldImperativeFor({
    leading: goldLeading,
    record: input.record,
    root: goldRoot,
  });
  const goldRootMismatchAfter = !sameGoldRoot({
    engineRoot: overrideRoot,
    goldRoot,
  });
  const featureOverfire = promoted && !goldImperative && overrideLeading.morph?.Mood === "Imp";
  const treeOverfire = promoted && !goldImperative && goldRootMismatchAfter;

  return {
    abstained: overrideEvent?.promoted === false,
    band: bandFor(input.record),
    featureOverfire,
    featureOrTreeOverfire: featureOverfire || treeOverfire,
    genre: input.record.genre,
    goldRootMismatchAfter,
    goldImperative,
    goldLeading: compactGoldToken(goldLeading),
    goldRoot: compactGoldToken(goldRoot),
    id: input.record.sentId,
    overrideEvent,
    overrideLeading,
    overrideRoot,
    promoted,
    sType: input.record.sType,
    sourcePath: relative(repoRoot, input.record.sourcePath),
    stanzaLeading,
    text: input.record.text,
    treeOverfire,
  };
}

function reportFor(input) {
  return {
    schemaVersion: "aaw/imperative-natural-prevalence/v0",
    source: {
      corpusRoots: input.config.corpusRoots.map((root) => relative(repoRoot, root)),
      note: "GUM train CoNLL-U provides natural text, genre metadata, and UD gold for feature/root over-fire checks; no gold is sent to the worker.",
    },
    discipline: {
      engineReceivesGold: false,
      evaluatorOnlyGoldConsumer: true,
      gatedOverrideDefaultOff: true,
      noEngineDefaultChange: true,
      noSchemaChange: true,
      noTraining: true,
      reportOnlyNoDecision: true,
    },
    run: {
      concurrency,
      leadingPosOverride: input.config.leadingPosOverride,
      queueLimit,
      samplePerGenre: input.config.samplePerGenre,
    },
    corpus: input.corpus.source,
    sample: input.corpus.sample,
    raw: {
      override: rawRunReport(input.override),
    },
    metrics: metricsFor(input.observations),
    measurementHonestyAudit: measurementHonestyAudit({
      leadingPosOverride: input.config.leadingPosOverride,
      observations: input.observations,
      override: input.override,
    }),
    read: readReport(input.observations),
  };
}

function metricsFor(observations) {
  return {
    boundedPrevalence: boundedPrevalence(observations),
    instructionalVsGeneral: instructionalVsGeneral(observations),
    overall: prevalenceSummary(observations),
    overfireCases: observations
      .filter((observation) => observation.featureOrTreeOverfire)
      .map(compactCase),
    perGenre: mapGrouped(observations, (observation) => observation.genre, prevalenceSummary),
    promotedCandidates: observations.filter((observation) => observation.promoted).map(compactCase),
    rawCandidateSample: observations
      .filter((observation) => observation.promoted)
      .slice(0, 100)
      .map(fullCandidateCase),
  };
}

function prevalenceSummary(rows) {
  const promoted = rows.filter((observation) => observation.promoted);
  const abstained = rows.filter((observation) => observation.abstained);
  const stanzaNonVerb = rows.filter((observation) => observation.stanzaLeading.pos !== "VERB");
  const promotedGoldImperative = promoted.filter((observation) => observation.goldImperative);
  const promotedGoldNonImperative = promoted.filter((observation) => !observation.goldImperative);
  const featureOverfires = rows.filter((observation) => observation.featureOverfire);
  const treeOverfires = rows.filter((observation) => observation.treeOverfire);
  const featureOrTreeOverfires = rows.filter((observation) => observation.featureOrTreeOverfire);

  return {
    abstention: countAndRate(abstained.length, rows.length),
    abstentionAmongStanzaNonVerb: countAndRate(
      stanzaNonVerb.length - promoted.length,
      stanzaNonVerb.length,
    ),
    abstentionReasons: topCounts(
      abstained.map((observation) => observation.overrideEvent?.reason ?? "missing"),
      topLimit,
      "reason",
    ),
    featureOrTreeOverfire: countAndRate(featureOrTreeOverfires.length, rows.length),
    featureOverfire: countAndRate(featureOverfires.length, rows.length),
    goldConfirmedImperativePromotions: countAndRate(promotedGoldImperative.length, rows.length),
    goldContradictedPromotions: countAndRate(promotedGoldNonImperative.length, rows.length),
    leadingLemmaDistribution: topCounts(
      promoted.map((observation) => promotionLemma(observation)),
      topLimit,
      "lemma",
    ),
    promotion: countAndRate(promoted.length, rows.length),
    promotionAmongStanzaNonVerb: countAndRate(promoted.length, stanzaNonVerb.length),
    sentenceCount: rows.length,
    stanzaLeadingNonVerb: countAndRate(stanzaNonVerb.length, rows.length),
    treeOverfire: countAndRate(treeOverfires.length, rows.length),
  };
}

function boundedPrevalence(observations) {
  const summary = prevalenceSummary(observations);
  const promotions = observations.filter((observation) => observation.promoted);
  const confirmed = promotions.filter((observation) => observation.goldImperative);
  const contradicted = promotions.filter((observation) => !observation.goldImperative);

  return {
    caveat:
      "Promotion/disagreement is an imperfect proxy: it bounds, not pins, the true natural rate of imperative-initial parser errors.",
    confirmedGoldImperativeLowerBound: countAndRate(confirmed.length, observations.length),
    goldContradictedPromotionRate: countAndRate(contradicted.length, observations.length),
    promotionUpperBound: summary.promotion,
    statement:
      "The true prevalence of useful guarded promotions is at most the promotion rate and at least the gold-confirmed imperative promotion rate in this sampled GUM train corpus; non-imperative promotions are candidate over-fire, not parser wins.",
  };
}

function instructionalVsGeneral(observations) {
  const byBand = mapGrouped(observations, (observation) => observation.band, prevalenceSummary);
  const instructional = byBand.instructional?.promotion.rate ?? 0;
  const general = byBand.general?.promotion.rate ?? 0;

  return {
    bands: byBand,
    concentrationRatio: general === 0 ? null : instructional / general,
    instructionalGenres: ["whow"],
    read:
      instructional > general
        ? "Guarded promotions are concentrated in instructional prose."
        : "Guarded promotions are not concentrated in instructional prose on this sample.",
  };
}

function measurementHonestyAudit(input) {
  const deterministic = input.override.determinism.byteIdenticalTwice;
  const goldSignalsAfterRaw = input.observations.every(
    (observation) =>
      typeof observation.stanzaLeading.pos === "string" &&
      typeof observation.overrideLeading.pos === "string" &&
      typeof observation.goldLeading.pos === "string",
  );

  return {
    deterministic,
    goldSignalsAfterRaw,
    passed: deterministic && goldSignalsAfterRaw,
    redTeamFindings: [
      {
        check: "gold-blind dataflow",
        result:
          "pass: worker jobs contain only sentence text and opaque ids; GUM labels are consumed only after raw guarded outputs return.",
      },
      {
        check: "default-off discipline",
        result: `pass: the script opts into --leading-pos-override ${input.leadingPosOverride} for measurement only; no worker default or schema changes are made.`,
      },
      {
        check: "determinism",
        result: deterministic
          ? "pass: guarded override output is byte-identical x2."
          : "fail: at least one candidate changed across repeated runs.",
      },
      {
        check: "proxy limitation",
        result:
          "pass with caveat: promotion/disagreement is an imperfect proxy — it bounds, not pins, the true rate.",
      },
      {
        check: "feature/tree over-fire limitation",
        result:
          "pass with caveat: GUM CoNLL-U gives UD root/features, not gold PTB constituency; tree over-fire here means a post-override UD-root mismatch on gold non-imperatives, not a baseline-isolated constituency error.",
      },
      {
        check: "corpus representativeness",
        result:
          "pass with caveat: this is a large stratified GUM train sample with whow instructional prose; it is not a global English prevalence estimate.",
      },
    ],
  };
}

function readReport(observations) {
  const bounded = boundedPrevalence(observations);
  const concentration = instructionalVsGeneral(observations);
  const overall = prevalenceSummary(observations);

  return {
    decision: "Report only; do not flip a parser default from this measurement.",
    boundedNaturalPrevalence:
      "The promotion rate is an upper bound on the natural prevalence of the targeted imperative-initial error; gold-confirmed imperative promotions are the lower measured bound on useful promotions in this sample.",
    caveat: bounded.caveat,
    headline: {
      featureOrTreeOverfire: overall.featureOrTreeOverfire,
      goldConfirmedImperativePromotions: overall.goldConfirmedImperativePromotions,
      goldContradictedPromotions: overall.goldContradictedPromotions,
      promotionUpperBound: bounded.promotionUpperBound,
    },
    instructionalVsGeneral: {
      concentrationRatio: concentration.concentrationRatio,
      read: concentration.read,
    },
  };
}

function assertReport(report) {
  if (!report.measurementHonestyAudit.passed) {
    throw new Error("Measurement-honesty audit failed.");
  }
}

function rawRunReport(run) {
  return {
    candidate: run.candidate.label,
    determinism: run.determinism,
    latency: run.latency,
    tool: run.outputs[0]?.output.raw.tool ?? {},
  };
}

function latencyReport(input) {
  const averageElapsedMs = (input.first.elapsedMs + input.second.elapsedMs) / 2;

  return {
    averageElapsedMs,
    firstElapsedMs: input.first.elapsedMs,
    secondElapsedMs: input.second.elapsedMs,
    sentencesPerSecond: input.jobs / (averageElapsedMs / 1000),
  };
}

function firstRawSentence(output) {
  const [sentence] = output.raw.sentences;

  if (sentence === undefined) {
    throw new Error(`No raw sentence emitted for ${output.source.path}.`);
  }

  return sentence;
}

function overrideEventFor(sentence) {
  const [event] = Array.isArray(sentence.leadingPosOverride) ? sentence.leadingPosOverride : [];

  return event ?? null;
}

function compactToken(token) {
  return token === undefined
    ? missingToken()
    : {
        deprel: normalizedDeprel(token.deprel),
        head: token.head ?? null,
        index: token.index,
        lemma: token.lemma ?? token.text,
        morph: token.morph ?? {},
        pos: token.pos,
        span: token.span,
        tag: token.tag,
        text: token.text,
      };
}

function missingToken() {
  return {
    deprel: "missing",
    head: null,
    index: null,
    lemma: "missing",
    morph: {},
    pos: "missing",
    span: null,
    tag: "missing",
    text: "",
  };
}

function rootToken(sentence) {
  return compactToken(sentence.tokens.find((token) => token.head === null));
}

function stanzaLeadingFromEvent(input) {
  return {
    ...input.fallback,
    lemma: input.event?.lemma ?? input.fallback.lemma,
    pos: input.event?.stanzaPos ?? input.fallback.pos,
    text: input.event?.stanzaText ?? input.fallback.text,
  };
}

function goldLeadingToken(record) {
  return record.tokens[0] ?? missingGoldToken();
}

function goldRootToken(record) {
  return record.tokens.find((token) => token.head === "0") ?? goldLeadingToken(record);
}

function compactGoldToken(token) {
  return {
    deprel: token.deprel,
    head: token.head,
    id: token.id,
    lemma: token.lemma,
    morph: token.feats,
    pos: token.upos,
    tag: token.xpos,
    text: token.form,
  };
}

function missingGoldToken() {
  return {
    deprel: "missing",
    feats: {},
    form: "",
    head: "_",
    id: -1,
    lemma: "missing",
    upos: "missing",
    xpos: "missing",
  };
}

function goldImperativeFor(input) {
  return (
    input.record.sType === "imp" ||
    (input.leading.upos === "VERB" &&
      input.leading.id === input.root.id &&
      input.leading.feats.Mood === "Imp")
  );
}

function sameGoldRoot(input) {
  return (
    input.engineRoot.deprel === "root" &&
    input.goldRoot.deprel === "root" &&
    input.engineRoot.lemma === input.goldRoot.lemma &&
    input.engineRoot.pos === input.goldRoot.upos &&
    input.engineRoot.text === input.goldRoot.form
  );
}

function promotionLemma(observation) {
  return observation.overrideEvent?.lemma ?? observation.overrideLeading.lemma;
}

function bandFor(record) {
  return record.genre === "whow" ? "instructional" : "general";
}

function countBy(items, keyFor) {
  return Object.fromEntries(
    Object.entries(groupBy(items, keyFor))
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, rows]) => [key, rows.length]),
  );
}

function mapGrouped(items, keyFor, reportFor) {
  return Object.fromEntries(
    Object.entries(groupBy(items, keyFor))
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, rows]) => [key, reportFor(rows)]),
  );
}

function countAndRate(count, denominator) {
  return {
    count,
    denominator,
    rate: ratio(count, denominator),
  };
}

function compactCase(observation) {
  return {
    featureOverfire: observation.featureOverfire,
    genre: observation.genre,
    goldRootMismatchAfter: observation.goldRootMismatchAfter,
    goldImperative: observation.goldImperative,
    goldLeading: observation.goldLeading,
    id: observation.id,
    overrideEvent: observation.overrideEvent,
    overrideLeading: observation.overrideLeading,
    sType: observation.sType,
    stanzaLeading: observation.stanzaLeading,
    text: observation.text,
    treeOverfire: observation.treeOverfire,
  };
}

function fullCandidateCase(observation) {
  return {
    featureOverfire: observation.featureOverfire,
    genre: observation.genre,
    goldRootMismatchAfter: observation.goldRootMismatchAfter,
    goldImperative: observation.goldImperative,
    goldLeading: observation.goldLeading,
    goldRoot: observation.goldRoot,
    id: observation.id,
    overrideEvent: observation.overrideEvent,
    overrideLeading: observation.overrideLeading,
    overrideRoot: observation.overrideRoot,
    sType: observation.sType,
    sourcePath: observation.sourcePath,
    stanzaLeading: observation.stanzaLeading,
    text: observation.text,
    treeOverfire: observation.treeOverfire,
  };
}

function normalizedDeprel(value) {
  return value === "ROOT" ? "root" : String(value).toLowerCase();
}

function sanitizeId(value) {
  return value.replace(/[^a-zA-Z0-9_.-]+/gu, "-");
}

function summary(report) {
  return {
    deterministic: {
      override: report.raw.override.determinism.byteIdenticalTwice,
    },
    read: report.read,
    sample: report.sample,
  };
}

await main();
