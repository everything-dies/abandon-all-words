#!/usr/bin/env node
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { runRawLinguisticsPool } from "../packages/cli/dist/src/linguistics/pool.js";
import { defaultRawLinguisticsTool } from "../packages/cli/dist/src/linguistics/tool.js";
import { groupBy, nodeList, ratio, sha256, stableJson, topCounts } from "./lib/fp.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const goldDir = join(repoRoot, "prose-ast/04-any-english/gold");
const resultsDir = join(repoRoot, "prose-ast/04-any-english/results");
const oodGoldFile = join(goldDir, "imperative-ood-validation.json");
const hybridGoldFile = join(goldDir, "a1-hybrid.json");
const outFile = join(resultsDir, "imperative-override-experiment.json");
const verbNetDir = process.env.AAW_VERBNET_DIR ?? "/tmp/aaw-verbnet/verbnet";
const stanzaModelDir = process.env.AAW_STANZA_MODEL_DIR ?? "/tmp/aaw-stanza-resources";
const concurrency = Number.parseInt(
  process.env.AAW_OVERRIDE_CONCURRENCY ?? String(Math.min(2, availableParallelism())),
  10,
);
const queueLimit = Number.parseInt(process.env.AAW_OVERRIDE_QUEUE_LIMIT ?? "4096", 10);
const topLimit = 25;

const variants = [
  {
    label: "A-construction-lexicon",
    signals: ["constructionLexicon"],
  },
  {
    label: "B-spacy-arbitrated",
    signals: ["spacyArbitrated"],
  },
  {
    label: "A-union-B",
    signals: ["constructionLexicon", "spacyArbitrated"],
  },
  {
    intersection: true,
    label: "A-intersection-B",
    signals: ["constructionLexicon", "spacyArbitrated"],
  },
];

async function main() {
  const lexicon = await readVerbNetLexicon();
  const gold = await readGold();
  const jobs = gold.records.map(jobFor);
  const stanza = await measuredRawRun({
    candidate: stanzaCandidate(),
    jobs,
  });
  const spacy = await measuredRawRun({
    candidate: spacyCandidate(),
    jobs,
  });
  const joined = gold.records.map((record, index) =>
    joinedRecord({
      lexicon,
      record,
      spacyOutput: spacy.outputs[index]?.output,
      stanzaOutput: stanza.outputs[index]?.output,
    }),
  );
  const report = {
    schemaVersion: "aaw/imperative-override-experiment/v0",
    source: {
      golds: [relative(repoRoot, oodGoldFile), relative(repoRoot, hybridGoldFile)],
      lexicalResources: {
        verbNet: {
          classCount: lexicon.classCount,
          fileCount: lexicon.fileCount,
          lemmaCount: lexicon.lemmas.size,
          path: verbNetDir,
          sha256: lexicon.sha256,
        },
        wordNet: {
          status: "not-installed",
          note: "NLTK WordNet corpus is absent in this environment; variant A uses the existing VerbNet data reader only.",
        },
      },
    },
    discipline: {
      engineReceivesGold: false,
      evaluatorOnlyGoldConsumer: true,
      existingRatifiedGoldsOnly: true,
      noEngineDefaultChange: true,
      noSchemaChange: true,
      noTraining: true,
      reportOnlyNoDecision: true,
    },
    run: {
      concurrency,
      oodControls: gold.oodControls,
      oodImperatives: gold.oodImperatives,
      queueLimit,
      records: gold.records.length,
    },
    raw: {
      spacyTransformer: rawRunReport(spacy),
      stanzaCombined: rawRunReport(stanza),
    },
    baseline: baselineReport(joined),
    variants: variants.map((variant) =>
      variantReport({
        joined,
        variant,
      }),
    ),
    measurementHonestyAudit: measurementHonestyAudit({
      joined,
      spacy,
      stanza,
    }),
    read: readExperiment(joined),
  };

  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, stableJson(report));
  process.stdout.write(`${stableJson(summary(report))}\n`);
}

function stanzaCandidate() {
  return {
    label: "stanza-combined",
    toolArgs: [
      "--backend",
      "stanza",
      "--stanza-model-dir",
      stanzaModelDir,
      "--stanza-package",
      "combined",
      "--stanza-processors",
      "tokenize,mwt,pos,lemma,depparse",
    ],
  };
}

function spacyCandidate() {
  return {
    label: "spacy-transformer",
    toolArgs: ["--backend", "spacy-benepar", "--spacy-model", "en_core_web_trf"],
  };
}

async function readGold() {
  const [ood, hybrid] = await Promise.all([readOodGold(), readHybridGold()]);
  const records = [...ood.records, ...hybrid.records];

  return {
    oodControls: ood.records.filter((record) => record.clauseType === "declarative").length,
    oodImperatives: ood.records.filter((record) => record.clauseType === "imperative").length,
    records,
  };
}

async function readOodGold() {
  const parsed = JSON.parse(await readFile(oodGoldFile, "utf8"));
  const rows = Array.isArray(parsed.sentences) ? parsed.sentences : [];

  return {
    records: rows.map((row, index) => ({
      clauseType: stringValue(row.clauseType, `ood row ${String(index)} clauseType`),
      goldLeading: {
        pos: stringValue(row.leading?.pos, `ood row ${String(index)} leading.pos`),
        text: stringValue(row.leading?.text, `ood row ${String(index)} leading.text`),
      },
      id: stringValue(row.id, `ood row ${String(index)} id`),
      index,
      source: typeof row.source === "string" ? row.source : "unknown",
      text: stringValue(row.text, `ood row ${String(index)} text`),
      tier: "imperative-ood",
    })),
  };
}

async function readHybridGold() {
  const parsed = JSON.parse(await readFile(hybridGoldFile, "utf8"));
  const rows = Array.isArray(parsed.sentences) ? parsed.sentences : [];

  return {
    records: rows.map((sentence, index) => {
      const [leading] = tokenNodes(sentence);

      return {
        clauseType: "gold-sentence",
        goldLeading: {
          pos: stringAttr(leading, "pos") ?? "missing",
          text: leading?.text ?? "",
        },
        id: stringValue(sentence.attrs?.sent_id, `hybrid row ${String(index)} sent_id`),
        index,
        source: typeof sentence.attrs?.genre === "string" ? sentence.attrs.genre : "unknown",
        text: sentence.text,
        tier: "gum-hybrid-canary",
      };
    }),
  };
}

function jobFor(record, index) {
  const id = `override/${String(index + 1).padStart(4, "0")}.txt#sentence-1`;

  return {
    content: record.text,
    sentenceSourceMap: [
      {
        headingPath: [],
        id,
        index: 0,
        markdownKind: "gold-sentence",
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
    sourcePath: `override/${String(index + 1).padStart(4, "0")}.txt`,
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
    outputs: first.outputs,
  };
}

async function rawRun(input) {
  const outputs = await runRawLinguisticsPool({
    concurrency,
    jobs: input.jobs,
    queueLimit,
    tool: candidateTool(input.candidate),
  });

  return {
    hash: sha256(stableJson(outputs.map((output) => output.output))),
    outputs,
  };
}

function candidateTool(candidate) {
  const base = defaultRawLinguisticsTool(
    new URL("../packages/cli/dist/src/linguistics/tool.js", import.meta.url).href,
  );
  const localVenv = "/tmp/aaw-linguistics-venv/bin/python";

  return {
    args: [...base.args, ...candidate.toolArgs],
    command:
      process.env.AAW_OVERRIDE_TOOL_COMMAND ?? (existsSync(localVenv) ? localVenv : base.command),
  };
}

function joinedRecord(input) {
  const stanzaSentence = firstRawSentence(input.stanzaOutput);
  const spacySentence = firstRawSentence(input.spacyOutput);
  const [stanzaLeading] = stanzaSentence.tokens;
  const spacyAligned = alignedSpacyLeading({
    spacyTokens: spacySentence.tokens,
    stanzaToken: stanzaLeading,
  });
  const signals = promotionSignals({
    lexicon: input.lexicon,
    spacyToken: spacyAligned,
    stanzaSentence,
    stanzaToken: stanzaLeading,
  });

  return {
    ...input.record,
    signals,
    spacyLeading: compactToken(spacyAligned),
    stanzaLeading: compactToken(stanzaLeading),
  };
}

function promotionSignals(input) {
  const stanzaNonVerb = input.stanzaToken?.pos !== "VERB";
  const clauseInitial = input.stanzaToken?.index === 0 && input.stanzaToken?.span?.start === 0;
  const noNsubj = input.stanzaSentence.tokens.every(
    (token) => baseDeprel(normalizedDeprel(token.deprel)) !== "nsubj",
  );
  const lemma = normalizedLemma(input.stanzaToken?.lemma ?? input.stanzaToken?.text ?? "");
  const verbNetVerb = input.lexicon.lemmas.has(lemma);
  const spacySpanAligned =
    input.stanzaToken !== undefined &&
    input.spacyToken !== undefined &&
    sameSpan(input.stanzaToken.span, input.spacyToken.span);
  const spacyVerb = input.spacyToken?.pos === "VERB";

  return {
    constructionLexicon: stanzaNonVerb && clauseInitial && noNsubj && verbNetVerb,
    diagnostics: {
      clauseInitial,
      lemma,
      noNsubj,
      spacySpanAligned,
      spacyVerb,
      stanzaNonVerb,
      verbNetVerb,
    },
    spacyArbitrated: stanzaNonVerb && spacyVerb && spacySpanAligned,
  };
}

function variantReport(input) {
  const observations = input.joined.map((record) =>
    variantObservation({
      record,
      variant: input.variant,
    }),
  );

  return {
    abstention: abstentionReport({
      joined: input.joined,
      observations,
      variant: input.variant,
    }),
    canary: overfireCanary(observations),
    label: input.variant.label,
    ood: oodReport(observations),
    promotedTokenAttrs: {
      lemma: "stanza leading lemma",
      morph: {
        Mood: "Imp",
        Person: "2",
        VerbForm: "Fin",
      },
      pos: "VERB",
    },
    promotions: promotionReport(observations),
  };
}

function variantObservation(input) {
  const promoted = variantPromotes({
    record: input.record,
    variant: input.variant,
  });
  const enginePos = promoted ? "VERB" : input.record.stanzaLeading.pos;
  const baselineMistag = goldLeadingVerb(input.record) && input.record.stanzaLeading.pos !== "VERB";
  const afterMistag = goldLeadingVerb(input.record) && enginePos !== "VERB";
  const overfire =
    goldLeadingNonVerb(input.record) && input.record.stanzaLeading.pos !== "VERB" && promoted;

  return {
    after: {
      lemma: promoted ? input.record.signals.diagnostics.lemma : input.record.stanzaLeading.lemma,
      morph: promoted
        ? {
            Mood: "Imp",
            Person: "2",
            VerbForm: "Fin",
          }
        : input.record.stanzaLeading.morph,
      pos: enginePos,
    },
    baselineMistag,
    fixed: baselineMistag && !afterMistag,
    goldLeading: input.record.goldLeading,
    id: input.record.id,
    newError: overfire,
    overfire,
    promoted,
    signals: input.record.signals,
    source: input.record.source,
    stanzaLeading: input.record.stanzaLeading,
    text: input.record.text,
    tier: input.record.tier,
  };
}

function variantPromotes(input) {
  const values = input.variant.signals.map((signal) => input.record.signals[signal] === true);

  return input.variant.intersection === true
    ? values.every((value) => value)
    : values.some((value) => value);
}

function baselineReport(joined) {
  const observations = joined.map((record) => ({
    goldLeading: record.goldLeading,
    id: record.id,
    mistag: goldLeadingVerb(record) && record.stanzaLeading.pos !== "VERB",
    overfire: goldLeadingNonVerb(record) && record.stanzaLeading.pos === "VERB",
    source: record.source,
    stanzaLeading: record.stanzaLeading,
    text: record.text,
    tier: record.tier,
  }));

  return {
    canary: baselineCanary(observations),
    ood: baselineOodReport(observations),
  };
}

function baselineOodReport(observations) {
  const rows = observations.filter((observation) => observation.tier === "imperative-ood");

  return {
    ...baselineOodSummary(rows),
    perSource: mapGrouped(
      rows,
      (row) => row.source,
      (sourceRows) => baselineOodSummary(sourceRows),
    ),
  };
}

function baselineOodSummary(rows) {
  const imperativeRows = rows.filter((observation) => observation.goldLeading.pos === "VERB");
  const residual = imperativeRows.filter((observation) => observation.mistag);

  return {
    leadingVerbResidual: countAndRate(residual.length, imperativeRows.length),
    residualCases: residual.map(compactBaselineCase),
  };
}

function baselineCanary(observations) {
  const canaryRows = observations.filter(
    (observation) =>
      observation.tier === "gum-hybrid-canary" ||
      (observation.tier === "imperative-ood" && observation.goldLeading.pos !== "VERB"),
  );
  const nonVerbRows = canaryRows.filter((observation) => observation.goldLeading.pos !== "VERB");
  const overfires = nonVerbRows.filter((observation) => observation.overfire);

  return {
    goldLeadingNonVerbCount: nonVerbRows.length,
    overfire: countAndRate(overfires.length, nonVerbRows.length),
    overfireCases: overfires.map(compactBaselineCase),
    sentenceCount: canaryRows.length,
  };
}

function oodReport(observations) {
  const rows = observations.filter((observation) => observation.tier === "imperative-ood");
  const summary = oodSummary(rows);

  return {
    ...summary,
    perSource: mapGrouped(rows, (row) => row.source, oodSummary),
  };
}

function oodSummary(rows) {
  const imperativeRows = rows.filter((observation) => observation.goldLeading.pos === "VERB");
  const residual = imperativeRows.filter((observation) => observation.after.pos !== "VERB");
  const baselineResidual = imperativeRows.filter((observation) => observation.baselineMistag);

  return {
    baselineResidual: countAndRate(baselineResidual.length, imperativeRows.length),
    fixes: rows.filter((observation) => observation.fixed).map(compactCase),
    leadingVerbResidual: countAndRate(residual.length, imperativeRows.length),
    newErrors: rows.filter((observation) => observation.newError).map(compactCase),
    residualCases: residual.map(compactCase),
  };
}

function overfireCanary(observations) {
  const canaryRows = observations.filter(
    (observation) =>
      observation.tier === "gum-hybrid-canary" ||
      (observation.tier === "imperative-ood" && observation.goldLeading.pos !== "VERB"),
  );
  const nonVerbRows = canaryRows.filter((observation) => observation.goldLeading.pos !== "VERB");
  const overfires = nonVerbRows.filter((observation) => observation.overfire);

  return {
    goldLeadingNonVerbCount: nonVerbRows.length,
    overfire: countAndRate(overfires.length, nonVerbRows.length),
    overfireCases: overfires.map(compactCase),
    sentenceCount: canaryRows.length,
  };
}

function abstentionReport(input) {
  const stanzaNonVerb = input.joined.filter((record) => record.stanzaLeading.pos !== "VERB");
  const spacyEligible = stanzaNonVerb.filter(
    (record) => record.signals.diagnostics.spacySpanAligned,
  );
  const observationsById = Object.fromEntries(input.observations.map((item) => [item.id, item]));
  const promoted = stanzaNonVerb.filter((record) => observationsById[record.id]?.promoted === true);

  return input.variant.label === "B-spacy-arbitrated"
    ? {
        abstainedAmongStanzaNonVerb: countAndRate(
          stanzaNonVerb.length - promoted.length,
          stanzaNonVerb.length,
        ),
        spanMatchedAmongStanzaNonVerb: countAndRate(spacyEligible.length, stanzaNonVerb.length),
      }
    : {
        abstainedAmongStanzaNonVerb: null,
        spanMatchedAmongStanzaNonVerb: null,
      };
}

function promotionReport(observations) {
  const promoted = observations.filter((observation) => observation.promoted);

  return {
    count: promoted.length,
    leadingTextDistribution: topCounts(
      promoted.map((observation) => observation.stanzaLeading.text),
      topLimit,
      "text",
      "share",
    ),
    sourceDistribution: topCounts(
      promoted.map((observation) => observation.source),
      topLimit,
      "source",
      "share",
    ),
  };
}

function readExperiment(joined) {
  const reports = variants.map((variant) =>
    variantReport({
      joined,
      variant,
    }),
  );
  const ranked = [...reports].sort(
    (left, right) =>
      left.ood.leadingVerbResidual.rate - right.ood.leadingVerbResidual.rate ||
      left.canary.overfire.rate - right.canary.overfire.rate,
  );
  const best = ranked[0];

  return {
    bestMeasuredVariant: best?.label ?? null,
    killCriterion:
      reports.filter((report) => report.canary.overfire.count > 0).length === 0
        ? "no canary overfire"
        : "one or more variants overfire the canary",
    linguistPredictionCheck: linguistPredictionCheck(reports),
    recommendation:
      "Report only: a shipping override would change the precision contract and needs the separate auditor/Fernando decision tier.",
  };
}

function linguistPredictionCheck(reports) {
  const union = reports.find((report) => report.label === "A-union-B");
  const a = reports.find((report) => report.label === "A-construction-lexicon");
  const b = reports.find((report) => report.label === "B-spacy-arbitrated");

  return {
    aFixesNotB: (a?.ood.fixes ?? []).filter(
      (fix) => !(b?.ood.fixes ?? []).some((candidate) => candidate.id === fix.id),
    ),
    unionFixes: union?.ood.fixes ?? [],
  };
}

function measurementHonestyAudit(input) {
  const deterministic =
    input.stanza.determinism.byteIdenticalTwice && input.spacy.determinism.byteIdenticalTwice;
  const canaryPresent =
    input.joined.filter(
      (record) =>
        record.tier === "gum-hybrid-canary" ||
        (record.tier === "imperative-ood" && record.goldLeading.pos !== "VERB"),
    ).length > 0;
  const rawSignalsBeforeGoldScoring = input.joined.every(
    (record) =>
      typeof record.stanzaLeading.pos === "string" &&
      typeof record.signals.constructionLexicon === "boolean" &&
      typeof record.signals.spacyArbitrated === "boolean",
  );

  return {
    canaryPresent,
    deterministic,
    passed: deterministic && canaryPresent && rawSignalsBeforeGoldScoring,
    rawSignalsBeforeGoldScoring,
    redTeamFindings: [
      {
        check: "gold-blind dataflow",
        result:
          "pass: raw workers receive only sentence text plus opaque ids; gold labels are consumed only by the evaluator.",
      },
      {
        check: "asymmetric override",
        result:
          "pass: variants only promote Stanza non-VERB leading tokens to VERB; no demotion path exists.",
      },
      {
        check: "canary population",
        result:
          "pass: over-fire is measured on gold-known non-VERB leaders from a1-hybrid plus the OOD controls.",
      },
      {
        check: "determinism",
        result: deterministic ? "pass: Stanza and spaCy raw joins are byte-identical x2." : "fail",
      },
    ],
  };
}

async function readVerbNetLexicon() {
  const files = (await readdir(verbNetDir)).filter((file) => file.endsWith(".xml")).sort();
  const records = await Promise.all(
    files.map(async (file) => ({
      content: await readFile(join(verbNetDir, file), "utf8"),
      file,
    })),
  );
  const lemmas = new Set(
    records.flatMap((record) =>
      [...record.content.matchAll(/<MEMBER\s+[^>]*name="([^"]+)"/gu)].flatMap((match) => {
        const lemma = normalizedLemma(match[1] ?? "");

        return lemma === "" ? [] : [lemma];
      }),
    ),
  );
  const classCount = records.filter((record) => /<VNCLASS\s/u.test(record.content)).length;

  if (lemmas.size === 0) {
    throw new Error(`VerbNet lexicon is empty at ${verbNetDir}.`);
  }

  return {
    classCount,
    fileCount: files.length,
    lemmas,
    sha256: sha256(records.flatMap((record) => [record.file, "\0", record.content, "\0"]).join("")),
  };
}

function firstRawSentence(output) {
  const [sentence] = output.raw.sentences;

  if (sentence === undefined) {
    throw new Error(`No raw sentence emitted for ${output.source.path}`);
  }

  return sentence;
}

function alignedSpacyLeading(input) {
  const matching = input.spacyTokens.filter(
    (token) => input.stanzaToken !== undefined && sameSpan(token.span, input.stanzaToken.span),
  );
  const [token] = matching;

  return matching.length === 1 ? token : undefined;
}

function compactToken(token) {
  return token === undefined
    ? {
        deprel: "missing",
        head: null,
        index: null,
        lemma: "missing",
        morph: {},
        pos: "missing",
        span: null,
        tag: "missing",
        text: "",
      }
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

function compactCase(observation) {
  return {
    after: observation.after,
    gold: observation.goldLeading,
    id: observation.id,
    signals: observation.signals,
    source: observation.source,
    stanzaLeading: observation.stanzaLeading,
    text: observation.text,
    tier: observation.tier,
  };
}

function compactBaselineCase(observation) {
  return {
    gold: observation.goldLeading,
    id: observation.id,
    source: observation.source,
    stanzaLeading: observation.stanzaLeading,
    text: observation.text,
    tier: observation.tier,
  };
}

function tokenNodes(node) {
  return nodeList(node, (item) => item?.kind === "Token");
}

function goldLeadingVerb(record) {
  return record.goldLeading.pos === "VERB";
}

function goldLeadingNonVerb(record) {
  return record.goldLeading.pos !== "VERB";
}

function mapGrouped(items, keyFor, reportFor) {
  return Object.fromEntries(
    Object.entries(groupBy(items, keyFor))
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, rows]) => [key, reportFor(rows)]),
  );
}

function rawRunReport(run) {
  return {
    determinism: run.determinism,
    label: run.candidate.label,
    tool: run.outputs[0]?.output.raw.tool ?? {},
  };
}

function sameSpan(left, right) {
  return left?.start === right?.start && left?.end === right?.end;
}

function stringAttr(node, key) {
  const value = node?.attrs?.[key];

  return typeof value === "string" ? value : null;
}

function stringValue(value, label) {
  if (typeof value !== "string") {
    throw new Error(`${label} must be a string.`);
  }

  return value;
}

function normalizedDeprel(value) {
  return value === "ROOT" ? "root" : String(value).toLowerCase();
}

function baseDeprel(value) {
  return String(value).split(":")[0] ?? String(value);
}

function normalizedLemma(value) {
  return value.toLowerCase().replace(/_/gu, " ").trim();
}

function countAndRate(count, denominator) {
  return {
    count,
    denominator,
    rate: ratio(count, denominator),
  };
}

function summary(report) {
  return {
    baseline: report.baseline.ood.leadingVerbResidual,
    read: report.read,
    variants: report.variants.map((variant) => ({
      canaryOverfire: variant.canary.overfire,
      label: variant.label,
      oodResidual: variant.ood.leadingVerbResidual,
      promotions: variant.promotions.count,
    })),
  };
}

await main();
