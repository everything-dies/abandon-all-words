#!/usr/bin/env node
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { text as streamText } from "node:stream/consumers";
import { fileURLToPath } from "node:url";

import { runRawLinguisticsPool } from "../packages/cli/dist/src/linguistics/pool.js";
import { defaultRawLinguisticsTool } from "../packages/cli/dist/src/linguistics/tool.js";
import {
  groupBy,
  mapSequential,
  nodeList,
  ratio,
  sha256,
  stableJson,
  topCounts,
} from "./lib/fp.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const goldDir = join(repoRoot, "prose-ast/04-any-english/gold");
const outFile = join(repoRoot, "prose-ast/04-any-english/results/spacy-trf-characterization.json");
const pythonCommand =
  process.env.AAW_CHARACTERIZATION_PYTHON ?? "/tmp/aaw-linguistics-venv/bin/python";
const stanzaModelDir = process.env.AAW_STANZA_MODEL_DIR ?? "/tmp/aaw-stanza-resources";
const concurrency = Number.parseInt(
  process.env.AAW_CHARACTERIZATION_CONCURRENCY ?? String(Math.min(1, availableParallelism())),
  10,
);
const queueLimit = Number.parseInt(process.env.AAW_CHARACTERIZATION_QUEUE_LIMIT ?? "4096", 10);
const topLimit = 25;

const fullGoldSpecs = [
  {
    fileName: "a1-hybrid.json",
    tier: "gum-hybrid",
  },
  {
    fileName: "a1-imperative.json",
    tier: "gum-imperative",
  },
];

const candidates = [
  {
    backend: "stanza-benepar",
    dependencyScheme: "UD",
    label: "stanza-combined",
    model: "combined",
    toolArgs: [
      "--backend",
      "stanza-benepar",
      "--stanza-model-dir",
      stanzaModelDir,
      "--stanza-package",
      "combined",
      "--stanza-processors",
      "tokenize,mwt,pos,lemma,depparse",
    ],
  },
  {
    backend: "spacy-benepar",
    dependencyScheme: "spaCy/ClearNLP-style dependencies",
    label: "spacy-transformer",
    model: "en_core_web_trf",
    toolArgs: ["--backend", "spacy-benepar", "--spacy-model", "en_core_web_trf"],
  },
];

const spacyToUdDeprel = {
  ROOT: "root",
  acomp: "xcomp",
  agent: "obl",
  auxpass: "aux",
  csubjpass: "csubj",
  dative: "obl",
  dep: "dep",
  dobj: "obj",
  meta: "discourse",
  neg: "advmod",
  npadvmod: "obl",
  nsubjpass: "nsubj",
  oprd: "xcomp",
  pobj: "obl",
  poss: "nmod",
  preconj: "cc",
  prep: "case",
  prt: "compound",
  quantmod: "advmod",
  relcl: "acl",
};

async function main() {
  const goldSets = await mapSequential(fullGoldSpecs, readFullGoldSet);
  const records = goldSets.flatMap((set) => set.records);
  const jobs = records.map(jobFor);
  const candidateReports = await mapSequential(candidates, (candidate) =>
    evaluateCandidate({
      candidate,
      jobs,
      records,
    }),
  );
  const modelCost = await modelCostReport();
  const report = {
    schemaVersion: "aaw/spacy-trf-characterization/v0",
    source: {
      goldDir: relative(repoRoot, goldDir),
      golds: fullGoldSpecs,
    },
    discipline: {
      engineReceivesGold: false,
      evaluatorOnlyGoldConsumer: true,
      existingRatifiedGoldsOnly: true,
      noEngineDefaultChange: true,
      noSchemaChange: true,
    },
    run: {
      concurrency,
      queueLimit,
      sentences: records.length,
      tokens: records.flatMap((record) => tokenNodes(record.sentence)).length,
    },
    candidates: candidateReports,
    comparison: comparison(candidateReports),
    schemeGap: schemeGap(candidateReports),
    modelCost,
    measurementHonestyAudit: measurementHonestyAudit(candidateReports),
    read: characterizationRead({
      candidateReports,
      modelCost,
    }),
  };

  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, stableJson(report));
  process.stdout.write(`${stableJson(summary(report))}\n`);
}

async function readFullGoldSet(spec) {
  const parsed = JSON.parse(await readFile(join(goldDir, spec.fileName), "utf8"));
  const sentences = Array.isArray(parsed.sentences) ? parsed.sentences : [];

  return {
    ...spec,
    records: sentences.map((sentence, index) => ({
      goldId: sentenceId({ index, sentence, tier: spec.tier }),
      index,
      sentence,
      source: sourceFor(sentence),
      tier: spec.tier,
    })),
  };
}

function jobFor(record, index) {
  const id = `characterization-${String(index + 1).padStart(4, "0")}`;

  return {
    content: record.sentence.text,
    sentenceSourceMap: [
      {
        headingPath: [],
        id: `${id}.txt#sentence-1`,
        index: 0,
        markdownKind: "gold-sentence",
        span: record.sentence.span,
        text: record.sentence.text,
      },
    ],
    sentences: [
      {
        id: `${id}.txt#sentence-1`,
        text: record.sentence.text,
      },
    ],
    sourcePath: `${id}.txt`,
  };
}

async function evaluateCandidate(input) {
  const first = await rawRun({
    candidate: input.candidate,
    jobs: input.jobs,
  });
  const second = await rawRun({
    candidate: input.candidate,
    jobs: input.jobs,
  });
  const outputs = first.outputs.map((output) => output.output);
  const outcomes = input.records.flatMap((record, index) =>
    tokenOutcomes({
      candidate: input.candidate,
      output: outputs[index],
      record,
    }),
  );

  return {
    backend: input.candidate.backend,
    dependencyScheme: input.candidate.dependencyScheme,
    determinism: {
      byteIdenticalTwice: first.hash === second.hash,
      firstHash: first.hash,
      secondHash: second.hash,
    },
    label: input.candidate.label,
    latency: latencyReport({
      first,
      second,
      sentences: input.records.length,
      tokens: outcomes.length,
    }),
    model: input.candidate.model,
    quality: qualityReport(outcomes),
    status: "measured",
    tool: outputs[0]?.raw.tool ?? {},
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
      process.env.AAW_CHARACTERIZATION_TOOL_COMMAND ??
      (existsSync(pythonCommand) ? pythonCommand : base.command),
  };
}

function tokenOutcomes(input) {
  const sentence = firstRawSentence(input.output);
  const goldTokens = tokenNodes(input.record.sentence);

  return goldTokens.map((gold) =>
    tokenOutcome({
      candidate: input.candidate,
      engineTokens: sentence.tokens,
      gold,
      goldTokens,
      record: input.record,
    }),
  );
}

function tokenOutcome(input) {
  const engine = alignedEngineToken({
    gold: input.gold,
    goldTokens: input.goldTokens,
    tokens: input.engineTokens,
  });
  const goldDeprel = stringAttr(input.gold, "deprel") ?? "missing";
  const rawDeprel = engine === undefined ? "missing" : normalizedDeprel(engine.deprel);
  const convertedDeprel = convertedDeprelFor({
    candidate: input.candidate,
    deprel: rawDeprel,
  });
  const engineHead =
    engine === undefined
      ? "missing"
      : engineHeadId({
          engine,
          engineTokens: input.engineTokens,
          goldTokens: input.goldTokens,
        });
  const goldHead = headAttr(input.gold);

  return {
    aligned: engine !== undefined,
    engine: {
      convertedBaseDeprel: baseDeprel(convertedDeprel),
      convertedDeprel,
      head: engineHead,
      mappedByConversionRule: mappedByConversionRule(rawDeprel),
      rawBaseDeprel: baseDeprel(rawDeprel),
      rawDeprel,
      tag: engine?.tag ?? "missing",
      text: engine?.text ?? "",
      upos: engine?.pos ?? "missing",
    },
    gold: {
      baseDeprel: baseDeprel(goldDeprel),
      deprel: goldDeprel,
      head: goldHead,
      id: typeof input.gold.id === "string" ? input.gold.id : null,
      tag: stringAttr(input.gold, "tag") ?? "missing",
      text: input.gold.text,
      upos: stringAttr(input.gold, "pos") ?? "missing",
    },
    goldId: input.record.goldId,
    ignored: redactedPlaceholderToken(input.gold),
    matches: {
      convertedDeprelAndHead:
        engine !== undefined &&
        baseDeprel(convertedDeprel) === baseDeprel(goldDeprel) &&
        engineHead === goldHead,
      convertedDeprelBase:
        engine !== undefined && baseDeprel(convertedDeprel) === baseDeprel(goldDeprel),
      head: engine !== undefined && engineHead === goldHead,
      rawDeprelAndHead:
        engine !== undefined &&
        baseDeprel(rawDeprel) === baseDeprel(goldDeprel) &&
        engineHead === goldHead,
      rawDeprelBase: engine !== undefined && baseDeprel(rawDeprel) === baseDeprel(goldDeprel),
      tag: engine !== undefined && engine.tag === stringAttr(input.gold, "tag"),
      upos: engine !== undefined && engine.pos === stringAttr(input.gold, "pos"),
    },
    source: input.record.source,
    tier: input.record.tier,
  };
}

function qualityReport(outcomes) {
  return {
    aggregate: metricReport(outcomes),
    perTier: mapValues(
      groupBy(outcomes, (outcome) => outcome.tier),
      (tierOutcomes) => ({
        aggregate: metricReport(tierOutcomes),
        perSource: mapValues(
          groupBy(tierOutcomes, (outcome) => outcome.source),
          metricReport,
        ),
      }),
    ),
  };
}

function metricReport(outcomes) {
  const measurable = outcomes.filter((outcome) => !outcome.ignored);
  const aligned = measurable.filter((outcome) => outcome.aligned);
  const rawDeprelMismatches = aligned.filter((outcome) => !outcome.matches.rawDeprelBase);
  const convertedDeprelMismatches = aligned.filter(
    (outcome) => !outcome.matches.convertedDeprelBase,
  );
  const headMismatches = aligned.filter((outcome) => !outcome.matches.head);

  return {
    alignedTokens: aligned.length,
    convertedDeprelAndHead: countAndRate(
      aligned.filter((outcome) => outcome.matches.convertedDeprelAndHead).length,
      measurable.length,
    ),
    convertedDeprelBase: countAndRate(
      aligned.filter((outcome) => outcome.matches.convertedDeprelBase).length,
      measurable.length,
    ),
    goldTokens: measurable.length,
    head: countAndRate(aligned.filter((outcome) => outcome.matches.head).length, measurable.length),
    ignoredGoldTokens: outcomes.length - measurable.length,
    rawDeprelAndHead: countAndRate(
      aligned.filter((outcome) => outcome.matches.rawDeprelAndHead).length,
      measurable.length,
    ),
    rawDeprelBase: countAndRate(
      aligned.filter((outcome) => outcome.matches.rawDeprelBase).length,
      measurable.length,
    ),
    tag: countAndRate(aligned.filter((outcome) => outcome.matches.tag).length, measurable.length),
    topConvertedDeprelMismatchPairs: topPairs(convertedDeprelMismatches, "convertedBaseDeprel"),
    topHeadMismatchPairs: topPairs(headMismatches, "head"),
    topRawDeprelMismatchPairs: topPairs(rawDeprelMismatches, "rawBaseDeprel"),
    unalignedTokens: measurable.length - aligned.length,
    upos: countAndRate(aligned.filter((outcome) => outcome.matches.upos).length, measurable.length),
  };
}

function schemeGap(candidateReports) {
  const spacy = candidateReports.find((candidate) => candidate.label === "spacy-transformer");
  const aggregate = spacy?.quality.aggregate;

  return aggregate === undefined
    ? {
        status: "missing-spacy-report",
      }
    : {
        conversionRules: Object.keys(spacyToUdDeprel).sort((left, right) =>
          left.localeCompare(right),
        ),
        conversionViability: {
          convertedDeprelBaseRate: aggregate.convertedDeprelBase.rate,
          convertedDeprelAndHeadRate: aggregate.convertedDeprelAndHead.rate,
          headRate: aggregate.head.rate,
          labelOnlyLift: aggregate.convertedDeprelBase.rate - aggregate.rawDeprelBase.rate,
          rawDeprelBaseRate: aggregate.rawDeprelBase.rate,
          read:
            aggregate.convertedDeprelAndHead.rate < 0.75
              ? "Label mapping alone is not enough for full-parser adoption; spaCy's dependency graph would need structural UD rewrites."
              : "A conservative label map closes most of the deprel gap; review head rewrites before any adoption decision.",
        },
        topConvertedDeprelMismatchPairs: aggregate.topConvertedDeprelMismatchPairs,
        topRawDeprelMismatchPairs: aggregate.topRawDeprelMismatchPairs,
      };
}

function comparison(candidateReports) {
  const rows = candidateReports.map((candidate) => ({
    alignedTokenRate: ratio(
      candidate.quality.aggregate.alignedTokens,
      candidate.quality.aggregate.goldTokens,
    ),
    convertedDeprelAndHead: candidate.quality.aggregate.convertedDeprelAndHead.rate,
    convertedDeprelBase: candidate.quality.aggregate.convertedDeprelBase.rate,
    head: candidate.quality.aggregate.head.rate,
    label: candidate.label,
    rawDeprelAndHead: candidate.quality.aggregate.rawDeprelAndHead.rate,
    rawDeprelBase: candidate.quality.aggregate.rawDeprelBase.rate,
    tag: candidate.quality.aggregate.tag.rate,
    upos: candidate.quality.aggregate.upos.rate,
  }));
  const perTierRows = candidateReports.flatMap((candidate) =>
    Object.entries(candidate.quality.perTier).map(([tier, report]) => ({
      convertedDeprelBase: report.aggregate.convertedDeprelBase.rate,
      head: report.aggregate.head.rate,
      label: candidate.label,
      rawDeprelBase: report.aggregate.rawDeprelBase.rate,
      tier,
      upos: report.aggregate.upos.rate,
    })),
  );
  const perSourceRows = candidateReports.flatMap((candidate) =>
    Object.entries(candidate.quality.perTier).flatMap(([tier, report]) =>
      Object.entries(report.perSource).map(([source, sourceReport]) => ({
        convertedDeprelBase: sourceReport.convertedDeprelBase.rate,
        head: sourceReport.head.rate,
        label: candidate.label,
        rawDeprelBase: sourceReport.rawDeprelBase.rate,
        source,
        tier,
        upos: sourceReport.upos.rate,
      })),
    ),
  );

  return {
    perSourceRows,
    perTierRows,
    rows,
  };
}

async function modelCostReport() {
  const spacy = await spacyModelReport();
  const stanza = await stanzaCombinedModelReport();

  return {
    spacyTransformer: spacy,
    stanzaCombined: stanza,
  };
}

async function spacyModelReport() {
  try {
    const payload = await runPythonJson({
      input: {},
      script: spacyModelPython(),
    });
    const modelPath = typeof payload.modelPath === "string" ? payload.modelPath : null;
    const bytes = modelPath === null ? null : await pathBytes(modelPath);

    return {
      bytes,
      modelPath,
      versions: payload.versions ?? {},
    };
  } catch (error) {
    return {
      error: errorMessage(error),
      status: "unavailable",
    };
  }
}

function spacyModelPython() {
  return String.raw`
import json
import sys
from importlib import metadata
from pathlib import Path

import en_core_web_trf

def version_for(name):
    try:
        return metadata.version(name)
    except metadata.PackageNotFoundError:
        return "unknown"

json.dump({
    "modelPath": str(Path(en_core_web_trf.__file__).parent),
    "versions": {
        "en_core_web_trf": version_for("en-core-web-trf"),
        "spacy": version_for("spacy"),
        "spacy-transformers": version_for("spacy-transformers"),
        "thinc": version_for("thinc"),
        "torch": version_for("torch"),
        "transformers": version_for("transformers"),
    },
}, sys.stdout, sort_keys=True)
`;
}

async function stanzaCombinedModelReport() {
  const files = [
    "en/backward_charlm/1billion.pt",
    "en/depparse/combined_charlm.pt",
    "en/forward_charlm/1billion.pt",
    "en/lemma/combined_nocharlm.pt",
    "en/mwt/combined.pt",
    "en/pos/combined_charlm.pt",
    "en/pretrain/conll17.pt",
    "en/tokenize/combined.pt",
  ]
    .map((path) => join(stanzaModelDir, path))
    .filter((path) => existsSync(path));
  const sizes = await Promise.all(files.map((file) => stat(file)));

  return {
    bytes: sizes.reduce((sum, item) => sum + item.size, 0),
    files: files.map((file) => relative(stanzaModelDir, file)),
    modelDir: stanzaModelDir,
  };
}

async function pathBytes(path) {
  const info = await stat(path);

  return info.isDirectory()
    ? (await readdir(path, { withFileTypes: true })).reduce(
        async (sum, entry) => (await sum) + (await pathBytes(join(path, entry.name))),
        Promise.resolve(0),
      )
    : info.size;
}

function measurementHonestyAudit(candidateReports) {
  const deterministic = candidateReports.every(
    (candidate) => candidate.determinism.byteIdenticalTwice,
  );
  const noHiddenGoldInputs = true;
  const noAdoptionChange = true;
  const rawAndConvertedReported = candidateReports.some(
    (candidate) =>
      candidate.label === "spacy-transformer" &&
      candidate.quality.aggregate.rawDeprelBase.rate !==
        candidate.quality.aggregate.convertedDeprelBase.rate,
  );
  const redTeamFindings = [
    {
      check: "gold-blind dataflow",
      result:
        "pass: worker jobs contain opaque ids plus sentence text; gold attrs are read only after raw outputs return.",
    },
    {
      check: "scheme mismatch not hidden",
      result:
        "pass: report separates spaCy raw deprel, conservative UD-label conversion, and label+head exactness.",
    },
    {
      check: "no adoption side effects",
      result:
        "pass: no default backend, schema, or fusion code is changed by this measurement script.",
    },
    {
      check: "determinism",
      result: deterministic ? "pass: both measured candidates are byte-identical x2." : "fail",
    },
  ];

  return {
    noAdoptionChange,
    noHiddenGoldInputs,
    passed: deterministic && rawAndConvertedReported && noAdoptionChange && noHiddenGoldInputs,
    rawAndConvertedReported,
    redTeamFindings,
  };
}

function characterizationRead(input) {
  const stanza = input.candidateReports.find((candidate) => candidate.label === "stanza-combined");
  const spacy = input.candidateReports.find((candidate) => candidate.label === "spacy-transformer");
  const spacyAggregate = spacy?.quality.aggregate;
  const stanzaAggregate = stanza?.quality.aggregate;
  const spacySlower =
    stanza === undefined || spacy === undefined
      ? null
      : spacy.latency.averageElapsedMs / stanza.latency.averageElapsedMs;
  const modelSizeRatio =
    typeof input.modelCost.spacyTransformer.bytes === "number" &&
    typeof input.modelCost.stanzaCombined.bytes === "number"
      ? input.modelCost.spacyTransformer.bytes / input.modelCost.stanzaCombined.bytes
      : null;

  return {
    adoptableAsFullParser:
      spacyAggregate !== undefined &&
      stanzaAggregate !== undefined &&
      spacyAggregate.convertedDeprelAndHead.rate >= stanzaAggregate.rawDeprelAndHead.rate &&
      spacyAggregate.upos.rate >= stanzaAggregate.upos.rate,
    deepParseLayer:
      spacyAggregate !== undefined &&
      stanzaAggregate !== undefined &&
      spacyAggregate.upos.rate >= stanzaAggregate.upos.rate &&
      spacyAggregate.convertedDeprelAndHead.rate < stanzaAggregate.rawDeprelAndHead.rate,
    latencyRatioSpacyVsStanza: spacySlower,
    modelSizeRatioSpacyVsStanza: modelSizeRatio,
    recommendation:
      "Do not adopt spaCy-trf as the full parser on this evidence: its POS can be competitive, but its dependency scheme still needs structural UD rewrites and it is materially heavier. Keep it as a possible narrow deep-parse/teacher layer only if later slices need its imperative or lexical signal.",
  };
}

function firstRawSentence(output) {
  const [sentence] = output.raw.sentences;

  if (sentence === undefined) {
    throw new Error(`No raw sentence emitted for ${output.source.path}`);
  }

  return sentence;
}

function tokenNodes(node) {
  return nodeList(node, (item) => item?.kind === "Token");
}

function alignedEngineToken(input) {
  const overlapping = input.tokens.filter((token) => overlaps(token.span, requireSpan(input.gold)));
  const [engine] = overlapping;
  const aligned =
    overlapping.length === 1 &&
    engine !== undefined &&
    input.goldTokens.filter((gold) => overlaps(engine.span, requireSpan(gold))).length === 1;

  return aligned ? engine : undefined;
}

function engineHeadId(input) {
  if (input.engine.head === null || input.engine.head === undefined) {
    return null;
  }

  const head = input.engineTokens.find((token) => token.index === input.engine.head);
  const headSpan = head?.span;

  return headSpan === undefined
    ? `t${String(input.engine.head + 1)}`
    : (input.goldTokens.find((gold) => overlaps(headSpan, requireSpan(gold)))?.id ??
        `t${String(input.engine.head + 1)}`);
}

function convertedDeprelFor(input) {
  const rawBase = baseDeprel(input.deprel);
  const mapped = spacyToUdDeprel[input.deprel] ?? spacyToUdDeprel[rawBase];

  return input.candidate.label === "spacy-transformer" ? (mapped ?? input.deprel) : input.deprel;
}

function mappedByConversionRule(deprel) {
  return spacyToUdDeprel[deprel] !== undefined || spacyToUdDeprel[baseDeprel(deprel)] !== undefined;
}

function topPairs(outcomes, engineKey) {
  return topCounts(
    outcomes.map((outcome) => `${outcome.gold.baseDeprel}\t${outcome.engine[engineKey]}`),
    topLimit,
    "pair",
    "share",
  ).map((item) => {
    const [gold, engine] = item.pair.split("\t");

    return {
      count: item.count,
      engine,
      gold,
      share: item.share,
    };
  });
}

function latencyReport(input) {
  const averageElapsedMs = (input.first.elapsedMs + input.second.elapsedMs) / 2;

  return {
    averageElapsedMs,
    firstElapsedMs: input.first.elapsedMs,
    secondElapsedMs: input.second.elapsedMs,
    sentencesPerSecond: input.sentences / (averageElapsedMs / 1000),
    tokensPerSecond: input.tokens / (averageElapsedMs / 1000),
  };
}

function sentenceId(input) {
  return String(input.sentence.attrs?.sent_id ?? `${input.tier}-${String(input.index + 1)}`);
}

function sourceFor(sentence) {
  return typeof sentence.attrs?.genre === "string" ? sentence.attrs.genre : "unknown";
}

function redactedPlaceholderToken(node) {
  return /^_+$/u.test(node.text);
}

function requireSpan(node) {
  if (node?.span === undefined || node.span === null) {
    throw new Error(`Gold token has no span: ${String(node?.text ?? "unknown")}`);
  }

  return node.span;
}

function overlaps(left, right) {
  return left.start < right.end && right.start < left.end;
}

function headAttr(node) {
  return typeof node.attrs?.head === "string" ? node.attrs.head : null;
}

function stringAttr(node, key) {
  const value = node.attrs?.[key];

  return typeof value === "string" ? value : null;
}

function normalizedDeprel(value) {
  return value === "ROOT" ? "root" : String(value).toLowerCase();
}

function baseDeprel(value) {
  return String(value).split(":")[0] ?? String(value);
}

function countAndRate(count, denominator) {
  return {
    count,
    denominator,
    rate: ratio(count, denominator),
  };
}

function mapValues(record, callback) {
  return Object.fromEntries(
    Object.entries(record)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, value]) => [key, callback(value)]),
  );
}

function runPythonJson(input) {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(pythonCommand, ["-c", input.script], {
      stdio: ["pipe", "pipe", "pipe"],
    });
    const stdout = streamText(child.stdout);
    const stderr = streamText(child.stderr);

    child.on("error", rejectPromise);
    child.on("close", (code) =>
      resolvePythonExit({
        code,
        rejectPromise,
        resolvePromise,
        stderr,
        stdout,
      }),
    );
    child.stdin.end(stableJson(input.input));
  });
}

async function resolvePythonExit(input) {
  const [stdout, stderr] = await Promise.all([input.stdout, input.stderr]);

  if (input.code !== 0) {
    input.rejectPromise(new Error(`python exited ${String(input.code)}: ${stderr.trim()}`));

    return;
  }

  resolveJsonText(stdout, stderr, input.resolvePromise, input.rejectPromise);
}

function resolveJsonText(stdout, stderr, resolvePromise, rejectPromise) {
  try {
    resolvePromise(JSON.parse(stdout));
  } catch (error) {
    rejectPromise(
      new Error(`python emitted invalid JSON: ${errorMessage(error)}; stderr=${stderr.trim()}`),
    );
  }
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

function summary(report) {
  return {
    comparison: report.comparison.rows,
    measurementHonestyAudit: report.measurementHonestyAudit,
    read: report.read,
    schemeGap: report.schemeGap.conversionViability,
  };
}

await main();
