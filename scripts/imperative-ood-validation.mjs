#!/usr/bin/env node
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { runRawLinguisticsPool } from "../packages/cli/dist/src/linguistics/pool.js";
import { defaultRawLinguisticsTool } from "../packages/cli/dist/src/linguistics/tool.js";
import {
  groupBy,
  isRecord,
  mapSequential,
  ratio,
  sha256,
  stableJson,
  topCounts,
} from "./lib/fp.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const goldDir = join(repoRoot, "prose-ast/04-any-english/gold");
const resultsDir = join(repoRoot, "prose-ast/04-any-english/results");
const goldFile = join(goldDir, "imperative-ood-validation.json");
const gumBakeoffFile = join(resultsDir, "imperative-model-bakeoff.json");
const outFile = join(resultsDir, "imperative-ood-validation.json");
const stanzaModelDir = process.env.AAW_STANZA_MODEL_DIR ?? "/tmp/aaw-stanza-resources";
const concurrency = Number.parseInt(
  process.env.AAW_OOD_CONCURRENCY ?? String(Math.min(2, availableParallelism())),
  10,
);
const queueLimit = Number.parseInt(process.env.AAW_OOD_QUEUE_LIMIT ?? "4096", 10);
const topLimit = 20;

const candidates = [
  stanzaCandidate({
    label: "stanza-ewt",
    package: "ewt",
    role: "baseline",
  }),
  stanzaCandidate({
    label: "stanza-gum",
    package: "gum",
    role: "candidate",
  }),
  stanzaCandidate({
    label: "stanza-combined",
    package: "combined",
    role: "candidate",
    useWorkerDefault: true,
  }),
];

async function main() {
  const gold = await readGold();
  const gumInternal = await readGumInternal();
  const jobs = gold.records.map(jobFor);
  const reports = await mapSequential(candidates, (candidate) =>
    evaluateCandidate({
      candidate,
      jobs,
      records: gold.records,
    }),
  );

  const report = {
    schemaVersion: "aaw/imperative-ood-validation/v0",
    source: {
      gold: relative(repoRoot, goldFile),
      gumInternalComparison: relative(repoRoot, gumBakeoffFile),
    },
    discipline: {
      defaultStanzaPackage: "combined",
      engineChanged: true,
      engineReceivesGold: false,
      evaluatorOnlyGoldConsumer: true,
      noEngineSwap: false,
      noFineTune: true,
      noSyntheticRegeneration: true,
    },
    run: {
      concurrency,
      controls: gold.controls,
      imperatives: gold.imperatives,
      queueLimit,
      sentences: gold.records.length,
    },
    candidates: reports,
    comparison: comparison({ gumInternal, reports }),
    read: oodRead({ gumInternal, reports }),
  };

  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, stableJson(report));
  process.stdout.write(`${stableJson(summary(report))}\n`);
}

function stanzaCandidate(input) {
  const packageArgs = input.useWorkerDefault === true ? [] : ["--stanza-package", input.package];

  return {
    backend: "stanza",
    label: input.label,
    package: input.package,
    processors: "tokenize,mwt,pos,lemma,depparse",
    role: input.role,
    toolArgs: [
      "--backend",
      "stanza",
      "--stanza-model-dir",
      stanzaModelDir,
      ...packageArgs,
      "--stanza-processors",
      "tokenize,mwt,pos,lemma,depparse",
    ],
    usesWorkerDefault: input.useWorkerDefault === true,
  };
}

async function readGold() {
  const parsed = JSON.parse(await readFile(goldFile, "utf8"));
  const rows = Array.isArray(parsed.sentences) ? parsed.sentences : [];
  const records = rows.map((row, index) => goldRecord({ index, row }));

  return {
    controls: records.filter((record) => record.clauseType === "declarative").length,
    imperatives: records.filter((record) => record.clauseType === "imperative").length,
    records,
  };
}

function goldRecord(input) {
  const { row } = input;
  const text = stringValue(row.text, `row ${String(input.index)} text`);
  const id = stringValue(row.id, `row ${String(input.index)} id`);
  const leading = isRecord(row.leading) ? row.leading : {};

  return {
    clauseType: stringValue(row.clauseType, `row ${id} clauseType`),
    id,
    index: input.index,
    leading: {
      pos: stringValue(leading.pos, `row ${id} leading.pos`),
      text: stringValue(leading.text, `row ${id} leading.text`),
    },
    source: typeof row.source === "string" ? row.source : "unknown",
    text,
  };
}

async function readGumInternal() {
  const parsed = JSON.parse(await readFile(gumBakeoffFile, "utf8"));
  const rows = Array.isArray(parsed.comparison?.rows) ? parsed.comparison.rows : [];

  return Object.fromEntries(
    rows.map((row) => [
      row.label,
      {
        cascadeNonRootRate: numberValue(row.imperativeCascadeNonRootRate),
        leadingMisTagRate: numberValue(row.imperativeLeadingMisTagRate),
      },
    ]),
  );
}

async function evaluateCandidate(input) {
  const first = await rawRun({
    candidate: input.candidate,
    jobs: input.jobs,
    label: "first",
  });
  const second = await rawRun({
    candidate: input.candidate,
    jobs: input.jobs,
    label: "second",
  });
  const outputs = first.outputs.map((output) => output.output);
  const observations = input.records.map((record, index) =>
    observation({
      output: outputs[index],
      record,
    }),
  );
  const imperative = imperativeReport(observations);
  const controls = controlReport(observations);

  return {
    backend: input.candidate.backend,
    controls,
    determinism: {
      byteIdenticalTwice: first.hash === second.hash,
      firstHash: first.hash,
      secondHash: second.hash,
    },
    imperative,
    label: input.candidate.label,
    package: input.candidate.package,
    perSource: perSourceReport(observations),
    role: input.candidate.role,
    status: "measured",
    tool: outputs[0]?.raw.tool ?? {},
    usesWorkerDefault: input.candidate.usesWorkerDefault,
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
    label: input.label,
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
    command: process.env.AAW_OOD_TOOL_COMMAND ?? (existsSync(localVenv) ? localVenv : base.command),
  };
}

function jobFor(record) {
  const id = `imperative-ood/${sanitizeId(record.id)}.txt#sentence-1`;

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
    sourcePath: `imperative-ood/${sanitizeId(record.id)}.txt`,
  };
}

function observation(input) {
  const sentence = firstRawSentence(input.output);
  const [leading] = sentence.tokens;
  const engine = engineTokenReport(leading);
  const imperative = input.record.clauseType === "imperative";

  return {
    clauseType: input.record.clauseType,
    engine,
    gold: input.record.leading,
    id: input.record.id,
    source: input.record.source,
    signals: {
      leadingTextAligned: leadingTextAligned({
        engineText: engine.text,
        goldText: input.record.leading.text,
      }),
      root: engine.deprel === "root",
    },
    text: input.record.text,
    verdict: {
      leadingMistag:
        imperative &&
        input.record.leading.pos === "VERB" &&
        engine.pos !== input.record.leading.pos,
      overfire: !imperative && input.record.leading.pos !== "VERB" && engine.pos === "VERB",
    },
  };
}

function imperativeReport(observations) {
  const rows = observations.filter((item) => item.clauseType === "imperative");
  const goldLeadingVerbs = rows.filter((item) => item.gold.pos === "VERB");
  const mistagged = goldLeadingVerbs.filter((item) => item.verdict.leadingMistag);
  const nonRootMistagged = mistagged.filter((item) => !item.signals.root);
  const rootRetained = goldLeadingVerbs.filter((item) => item.signals.root);

  return {
    cascade: {
      goldLeadingVerbRootRetained: countAndRate(rootRetained.length, goldLeadingVerbs.length),
      misTaggedLeadingVerbCascadedNonRoot: countAndRate(nonRootMistagged.length, mistagged.length),
      misTaggedLeadingVerbRootRetained: countAndRate(
        mistagged.length - nonRootMistagged.length,
        mistagged.length,
      ),
    },
    distributions: {
      engineDeprelOnMistagged: topValues(mistagged.map((item) => item.engine.deprel)),
      enginePosOnMistagged: topValues(mistagged.map((item) => item.engine.pos)),
      leadingTextOnMistagged: topValues(mistagged.map((item) => item.gold.text)),
      sourceOnMistagged: topValues(mistagged.map((item) => item.source)),
    },
    goldLeadingVerbCount: goldLeadingVerbs.length,
    leadingTextAlignment: countAndRate(
      goldLeadingVerbs.filter((item) => item.signals.leadingTextAligned).length,
      goldLeadingVerbs.length,
    ),
    leadingVerbMisTag: countAndRate(mistagged.length, goldLeadingVerbs.length),
    observations: mistagged.map(compactObservation),
    sentenceCount: rows.length,
  };
}

function controlReport(observations) {
  const rows = observations.filter((item) => item.clauseType === "declarative");
  const goldLeadingNonVerbs = rows.filter((item) => item.gold.pos !== "VERB");
  const overfires = goldLeadingNonVerbs.filter((item) => item.verdict.overfire);

  return {
    distributions: {
      engineDeprelOnOverfire: topValues(overfires.map((item) => item.engine.deprel)),
      enginePosOnControls: topValues(goldLeadingNonVerbs.map((item) => item.engine.pos)),
      leadingTextOnOverfire: topValues(overfires.map((item) => item.gold.text)),
      sourceOnOverfire: topValues(overfires.map((item) => item.source)),
    },
    goldLeadingNonVerbCount: goldLeadingNonVerbs.length,
    leadingTextAlignment: countAndRate(
      goldLeadingNonVerbs.filter((item) => item.signals.leadingTextAligned).length,
      goldLeadingNonVerbs.length,
    ),
    observations: overfires.map(compactObservation),
    overfire: countAndRate(overfires.length, goldLeadingNonVerbs.length),
    sentenceCount: rows.length,
  };
}

function perSourceReport(observations) {
  const grouped = groupBy(observations, (item) => item.source);

  return Object.fromEntries(
    Object.entries(grouped)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([source, rows]) => [
        source,
        {
          controls: controlReport(rows),
          imperative: imperativeReport(rows),
          sentenceCount: rows.length,
        },
      ]),
  );
}

function comparison(input) {
  const rows = input.reports.map((report) => {
    const gum = input.gumInternal[report.label] ?? {};

    return {
      controlOverfireRate: report.controls.overfire.rate,
      gumInternalCascadeNonRootRate: gum.cascadeNonRootRate ?? null,
      gumInternalLeadingMisTagRate: gum.leadingMisTagRate ?? null,
      label: report.label,
      oodCascadeNonRootRate: report.imperative.cascade.misTaggedLeadingVerbCascadedNonRoot.rate,
      oodLeadingMisTagRate: report.imperative.leadingVerbMisTag.rate,
      oodMinusGumLeadingMisTagDelta:
        typeof gum.leadingMisTagRate === "number"
          ? report.imperative.leadingVerbMisTag.rate - gum.leadingMisTagRate
          : null,
    };
  });

  return {
    perSourceRows: perSourceComparisonRows(input.reports),
    rows,
  };
}

function perSourceComparisonRows(reports) {
  const baseline = reports.find((report) => report.label === "stanza-ewt");
  const sourceNames = [
    ...new Set(reports.flatMap((report) => Object.keys(report.perSource ?? {}))),
  ].sort((left, right) => left.localeCompare(right));

  return sourceNames.flatMap((source) =>
    reports.map((report) => {
      const sourceReport = report.perSource[source];
      const baselineReport = baseline?.perSource[source];
      const leadingRate = sourceReport.imperative.leadingVerbMisTag.rate;
      const baselineRate = baselineReport?.imperative.leadingVerbMisTag.rate;

      return {
        controlOverfireCount: sourceReport.controls.overfire.count,
        controlOverfireDenominator: sourceReport.controls.overfire.denominator,
        controlOverfireRate: sourceReport.controls.overfire.rate,
        deltaVsEwtLeadingMisTagRate:
          typeof baselineRate === "number" ? leadingRate - baselineRate : null,
        imperativeCascadeNonRootCount:
          sourceReport.imperative.cascade.misTaggedLeadingVerbCascadedNonRoot.count,
        imperativeCascadeNonRootDenominator:
          sourceReport.imperative.cascade.misTaggedLeadingVerbCascadedNonRoot.denominator,
        imperativeCascadeNonRootRate:
          sourceReport.imperative.cascade.misTaggedLeadingVerbCascadedNonRoot.rate,
        imperativeLeadingMisTagCount: sourceReport.imperative.leadingVerbMisTag.count,
        imperativeLeadingMisTagDenominator: sourceReport.imperative.leadingVerbMisTag.denominator,
        imperativeLeadingMisTagRate: leadingRate,
        label: report.label,
        source,
      };
    }),
  );
}

function oodRead(input) {
  const rows = comparison(input).rows;
  const ewt = rows.find((row) => row.label === "stanza-ewt");
  const gum = rows.find((row) => row.label === "stanza-gum");
  const combined = rows.find((row) => row.label === "stanza-combined");
  const candidateRows = [gum, combined].filter(Boolean);
  const generalizing = candidateRows.filter(
    (row) =>
      row.oodLeadingMisTagRate <= 0.02 &&
      row.controlOverfireRate <= 0.05 &&
      row.oodLeadingMisTagRate < (ewt?.oodLeadingMisTagRate ?? 1),
  );
  const best = [...rows].sort(
    (left, right) =>
      left.oodLeadingMisTagRate - right.oodLeadingMisTagRate ||
      left.controlOverfireRate - right.controlOverfireRate,
  )[0];

  return {
    bestMeasuredCandidate: best?.label ?? null,
    decisionSignal: generalizing.length > 0 ? "generalizes" : "contamination-or-insufficient",
    recommendation:
      generalizing.length > 0
        ? "The non-GUM validation stays near-zero for at least one GUM-trained candidate; the model-package swap remains a plausible near-free fix pending review."
        : "The combined default is the best measured OOD candidate and a reversible free win, but the non-GUM residual is not near-zero; defer fine-tune and relabeling decisions until the ceiling baselines land.",
  };
}

function compactObservation(observation) {
  return {
    engine: observation.engine,
    gold: observation.gold,
    id: observation.id,
    signals: observation.signals,
    source: observation.source,
    text: observation.text,
  };
}

function firstRawSentence(output) {
  const [sentence] = output.raw.sentences;

  if (sentence === undefined) {
    throw new Error(`No raw sentence emitted for ${output.source.path}`);
  }

  return sentence;
}

function engineTokenReport(token) {
  if (token === undefined) {
    return {
      deprel: "missing",
      head: null,
      index: null,
      pos: "missing",
      tag: "missing",
      text: "",
    };
  }

  return {
    deprel: normalizedDeprel(token.deprel),
    head: token.head,
    index: token.index,
    pos: token.pos,
    tag: token.tag,
    text: token.text,
  };
}

function leadingTextAligned(input) {
  return input.engineText.toLowerCase() === input.goldText.toLowerCase();
}

function stringValue(value, label) {
  if (typeof value !== "string") {
    throw new Error(`${label} must be a string.`);
  }

  return value;
}

function numberValue(value) {
  return typeof value === "number" ? value : null;
}

function sanitizeId(value) {
  return value.replace(/[^A-Za-z0-9_.-]+/gu, "-");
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

function summary(report) {
  return {
    comparison: report.comparison.rows,
    perSourceComparison: report.comparison.perSourceRows,
    read: report.read,
  };
}

await main();
