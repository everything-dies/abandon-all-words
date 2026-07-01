#!/usr/bin/env node
import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { text as streamText } from "node:stream/consumers";
import { fileURLToPath } from "node:url";

import {
  chunk,
  groupBy,
  isRecord,
  mapSequential,
  ratio,
  sha256,
  stableJson,
  topCounts,
} from "./lib/fp.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const goldFile = join(repoRoot, "prose-ast/04-any-english/gold/imperative-ood-validation.json");
const combinedFile = join(
  repoRoot,
  "prose-ast/04-any-english/results/imperative-ood-validation.json",
);
const outFile = join(
  repoRoot,
  "prose-ast/04-any-english/results/imperative-ceiling-baselines.json",
);
const pythonCommand = process.env.AAW_CEILING_PYTHON ?? "/tmp/aaw-linguistics-venv/bin/python";
const ollamaEndpoint =
  process.env.AAW_CEILING_OLLAMA_ENDPOINT ?? "http://127.0.0.1:11434/api/generate";
const ollamaModel = process.env.AAW_CEILING_OLLAMA_MODEL ?? "llama3.1:8b";
const llmBatchSize = Number.parseInt(process.env.AAW_CEILING_LLM_BATCH_SIZE ?? "20", 10);
const topLimit = 20;

async function main() {
  const gold = await readGold();
  const combined = await readCombined();
  const spacyTransformer = await evaluateSpacyTransformer(gold.records);
  const llmDirect = await evaluateLlmDirect(gold.records);
  const report = {
    schemaVersion: "aaw/imperative-ceiling-baselines/v0",
    source: {
      combinedBaseline: relative(repoRoot, combinedFile),
      gold: relative(repoRoot, goldFile),
    },
    discipline: {
      engineReceivesGold: false,
      evaluatorOnlyGoldConsumer: true,
      noFineTune: true,
      noSyntheticRegeneration: true,
    },
    run: {
      concurrency: Math.min(2, availableParallelism()),
      controls: gold.controls,
      imperatives: gold.imperatives,
      llmBatchSize,
      sentences: gold.records.length,
    },
    candidates: [combined, spacyTransformer, llmDirect],
    comparison: comparison([combined, spacyTransformer, llmDirect]),
    read: readBaselines([combined, spacyTransformer, llmDirect]),
  };

  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, stableJson(report));
  process.stdout.write(`${stableJson(summary(report))}\n`);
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
    text: stringValue(row.text, `row ${id} text`),
  };
}

async function readCombined() {
  const parsed = JSON.parse(await readFile(combinedFile, "utf8"));
  const candidate = parsed.candidates.find((item) => item.label === "stanza-combined");

  return {
    aggregate: {
      controls: candidate.controls,
      imperative: candidate.imperative,
    },
    label: "stanza-combined",
    metadata: {
      defaultEngine: true,
      fromArtifact: relative(repoRoot, combinedFile),
      tool: candidate.tool,
      usesWorkerDefault: candidate.usesWorkerDefault,
    },
    perSource: candidate.perSource,
    status: "measured",
  };
}

async function evaluateSpacyTransformer(records) {
  try {
    const first = await spacyTransformerPass(records);
    const second = await spacyTransformerPass(records);
    const observations = observationsFor({
      outputs: first.outputs,
      records,
    });

    return measuredCandidate({
      deterministic: {
        byteIdenticalTwice: first.hash === second.hash,
        firstHash: first.hash,
        secondHash: second.hash,
      },
      label: "spacy-transformer",
      metadata: {
        model: "en_core_web_trf",
        python: pythonCommand,
        tool: "spaCy transformer direct probe",
      },
      observations,
    });
  } catch (error) {
    return skippedCandidate({
      label: "spacy-transformer",
      reason: errorMessage(error),
    });
  }
}

async function spacyTransformerPass(records) {
  const output = await runPythonJson({
    input: {
      records: records.map((record) => ({
        id: record.id,
        text: record.text,
      })),
    },
    script: spacyTransformerPython(),
  });

  return {
    hash: sha256(stableJson(output)),
    outputs: Array.isArray(output.items) ? output.items : [],
  };
}

function spacyTransformerPython() {
  return String.raw`
import json
import sys

import spacy

payload = json.load(sys.stdin)
records = payload["records"]
nlp = spacy.load("en_core_web_trf")
docs = list(nlp.pipe([record["text"] for record in records], batch_size=8))

def token_row(record, doc):
    token = doc[0] if len(doc) > 0 else None
    return {
        "id": record["id"],
        "leadingText": "" if token is None else token.text,
        "leadingPos": "missing" if token is None else token.pos_,
        "leadingTag": "missing" if token is None else token.tag_,
        "leadingDeprel": "missing" if token is None else token.dep_,
        "imperativeRoot": False if token is None else token.dep_.lower() == "root",
    }

json.dump({"items": [token_row(record, doc) for record, doc in zip(records, docs)]}, sys.stdout, sort_keys=True)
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

async function evaluateLlmDirect(records) {
  try {
    const first = await llmDirectPass(records);
    const second = await llmDirectPass(records);
    const observations = observationsFor({
      outputs: first.outputs,
      records,
    });

    return measuredCandidate({
      deterministic: {
        byteIdenticalTwice: first.hash === second.hash,
        firstHash: first.hash,
        secondHash: second.hash,
      },
      label: "ollama-llm-direct",
      metadata: {
        endpoint: ollamaEndpoint,
        model: ollamaModel,
        prompt: "leading-token POS + imperative-root JSON classifier; no gold labels supplied",
        provider: "ollama",
      },
      observations,
    });
  } catch (error) {
    return skippedCandidate({
      label: "ollama-llm-direct",
      reason: errorMessage(error),
    });
  }
}

async function llmDirectPass(records) {
  const batches = chunk(records, llmBatchSize);
  const batchOutputs = await mapSequential(batches, (batch, index) => llmBatch({ batch, index }));
  const outputs = batchOutputs.flatMap((batch) => batch.items);

  return {
    hash: sha256(stableJson(outputs)),
    outputs,
  };
}

async function llmBatch(input) {
  const response = await fetch(ollamaEndpoint, {
    body: JSON.stringify({
      format: "json",
      model: ollamaModel,
      options: {
        num_ctx: 8192,
        seed: 7000 + input.index,
        temperature: 0,
      },
      prompt: llmPrompt(input.batch),
      stream: false,
    }),
    headers: {
      "content-type": "application/json",
    },
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(`ollama ${String(response.status)} ${await response.text()}`);
  }

  const payload = await response.json();
  const parsed = parseJsonObject(String(payload.response ?? ""));
  const items = Array.isArray(parsed.items) ? parsed.items : [];
  const missingIds = input.batch
    .filter((record) => items.every((candidate) => candidate?.id !== record.id))
    .map((record) => record.id);

  if (missingIds.length > 0) {
    throw new Error(
      `ollama response did not return ${String(missingIds.length)} requested ids; first missing=${missingIds[0]}`,
    );
  }

  return {
    items: input.batch.map((record) =>
      normalizeLlmItem({
        item: items.find((candidate) => candidate?.id === record.id),
        record,
      }),
    ),
  };
}

function llmPrompt(records) {
  return `You are a strict English syntax labeler.
Return ONLY a JSON object with this shape:
{"items":[{"id":"...","leadingText":"first surface token","leadingPos":"UPOS tag","leadingTag":"short tag or empty","leadingDeprel":"root|not-root|missing","imperativeRoot":true}]}

Task:
- For each sentence, inspect only the sentence text.
- Label the first surface token with a Universal POS tag such as VERB, NOUN, ADJ, ADV, DET, PRON, PROPN, AUX, ADP, SCONJ, CCONJ, NUM, PUNCT, X.
- Set imperativeRoot true only when that first token is the main imperative verb/root of the sentence.
- Do not infer from ids. Do not add explanations. Do not use markdown.

Sentences:
${stableJson({
  sentences: records.map((record) => ({
    id: record.id,
    text: record.text,
  })),
})}`;
}

function normalizeLlmItem(input) {
  return {
    id: input.record.id,
    imperativeRoot: input.item?.imperativeRoot === true,
    leadingDeprel:
      typeof input.item?.leadingDeprel === "string" ? input.item.leadingDeprel : "missing",
    leadingPos: normalizePos(input.item?.leadingPos),
    leadingTag: typeof input.item?.leadingTag === "string" ? input.item.leadingTag : "",
    leadingText:
      typeof input.item?.leadingText === "string"
        ? input.item.leadingText
        : input.record.leading.text,
  };
}

function parseJsonObject(value) {
  try {
    return JSON.parse(value);
  } catch {
    return JSON.parse(
      value
        .replace(/^```(?:json)?/u, "")
        .replace(/```$/u, "")
        .trim(),
    );
  }
}

function observationsFor(input) {
  const byId = Object.fromEntries(input.outputs.map((item) => [item.id, item]));

  return input.records.map((record) =>
    observation({
      output: byId[record.id],
      record,
    }),
  );
}

function observation(input) {
  const engine = engineTokenReport(input.output);
  const imperative = input.record.clauseType === "imperative";

  return {
    clauseType: input.record.clauseType,
    engine,
    gold: input.record.leading,
    id: input.record.id,
    source: input.record.source,
    signals: {
      imperativeRoot: engine.imperativeRoot,
      leadingTextAligned: leadingTextAligned({
        engineText: engine.text,
        goldText: input.record.leading.text,
      }),
    },
    text: input.record.text,
    verdict: {
      imperativeRootMiss:
        imperative && input.record.leading.pos === "VERB" && engine.imperativeRoot !== true,
      leadingMistag:
        imperative &&
        input.record.leading.pos === "VERB" &&
        engine.pos !== input.record.leading.pos,
      overfire: !imperative && input.record.leading.pos !== "VERB" && engine.pos === "VERB",
      rootOverfire:
        !imperative && input.record.leading.pos !== "VERB" && engine.imperativeRoot === true,
    },
  };
}

function engineTokenReport(output) {
  if (!isRecord(output)) {
    return {
      deprel: "missing",
      imperativeRoot: false,
      pos: "missing",
      tag: "missing",
      text: "",
    };
  }

  return {
    deprel: typeof output.leadingDeprel === "string" ? output.leadingDeprel : "missing",
    imperativeRoot: output.imperativeRoot === true,
    pos: normalizePos(output.leadingPos),
    tag: typeof output.leadingTag === "string" ? output.leadingTag : "missing",
    text: typeof output.leadingText === "string" ? output.leadingText : "",
  };
}

function measuredCandidate(input) {
  const aggregate = aggregateReport(input.observations);

  return {
    aggregate,
    determinism: input.deterministic,
    label: input.label,
    metadata: input.metadata,
    perSource: perSourceReport(input.observations),
    status: "measured",
  };
}

function skippedCandidate(input) {
  return {
    label: input.label,
    reason: input.reason,
    status: "skipped",
  };
}

function aggregateReport(observations) {
  return {
    controls: controlReport(observations),
    imperative: imperativeReport(observations),
  };
}

function imperativeReport(observations) {
  const rows = observations.filter((item) => item.clauseType === "imperative");
  const goldLeadingVerbs = rows.filter((item) => item.gold.pos === "VERB");
  const mistagged = goldLeadingVerbs.filter((item) => item.verdict.leadingMistag);
  const rootMisses = goldLeadingVerbs.filter((item) => item.verdict.imperativeRootMiss);

  return {
    distributions: {
      engineDeprelOnMistagged: topValues(mistagged.map((item) => item.engine.deprel)),
      enginePosOnMistagged: topValues(mistagged.map((item) => item.engine.pos)),
      leadingTextOnMistagged: topValues(mistagged.map((item) => item.gold.text)),
      sourceOnMistagged: topValues(mistagged.map((item) => item.source)),
    },
    goldLeadingVerbCount: goldLeadingVerbs.length,
    imperativeRootMiss: countAndRate(rootMisses.length, goldLeadingVerbs.length),
    leadingTextAlignment: countAndRate(
      goldLeadingVerbs.filter((item) => item.signals.leadingTextAligned).length,
      goldLeadingVerbs.length,
    ),
    leadingVerbMisTag: countAndRate(mistagged.length, goldLeadingVerbs.length),
    observations: [...mistagged, ...rootMisses].map(compactObservation),
    sentenceCount: rows.length,
  };
}

function controlReport(observations) {
  const rows = observations.filter((item) => item.clauseType === "declarative");
  const goldLeadingNonVerbs = rows.filter((item) => item.gold.pos !== "VERB");
  const overfires = goldLeadingNonVerbs.filter((item) => item.verdict.overfire);
  const rootOverfires = goldLeadingNonVerbs.filter((item) => item.verdict.rootOverfire);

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
    observations: [...overfires, ...rootOverfires].map(compactObservation),
    overfire: countAndRate(overfires.length, goldLeadingNonVerbs.length),
    rootOverfire: countAndRate(rootOverfires.length, goldLeadingNonVerbs.length),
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
          ...aggregateReport(rows),
          sentenceCount: rows.length,
        },
      ]),
  );
}

function comparison(candidates) {
  const rows = candidates.map(comparisonRow);

  return {
    perSourceRows: perSourceComparisonRows(candidates),
    rows,
  };
}

function comparisonRow(candidate) {
  if (candidate.status !== "measured") {
    return {
      label: candidate.label,
      reason: candidate.reason,
      status: candidate.status,
    };
  }

  return {
    controlOverfireRate: candidate.aggregate.controls.overfire.rate,
    imperativeRootMissRate: candidate.aggregate.imperative.imperativeRootMiss?.rate ?? null,
    label: candidate.label,
    leadingMisTagRate: candidate.aggregate.imperative.leadingVerbMisTag.rate,
    status: candidate.status,
  };
}

function perSourceComparisonRows(candidates) {
  const measured = candidates.filter((candidate) => candidate.status === "measured");
  const sourceNames = [
    ...new Set(measured.flatMap((candidate) => Object.keys(candidate.perSource ?? {}))),
  ].sort((left, right) => left.localeCompare(right));

  return sourceNames.flatMap((source) =>
    measured.map((candidate) => {
      const sourceReport = candidate.perSource[source];

      return {
        controlOverfireCount: sourceReport.controls.overfire.count,
        controlOverfireDenominator: sourceReport.controls.overfire.denominator,
        controlOverfireRate: sourceReport.controls.overfire.rate,
        imperativeRootMissCount: sourceReport.imperative.imperativeRootMiss?.count ?? null,
        imperativeRootMissDenominator:
          sourceReport.imperative.imperativeRootMiss?.denominator ?? null,
        imperativeRootMissRate: sourceReport.imperative.imperativeRootMiss?.rate ?? null,
        leadingMisTagCount: sourceReport.imperative.leadingVerbMisTag.count,
        leadingMisTagDenominator: sourceReport.imperative.leadingVerbMisTag.denominator,
        leadingMisTagRate: sourceReport.imperative.leadingVerbMisTag.rate,
        label: candidate.label,
        source,
      };
    }),
  );
}

function readBaselines(candidates) {
  const measured = candidates
    .filter((candidate) => candidate.status === "measured")
    .map((candidate) => ({
      controlOverfireRate: candidate.aggregate.controls.overfire.rate,
      imperativeRootMissRate: candidate.aggregate.imperative.imperativeRootMiss?.rate ?? null,
      label: candidate.label,
      leadingMisTagRate: candidate.aggregate.imperative.leadingVerbMisTag.rate,
    }));
  const byLeadingPos = [...measured].sort(
    (left, right) =>
      left.leadingMisTagRate - right.leadingMisTagRate ||
      (left.imperativeRootMissRate ?? 1) - (right.imperativeRootMissRate ?? 1) ||
      left.controlOverfireRate - right.controlOverfireRate,
  );
  const byBalancedSignal = [...measured].sort(
    (left, right) =>
      balancedScore(left) - balancedScore(right) ||
      left.leadingMisTagRate - right.leadingMisTagRate ||
      left.controlOverfireRate - right.controlOverfireRate,
  );
  const skipped = candidates.filter((candidate) => candidate.status === "skipped");

  return {
    bestBalancedCandidate: byBalancedSignal[0]?.label ?? null,
    bestLeadingPosCandidate: byLeadingPos[0]?.label ?? null,
    measured,
    recommendation:
      byBalancedSignal[0]?.label === "spacy-transformer"
        ? "spaCy transformer is the best balanced teacher candidate: it beats combined on leading POS while keeping imperative-root misses low. LLM-direct is a POS ceiling, but its root signal is too weak as-is."
        : "Review the ceiling rows before any relabeling or fine-tune; the best leading-POS candidate is not necessarily the best teacher for full parse labels.",
    skipped,
  };
}

function balancedScore(row) {
  return row.leadingMisTagRate + (row.imperativeRootMissRate ?? 1) + row.controlOverfireRate;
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

function leadingTextAligned(input) {
  return input.engineText.toLowerCase() === input.goldText.toLowerCase();
}

function normalizePos(value) {
  return typeof value === "string" ? value.trim().toUpperCase() : "missing";
}

function stringValue(value, label) {
  if (typeof value !== "string") {
    throw new Error(`${label} must be a string.`);
  }

  return value;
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
    comparison: report.comparison.rows,
    perSourceComparison: report.comparison.perSourceRows,
    read: report.read,
  };
}

await main();
