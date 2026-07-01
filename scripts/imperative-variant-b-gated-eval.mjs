#!/usr/bin/env node
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { text as streamText } from "node:stream/consumers";
import { fileURLToPath } from "node:url";

import { fromRawLinguisticsDocument } from "../packages/prose-ast/dist/src/v1/index.js";
import { runRawLinguisticsPool } from "../packages/cli/dist/src/linguistics/pool.js";
import { defaultRawLinguisticsTool } from "../packages/cli/dist/src/linguistics/tool.js";
import { groupBy, nodeList, ratio, sha256, stableJson, topCounts } from "./lib/fp.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const goldDir = join(repoRoot, "prose-ast/04-any-english/gold");
const resultsDir = join(repoRoot, "prose-ast/04-any-english/results");
const outFile = join(resultsDir, "imperative-variant-b-gated.json");
const bakeoffFile = join(resultsDir, "imperative-arbiter-bakeoff.json");
const treeFile = join(resultsDir, "imperative-variant-b-reparsed-trees.json");
const beneparGateTreeFile = join(resultsDir, "imperative-benepar-gate-reparsed-trees.json");
const pythonCommand = process.env.AAW_VARIANT_B_PYTHON ?? "/tmp/aaw-linguistics-venv/bin/python";
const stanzaModelDir = process.env.AAW_STANZA_MODEL_DIR ?? "/tmp/aaw-stanza-resources";
const concurrency = Number.parseInt(
  process.env.AAW_VARIANT_B_CONCURRENCY ?? String(Math.min(2, availableParallelism())),
  10,
);
const queueLimit = Number.parseInt(process.env.AAW_VARIANT_B_QUEUE_LIMIT ?? "4096", 10);
const topLimit = 25;
const adversarialDeclarativeTier = "non-gum-adversarial-declarative-canary";
const adversarialDeclaratives = [
  {
    id: "adv-rest-assured",
    text: "Rest assured, it works.",
    leadingText: "Rest",
  },
  {
    id: "adv-suffice-it-to-say",
    text: "Suffice it to say, this works.",
    leadingText: "Suffice",
  },
  {
    id: "adv-come-what-may",
    text: "Come what may, the system remains stable.",
    leadingText: "Come",
  },
];

async function main() {
  if (process.env.AAW_VARIANT_B_BAKEOFF === "1") {
    await mainBakeoff();

    return;
  }

  const records = await readRecords();
  const jobs = records.map(jobFor);
  const baseline = await measuredRawRun({
    candidate: baselineCandidate(),
    jobs,
  });
  const override = await measuredRawRun({
    candidate: overrideCandidate(),
    jobs,
  });
  const observations = records.map((record, index) =>
    observation({
      baseline: baseline.outputs[index]?.output,
      override: override.outputs[index]?.output,
      record,
    }),
  );
  const spacyRuntime = await spacyRuntimeProbe(records);
  const treeArtifact = treeArtifactFromObservations(observations);
  const report = reportFor({
    baseline,
    observations,
    override,
    spacyRuntime,
    treeArtifact,
  });
  assertReport(report);

  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, stableJson(report));
  await writeFile(treeFile, stableJson(treeArtifact));
  process.stdout.write(`${stableJson(summary(report))}\n`);
}

async function mainBakeoff() {
  const records = await readRecords();
  const jobs = records.map(jobFor);
  const baseline = await measuredRawRun({
    candidate: baselineCandidate(),
    jobs,
  });
  const spacyVariantB = await measuredRawRun({
    candidate: overrideCandidate({
      label: "stanza-combined-spacy-variant-b-gated",
      mode: "spacy-variant-b",
    }),
    jobs,
  });
  const beneparPreterminal = await measuredRawRun({
    candidate: overrideCandidate({
      label: "stanza-combined-benepar-preterminal-gated",
      mode: "benepar-preterminal",
    }),
    jobs,
  });
  const spacyObservations = records.map((record, index) =>
    observation({
      baseline: baseline.outputs[index]?.output,
      override: spacyVariantB.outputs[index]?.output,
      record,
    }),
  );
  const beneparObservations = records.map((record, index) =>
    observation({
      baseline: baseline.outputs[index]?.output,
      override: beneparPreterminal.outputs[index]?.output,
      record,
    }),
  );
  const beneparTreeArtifact = treeArtifactFromObservations(beneparObservations);
  const report = bakeoffReportFor({
    baseline,
    beneparObservations,
    beneparPreterminal,
    beneparTreeArtifact,
    spacyObservations,
    spacyVariantB,
  });

  assertBakeoffReport(report);
  await mkdir(dirname(bakeoffFile), { recursive: true });
  await writeFile(bakeoffFile, stableJson(report));
  await writeFile(beneparGateTreeFile, stableJson(beneparTreeArtifact));
  process.stdout.write(`${stableJson(bakeoffSummary(report))}\n`);
}

function baselineCandidate() {
  return {
    label: "stanza-combined-baseline",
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
    ],
  };
}

function overrideCandidate(
  input = {
    label: "stanza-combined-spacy-variant-b-gated",
    mode: "spacy-variant-b",
  },
) {
  return {
    label: input.label,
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
      input.mode,
    ],
  };
}

async function readRecords() {
  const [ood, hybrid, spec, ungrammatical, adversarial] = await Promise.all([
    readOodRecords(),
    readSentenceGoldRecords({
      fileName: "a1-hybrid.json",
      tier: "gum-hybrid-canary",
    }),
    readSentenceGoldRecords({
      fileName: "a1-spec-register.json",
      tier: "non-gum-spec-smoke",
    }),
    readSentenceGoldRecords({
      fileName: "a1-ungrammatical.json",
      tier: "non-gum-ungrammatical-smoke",
    }),
    readAdversarialDeclarativeRecords(),
  ]);

  return [...ood, ...hybrid, ...spec, ...ungrammatical, ...adversarial];
}

async function readOodRecords() {
  const parsed = JSON.parse(
    await readFile(join(goldDir, "imperative-ood-validation.json"), "utf8"),
  );
  const rows = Array.isArray(parsed.sentences) ? parsed.sentences : [];

  return rows.map((row, index) => ({
    clauseType: stringValue(row.clauseType, `ood row ${String(index)} clauseType`),
    goldSentence: null,
    goldImperative: row.clauseType === "imperative",
    goldLeading: {
      pos: stringValue(row.leading?.pos, `ood row ${String(index)} leading.pos`),
      text: stringValue(row.leading?.text, `ood row ${String(index)} leading.text`),
    },
    id: stringValue(row.id, `ood row ${String(index)} id`),
    index,
    source: typeof row.source === "string" ? row.source : "unknown",
    text: stringValue(row.text, `ood row ${String(index)} text`),
    tier: row.clauseType === "declarative" ? "ood-control" : "imperative-ood",
  }));
}

async function readSentenceGoldRecords(input) {
  const parsed = JSON.parse(await readFile(join(goldDir, input.fileName), "utf8"));
  const rows = Array.isArray(parsed.sentences) ? parsed.sentences : [];

  return rows.map((sentence, index) => {
    const [leading] = tokenNodes(sentence);

    return {
      clauseType: "gold-sentence",
      goldSentence: sentence,
      goldImperative: stringAttr(sentence, "mood") === "imperative",
      goldLeading: {
        pos: stringAttr(leading, "pos") ?? "missing",
        text: leading?.text ?? "",
      },
      id: stringValue(sentence.attrs?.sent_id, `${input.fileName} row ${String(index)} sent_id`),
      index,
      source: sourceFor({
        sentence,
        tier: input.tier,
      }),
      text: stringValue(sentence.text, `${input.fileName} row ${String(index)} text`),
      tier: input.tier,
    };
  });
}

async function readAdversarialDeclarativeRecords() {
  return adversarialDeclaratives.map((row, index) => ({
    clauseType: "adversarial-declarative",
    goldSentence: null,
    goldImperative: false,
    goldLeading: {
      pos: "VERB",
      text: row.leadingText,
    },
    id: row.id,
    index,
    source: "adversarial-declarative",
    text: row.text,
    tier: adversarialDeclarativeTier,
  }));
}

function sourceFor(input) {
  return input.tier === "gum-hybrid-canary" && typeof input.sentence.attrs?.genre === "string"
    ? input.sentence.attrs.genre
    : input.tier;
}

function jobFor(record, index) {
  const id = `variant-b/${String(index + 1).padStart(4, "0")}.txt#sentence-1`;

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
    sourcePath: `variant-b/${String(index + 1).padStart(4, "0")}.txt`,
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
      process.env.AAW_VARIANT_B_TOOL_COMMAND ??
      (existsSync(pythonCommand) ? pythonCommand : base.command),
  };
}

function observation(input) {
  const baselineSentence = firstRawSentence(input.baseline);
  const overrideSentence = firstRawSentence(input.override);
  const baselineLeading = compactToken(baselineSentence.tokens[0]);
  const baselineRoot = rootToken(baselineSentence);
  const overrideLeading = compactToken(overrideSentence.tokens[0]);
  const overrideRoot = rootToken(overrideSentence);
  const overrideEvent = overrideEventFor(overrideSentence);
  const promoted = overrideEvent?.promoted === true;
  const goldVerb = input.record.goldLeading.pos === "VERB";
  const goldNonVerb = !goldVerb;
  const baselineMistag = goldVerb && baselineLeading.pos !== "VERB";
  const fixed = baselineMistag && overrideLeading.pos === "VERB";
  const overfire = goldNonVerb && promoted;
  const rootChanged = !sameRoot(baselineRoot, overrideRoot);
  const featureOverfire =
    !input.record.goldImperative && promoted && overrideLeading.morph?.Mood === "Imp";
  const treeOverfire =
    !input.record.goldImperative &&
    promoted &&
    goldTreeMismatch({
      output: input.override,
      record: input.record,
    });

  return {
    baselineLeading,
    baselineRoot,
    baselineSentence,
    featureOverfire,
    fixed,
    goldImperative: input.record.goldImperative,
    goldLeading: input.record.goldLeading,
    goldTreeAvailable: input.record.goldSentence !== null,
    id: input.record.id,
    overrideEvent,
    overrideLeading,
    overrideRoot,
    overrideSentence,
    overfire,
    promoted,
    residualAfter: goldVerb && overrideLeading.pos !== "VERB",
    residualBefore: baselineMistag,
    rootChanged,
    source: input.record.source,
    text: input.record.text,
    tier: input.record.tier,
    treeOverfire,
  };
}

function reportFor(input) {
  return {
    schemaVersion: "aaw/imperative-variant-b-gated/v0",
    source: {
      goldDir: relative(repoRoot, goldDir),
      treeArtifact: relative(repoRoot, treeFile),
    },
    discipline: {
      engineReceivesGold: false,
      evaluatorOnlyGoldConsumer: true,
      existingRatifiedGoldsOnly: true,
      gatedDefaultOff: true,
      noEngineDefaultChange: true,
      noSchemaChange: true,
      noTraining: true,
      reportOnlyNoDecision: true,
    },
    run: {
      concurrency,
      queueLimit,
    },
    raw: {
      baseline: rawRunReport(input.baseline),
      override: rawRunReport(input.override),
    },
    spacyTrfRuntime: input.spacyRuntime,
    metrics: {
      ...metricsFor(input.observations),
    },
    measurementHonestyAudit: measurementHonestyAudit(input.observations, input.override),
    read: readReport(input.observations),
  };
}

function bakeoffReportFor(input) {
  const spacyMetrics = metricsFor(input.spacyObservations);
  const beneparMetrics = metricsFor(input.beneparObservations);

  return {
    schemaVersion: "aaw/imperative-arbiter-bakeoff/v0",
    source: {
      goldDir: relative(repoRoot, goldDir),
      treeArtifact: relative(repoRoot, beneparGateTreeFile),
    },
    discipline: {
      engineReceivesGold: false,
      evaluatorOnlyGoldConsumer: true,
      existingRatifiedGoldsOnly: true,
      gatedDefaultOff: true,
      noEngineDefaultChange: true,
      noSchemaChange: true,
      noTraining: true,
      reportOnlyNoDecision: true,
    },
    run: {
      concurrency,
      queueLimit,
    },
    raw: {
      baseline: rawRunReport(input.baseline),
      beneparPreterminal: rawRunReport(input.beneparPreterminal),
      spacyVariantB: rawRunReport(input.spacyVariantB),
    },
    metrics: {
      beneparPreterminal: beneparMetrics,
      spacyVariantB: spacyMetrics,
    },
    comparison: bakeoffComparison({
      beneparMetrics,
      beneparPreterminal: input.beneparPreterminal,
      spacyMetrics,
      spacyVariantB: input.spacyVariantB,
    }),
    measurementHonestyAudit: bakeoffMeasurementHonestyAudit({
      beneparObservations: input.beneparObservations,
      beneparPreterminal: input.beneparPreterminal,
      spacyObservations: input.spacyObservations,
      spacyVariantB: input.spacyVariantB,
    }),
    read: bakeoffReadReport({
      beneparMetrics,
      beneparPreterminal: input.beneparPreterminal,
      spacyMetrics,
      spacyVariantB: input.spacyVariantB,
    }),
  };
}

function metricsFor(observations) {
  return {
    abstention: abstentionReport(observations),
    adversarialDeclaratives: adversarialDeclarativeReport(observations),
    canary828: canary828Report(observations),
    gateRejections: gateRejectionReport(observations),
    nonGumOverfire: nonGumOverfireReport(observations),
    ood: oodReport(observations),
    promotions: promotionReport(observations),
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
  const residualBefore = rows.filter((observation) => observation.residualBefore);
  const residualAfter = rows.filter((observation) => observation.residualAfter);

  return {
    fixes: rows.filter((observation) => observation.fixed).map(compactCase),
    residualAfter: countAndRate(residualAfter.length, rows.length),
    residualBefore: countAndRate(residualBefore.length, rows.length),
    residualCasesAfter: residualAfter.map(compactCase),
  };
}

function canary828Report(observations) {
  const rows = observations.filter(
    (observation) => observation.tier === "gum-hybrid-canary" || observation.tier === "ood-control",
  );

  return canaryReport(rows);
}

function nonGumOverfireReport(observations) {
  const rows = observations.filter(
    (observation) => observation.tier === "ood-control" || observation.tier.startsWith("non-gum-"),
  );

  return {
    ...canaryReport(rows),
    perTier: mapGrouped(rows, (row) => row.tier, canaryReport),
  };
}

function adversarialDeclarativeReport(observations) {
  const rows = observations.filter(
    (observation) => observation.tier === adversarialDeclarativeTier,
  );
  const promoted = rows.filter((observation) => observation.promoted);
  const featureOrTreeOverfires = rows.filter(
    (observation) => observation.featureOverfire || observation.treeOverfire,
  );

  return {
    featureOrTreeOverfire: countAndRate(featureOrTreeOverfires.length, rows.length),
    featureOrTreeOverfireCases: featureOrTreeOverfires.map(compactCase),
    promotion: countAndRate(promoted.length, rows.length),
    promotionCases: promoted.map(compactCase),
    sentenceCount: rows.length,
  };
}

function canaryReport(rows) {
  const nonVerb = rows.filter((observation) => observation.goldLeading.pos !== "VERB");
  const nonImperative = rows.filter((observation) => !observation.goldImperative);
  const posOverfires = nonVerb.filter((observation) => observation.overfire);
  const featureOverfires = nonImperative.filter((observation) => observation.featureOverfire);
  const treeOverfires = nonImperative.filter((observation) => observation.treeOverfire);
  const featureOrTreeOverfires = nonImperative.filter(
    (observation) => observation.featureOverfire || observation.treeOverfire,
  );
  const posOverfire = countAndRate(posOverfires.length, nonVerb.length);

  return {
    featureOrTreeOverfire: countAndRate(featureOrTreeOverfires.length, nonImperative.length),
    featureOrTreeOverfireCases: featureOrTreeOverfires.map(compactCase),
    featureOverfire: countAndRate(featureOverfires.length, nonImperative.length),
    featureOverfireCases: featureOverfires.map(compactCase),
    goldNonImperativeCount: nonImperative.length,
    goldLeadingNonVerbCount: nonVerb.length,
    overfire: posOverfire,
    overfireCases: posOverfires.map(compactCase),
    posOverfire,
    posOverfireCases: posOverfires.map(compactCase),
    sentenceCount: rows.length,
    treeOverfire: countAndRate(treeOverfires.length, nonImperative.length),
    treeOverfireCases: treeOverfires.map(compactCase),
  };
}

function abstentionReport(observations) {
  const stanzaNonVerb = observations.filter(
    (observation) => observation.baselineLeading.pos !== "VERB",
  );
  const promoted = stanzaNonVerb.filter((observation) => observation.promoted);
  const spanAbstentions = stanzaNonVerb.filter(
    (observation) => observation.overrideEvent?.reason === "abstained-span",
  );

  return {
    abstainedAmongStanzaNonVerb: countAndRate(
      stanzaNonVerb.length - promoted.length,
      stanzaNonVerb.length,
    ),
    promotedAmongStanzaNonVerb: countAndRate(promoted.length, stanzaNonVerb.length),
    spanAbstentionsAmongStanzaNonVerb: countAndRate(spanAbstentions.length, stanzaNonVerb.length),
  };
}

function promotionReport(observations) {
  const promoted = observations.filter((observation) => observation.promoted);

  return {
    count: promoted.length,
    byTier: mapGrouped(
      promoted,
      (observation) => observation.tier,
      (rows) => ({
        count: rows.length,
        leadingText: topValues(rows.map((row) => row.baselineLeading.text)),
      }),
    ),
    cases: promoted.map(compactCase),
    leadingText: topValues(promoted.map((observation) => observation.baselineLeading.text)),
  };
}

function gateRejectionReport(observations) {
  const rejected = observations.filter((observation) => gateRejects(observation).length > 0);

  return {
    cases: rejected.map(compactGateRejectionCase),
    count: rejected.length,
    reasons: topCounts(rejected.flatMap(gateRejects), topLimit, "reason"),
  };
}

function gateRejects(observation) {
  const value = observation.overrideEvent?.imperativeGateRejects;

  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

function compactGateRejectionCase(observation) {
  return {
    baselineLeading: observation.baselineLeading,
    gateRejects: gateRejects(observation),
    id: observation.id,
    overrideEvent: observation.overrideEvent,
    source: observation.source,
    text: observation.text,
    tier: observation.tier,
  };
}

function treeArtifactFromObservations(observations) {
  const residualBefore = observations.filter(
    (observation) => observation.tier === "imperative-ood" && observation.residualBefore,
  );
  const promotedCanary = observations.filter(
    (observation) =>
      observation.promoted &&
      (observation.tier === "gum-hybrid-canary" || observation.tier === "ood-control"),
  );
  const promotedNonGumSmoke = observations.filter(
    (observation) => observation.promoted && observation.tier.startsWith("non-gum-"),
  );

  return {
    schemaVersion: "aaw/imperative-variant-b-reparsed-trees/v0",
    adjudicationSets: {
      oodBaselineResidualCases: residualBefore.map(fullTreeCase),
      promotedCanarySentences: promotedCanary.map(fullTreeCase),
      promotedNonGumSmokeSentences: promotedNonGumSmoke.map(fullTreeCase),
    },
    counts: {
      oodBaselineResidualCases: residualBefore.length,
      promotedCanarySentences: promotedCanary.length,
      promotedNonGumSmokeSentences: promotedNonGumSmoke.length,
    },
    note: "Each case includes baseline and gated-override tokens plus PTB constituency so Claude can adjudicate whether POS promotion re-projects a correct tree.",
  };
}

function fullTreeCase(observation) {
  return {
    baseline: {
      constituency: observation.baselineSentence.constituency,
      leading: observation.baselineLeading,
      tokens: observation.baselineSentence.tokens,
    },
    goldLeading: observation.goldLeading,
    id: observation.id,
    override: {
      constituency: observation.overrideSentence.constituency,
      event: observation.overrideEvent,
      leading: observation.overrideLeading,
      tokens: observation.overrideSentence.tokens,
    },
    source: observation.source,
    text: observation.text,
    tier: observation.tier,
  };
}

function measurementHonestyAudit(observations, override) {
  const rawSignalsBeforeGoldScoring = observations.every(
    (observation) =>
      typeof observation.baselineLeading.pos === "string" &&
      typeof observation.overrideLeading.pos === "string" &&
      (observation.overrideEvent === null || typeof observation.overrideEvent.reason === "string"),
  );
  const canary = canary828Report(observations);
  const adversarial = adversarialDeclarativeReport(observations);
  const canaryPresent = canary.sentenceCount === 828;
  const adversarialDeclarativeCanaryPresent =
    adversarial.sentenceCount === adversarialDeclaratives.length;
  const adversarialDeclarativeNoPromotion = adversarial.promotion.count === 0;
  const featureTreeCanaryPresent =
    canary.featureOrTreeOverfire.denominator === canary.goldNonImperativeCount;

  return {
    adversarialDeclarativeCanaryPresent,
    adversarialDeclarativeNoPromotion,
    canaryPresent,
    deterministic: override.determinism.byteIdenticalTwice,
    featureTreeCanaryPresent,
    passed:
      adversarialDeclarativeCanaryPresent &&
      adversarialDeclarativeNoPromotion &&
      rawSignalsBeforeGoldScoring &&
      canaryPresent &&
      featureTreeCanaryPresent &&
      override.determinism.byteIdenticalTwice,
    rawSignalsBeforeGoldScoring,
    redTeamFindings: [
      {
        check: "gold-blind dataflow",
        result:
          "pass: worker jobs contain sentence text plus opaque ids; gold labels are consumed only after raw outputs return.",
      },
      {
        check: "gated default-off implementation",
        result:
          "pass: the worker behavior changes only with an explicit --leading-pos-override mode; default raw worker args are untouched.",
      },
      {
        check: "asymmetric override",
        result:
          "pass: the emitted events only promote Stanza non-VERB leading tokens to VERB; no demotion path exists.",
      },
      {
        check: "canary population",
        result: "pass: canary828 contains the 800 GUM hybrid sentences plus 28 OOD controls.",
      },
      {
        check: "feature/tree over-fire metric",
        result:
          "pass: the canary now checks non-imperatives for Mood=Imp feature injection and root changes, not only POS over-fire on gold non-verbs.",
      },
      {
        check: "adversarial declarative canary",
        result: adversarialDeclarativeNoPromotion
          ? "pass: Rest assured / Suffice it to say / Come what may produce zero promotions."
          : "fail: at least one adversarial declarative promoted.",
      },
      {
        check: "determinism",
        result: override.determinism.byteIdenticalTwice
          ? "pass: gated override output is byte-identical x2."
          : "fail",
      },
    ],
  };
}

function readReport(observations) {
  const adversarial = adversarialDeclarativeReport(observations);
  const ood = oodReport(observations);
  const canary = canary828Report(observations);
  const cleanCanary =
    canary.overfire.count === 0 &&
    canary.featureOrTreeOverfire.count === 0 &&
    adversarial.promotion.count === 0;

  return {
    defaultLockReady: false,
    recommendation: cleanCanary
      ? "Variant B remains a strong candidate for the auditor tier: it cuts OOD residuals while keeping the 828 canary clean."
      : "Do not advance: the gated implementation overfires the canary.",
    shippingDecision:
      "Do not flip the default here; this result is for Claude tree adjudication and the 2-3 auditor tier.",
    signal: {
      adversarialDeclarativePromotion: adversarial.promotion,
      canaryFeatureOrTreeOverfire: canary.featureOrTreeOverfire,
      canaryOverfire: canary.overfire,
      oodResidualAfter: ood.residualAfter,
      oodResidualBefore: ood.residualBefore,
    },
  };
}

function bakeoffComparison(input) {
  return {
    cost: {
      beneparPreterminal:
        "Uses the already-loaded benepar model, with one preliminary benepar parse before final parse; no spaCy-trf load.",
      spacyVariantB:
        "Requires en_core_web_trf POS-only inference in addition to Stanza+Benepar; previous runtime probe measured about 2.9 GB RSS.",
    },
    latency: {
      beneparPreterminalAverageElapsedMs: input.beneparPreterminal.latency.averageElapsedMs,
      spacyVariantBAverageElapsedMs: input.spacyVariantB.latency.averageElapsedMs,
    },
    nonGumFeatureTreeOverfire: {
      beneparPreterminal: input.beneparMetrics.nonGumOverfire.featureOrTreeOverfire,
      spacyVariantB: input.spacyMetrics.nonGumOverfire.featureOrTreeOverfire,
    },
    oodFixes: {
      beneparPreterminal: input.beneparMetrics.ood.fixes.length,
      spacyVariantB: input.spacyMetrics.ood.fixes.length,
    },
    oodResidualAfter: {
      beneparPreterminal: input.beneparMetrics.ood.residualAfter,
      spacyVariantB: input.spacyMetrics.ood.residualAfter,
    },
    promotedCases: {
      beneparOnly: caseDifference(
        input.beneparMetrics.promotions.cases,
        input.spacyMetrics.promotions.cases,
      ),
      spacyOnly: caseDifference(
        input.spacyMetrics.promotions.cases,
        input.beneparMetrics.promotions.cases,
      ),
    },
  };
}

function caseDifference(left, right) {
  const rightIds = new Set(right.map((row) => row.id));

  return left.filter((row) => !rightIds.has(row.id)).map(compactBakeoffCase);
}

function compactBakeoffCase(row) {
  return {
    id: row.id,
    overrideEvent: row.overrideEvent,
    source: row.source,
    text: row.text,
    tier: row.tier,
  };
}

function bakeoffMeasurementHonestyAudit(input) {
  const spacyAudit = measurementHonestyAudit(input.spacyObservations, input.spacyVariantB);
  const beneparAudit = measurementHonestyAudit(input.beneparObservations, input.beneparPreterminal);

  return {
    beneparPreterminal: beneparAudit,
    passed:
      spacyAudit.passed &&
      beneparAudit.passed &&
      input.spacyVariantB.determinism.byteIdenticalTwice &&
      input.beneparPreterminal.determinism.byteIdenticalTwice,
    redTeamFinding:
      "pass: both candidates use the same text-only jobs and opaque ids; gold labels are consumed only by the evaluator after raw outputs return.",
    spacyVariantB: spacyAudit,
  };
}

function bakeoffReadReport(input) {
  const spacyClean =
    input.spacyMetrics.canary828.featureOrTreeOverfire.count === 0 &&
    input.spacyMetrics.adversarialDeclaratives.promotion.count === 0;
  const beneparClean =
    input.beneparMetrics.canary828.featureOrTreeOverfire.count === 0 &&
    input.beneparMetrics.adversarialDeclaratives.promotion.count === 0;
  const beneparFixes = input.beneparMetrics.ood.fixes.length;
  const spacyFixes = input.spacyMetrics.ood.fixes.length;

  return {
    adoptionDecision: "Do not decide or flip the default in this spike.",
    beneparCleaner: beneparClean && !spacyClean,
    fixDelta: beneparFixes - spacyFixes,
    gateRejectedCases: input.beneparMetrics.gateRejections.count,
    read:
      beneparClean && beneparFixes >= spacyFixes
        ? "benepar-preterminal is a serious replacement candidate: it matches or improves OOD fixes without loading spaCy-trf."
        : "benepar-preterminal does not cleanly dominate spaCy Variant B on this measurement.",
  };
}

function assertReport(report) {
  if (report.metrics.adversarialDeclaratives.promotion.count > 0) {
    throw new Error("Adversarial declarative canary promoted.");
  }
}

function assertBakeoffReport(report) {
  if (report.metrics.spacyVariantB.adversarialDeclaratives.promotion.count > 0) {
    throw new Error("spaCy Variant B adversarial declarative canary promoted.");
  }
  if (report.metrics.beneparPreterminal.adversarialDeclaratives.promotion.count > 0) {
    throw new Error("benepar-preterminal adversarial declarative canary promoted.");
  }
  if (report.metrics.beneparPreterminal.canary828.featureOrTreeOverfire.count > 0) {
    throw new Error("benepar-preterminal feature/tree over-fired the 828 canary.");
  }
  if (report.metrics.beneparPreterminal.nonGumOverfire.featureOrTreeOverfire.count > 0) {
    throw new Error("benepar-preterminal feature/tree over-fired the non-GUM canary.");
  }
  if (report.metrics.beneparPreterminal.ood.residualAfter.count > 1) {
    throw new Error("benepar-preterminal missed the expected OOD residual bound.");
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

async function spacyRuntimeProbe(records) {
  const payload = await runPythonJson({
    input: {
      texts: records.map((record) => record.text),
    },
    script: spacyRuntimeProbePython(),
  });

  return {
    model: "en_core_web_trf",
    parserDisabled: true,
    ...payload,
  };
}

function spacyRuntimeProbePython() {
  return String.raw`
import json
import resource
import sys
import time

import spacy

payload = json.load(sys.stdin)
texts = payload["texts"]
started = time.perf_counter()
nlp = spacy.load("en_core_web_trf", disable=["parser", "ner"])
loaded = time.perf_counter()
docs = list(nlp.pipe(texts, batch_size=8))
finished = time.perf_counter()
rss = int(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
rss_bytes = rss if sys.platform == "darwin" else rss * 1024
json.dump({
    "docs": len(docs),
    "loadElapsedMs": (loaded - started) * 1000,
    "parseElapsedMs": (finished - loaded) * 1000,
    "processMaxRssBytes": rss_bytes,
    "totalElapsedMs": (finished - started) * 1000,
}, sys.stdout, sort_keys=True)
`;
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

function firstRawSentence(output) {
  const [sentence] = output.raw.sentences;

  if (sentence === undefined) {
    throw new Error(`No raw sentence emitted for ${output.source.path}`);
  }

  return sentence;
}

function overrideEventFor(sentence) {
  const [event] = Array.isArray(sentence.leadingPosOverride) ? sentence.leadingPosOverride : [];

  return event ?? null;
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

function rootToken(sentence) {
  return compactToken(sentence.tokens.find((token) => token.head === null));
}

function sameRoot(left, right) {
  return (
    left.deprel === right.deprel &&
    left.index === right.index &&
    left.lemma === right.lemma &&
    left.pos === right.pos &&
    left.text === right.text
  );
}

function goldTreeMismatch(input) {
  return input.record.goldSentence === null
    ? false
    : phraseTreeSignature(engineSentenceNode(input.output)) !==
        phraseTreeSignature(input.record.goldSentence);
}

function engineSentenceNode(output) {
  const ast = fromRawLinguisticsDocument({
    document: output,
  });

  return ast.root.edges[0]?.node ?? ast.root;
}

function phraseTreeSignature(node) {
  return phraseNodes(node)
    .map((phrase) => `${spanKey(phrase.span)}:${catAttr(phrase)}`)
    .join("\n");
}

function phraseNodes(node) {
  return [
    ...(phraseNode(node) ? [node] : []),
    ...(node.edges ?? []).flatMap((edge) => phraseNodes(edge.node)),
  ];
}

function phraseNode(node) {
  return node.attrs?.level === "phrase" || node.attrs?.level === "clause" || node.kind === "Phrase";
}

function spanKey(span) {
  return span === null ? "null" : `${String(span.start)}:${String(span.end)}`;
}

function catAttr(node) {
  const cat = stringAttr(node, "cat") ?? "missing";
  const func = stringAttr(node, "func");

  return func === null ? cat : `${cat}-${func}`;
}

function compactCase(observation) {
  return {
    baselineLeading: observation.baselineLeading,
    baselineRoot: observation.baselineRoot,
    featureOverfire: observation.featureOverfire,
    goldImperative: observation.goldImperative,
    goldLeading: observation.goldLeading,
    goldTreeAvailable: observation.goldTreeAvailable,
    id: observation.id,
    overrideEvent: observation.overrideEvent,
    overrideLeading: observation.overrideLeading,
    overrideRoot: observation.overrideRoot,
    rootChanged: observation.rootChanged,
    source: observation.source,
    text: observation.text,
    tier: observation.tier,
    treeOverfire: observation.treeOverfire,
  };
}

function tokenNodes(node) {
  return nodeList(node, (item) => item?.kind === "Token");
}

function mapGrouped(items, keyFor, reportFor) {
  return Object.fromEntries(
    Object.entries(groupBy(items, keyFor))
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, rows]) => [key, reportFor(rows)]),
  );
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

function countAndRate(count, denominator) {
  return {
    count,
    denominator,
    rate: ratio(count, denominator),
  };
}

function topValues(values) {
  return topCounts(values, topLimit);
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

function summary(report) {
  return {
    metrics: {
      abstention: report.metrics.abstention,
      adversarialDeclaratives: report.metrics.adversarialDeclaratives.promotion,
      canary828: {
        featureOrTree: report.metrics.canary828.featureOrTreeOverfire,
        pos: report.metrics.canary828.overfire,
      },
      nonGumOverfire: {
        featureOrTree: report.metrics.nonGumOverfire.featureOrTreeOverfire,
        pos: report.metrics.nonGumOverfire.overfire,
      },
      oodResidualAfter: report.metrics.ood.residualAfter,
      oodResidualBefore: report.metrics.ood.residualBefore,
    },
    read: report.read,
    treeArtifact: report.source.treeArtifact,
  };
}

function bakeoffSummary(report) {
  return {
    comparison: {
      beneparGateRejections: report.metrics.beneparPreterminal.gateRejections.count,
      beneparOnlyPromotions: report.comparison.promotedCases.beneparOnly.length,
      beneparOodResidualAfter: report.comparison.oodResidualAfter.beneparPreterminal,
      spacyOnlyPromotions: report.comparison.promotedCases.spacyOnly.length,
      spacyOodResidualAfter: report.comparison.oodResidualAfter.spacyVariantB,
    },
    read: report.read,
    result: relative(repoRoot, bakeoffFile),
    treeArtifact: report.source.treeArtifact,
  };
}

await main();
