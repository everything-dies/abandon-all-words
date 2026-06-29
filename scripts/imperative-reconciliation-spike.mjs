#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { fromRawLinguisticsDocument } from "../packages/prose-ast/dist/src/v1/index.js";
import { runRawLinguisticsPool } from "../packages/cli/dist/src/linguistics/pool.js";
import { defaultRawLinguisticsTool } from "../packages/cli/dist/src/linguistics/tool.js";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const goldDir = join(repoRoot, "prose-ast/04-any-english/gold");
const outFile = join(
  repoRoot,
  "prose-ast/04-any-english/results/imperative-reconciliation-spike.json",
);
const concurrency = Number.parseInt(
  process.env.AAW_SPIKE_CONCURRENCY ?? String(Math.min(4, availableParallelism())),
  10,
);
const queueLimit = Number.parseInt(process.env.AAW_SPIKE_QUEUE_LIMIT ?? "4096", 10);
const topLimit = 20;

async function main() {
  const imperative = await readGoldSet({
    fileName: "a1-imperative.json",
    tier: "imperative",
  });
  const hybrid = await readGoldSet({
    fileName: "a1-hybrid.json",
    tier: "hybrid",
  });
  const records = [...imperative.records, ...hybrid.records];
  const jobs = records.map(jobFor);
  const first = await rawRun({ jobs, label: "first" });
  const second = await rawRun({ jobs, label: "second" });
  const observations = records.map((record, index) =>
    leadingObservation({
      document: outputAt({ index, outputs: first.outputs }),
      record,
    }),
  );
  const recall = recallReport(
    observations.filter((observation) => observation.tier === "imperative"),
  );
  const precision = precisionReport(
    observations.filter((observation) => observation.tier === "hybrid"),
  );
  const report = {
    schemaVersion: "aaw/imperative-reconciliation-spike/v0",
    source: {
      goldDir: relative(repoRoot, goldDir),
      precisionGold: "a1-hybrid.json",
      recallGold: "a1-imperative.json",
    },
    discipline: {
      engineChanged: false,
      engineReceivesGold: false,
      evaluatorOnlyGoldConsumer: true,
      existingEnginePipeline: true,
      noReconciliationRuleBuilt: true,
    },
    run: {
      concurrency,
      queueLimit,
      sentences: records.length,
      tool: first.outputs[0]?.output.raw.tool ?? {},
    },
    determinism: {
      byteIdenticalTwice: first.hash === second.hash,
      firstHash: first.hash,
      secondHash: second.hash,
    },
    recall,
    precision,
    read: spikeRead({ precision, recall }),
  };

  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, stableJson(report));
  process.stdout.write(`${stableJson(summary(report))}\n`);
}

async function readGoldSet(input) {
  const parsed = JSON.parse(await readFile(join(goldDir, input.fileName), "utf8"));
  const sentences = Array.isArray(parsed.sentences) ? parsed.sentences : [];

  return {
    ...input,
    records: sentences.map((sentence, index) => ({
      index,
      sentence,
      tier: input.tier,
    })),
  };
}

function jobFor(record) {
  const id = `${record.tier}/${sanitizeId(sentenceId(record))}.txt#sentence-1`;

  return {
    content: record.sentence.text,
    sentenceSourceMap: [
      {
        headingPath: [],
        id,
        index: 0,
        markdownKind: "gold-sentence",
        span: record.sentence.span,
        text: record.sentence.text,
      },
    ],
    sentences: [
      {
        id,
        text: record.sentence.text,
      },
    ],
    sourcePath: `${record.tier}/${sanitizeId(sentenceId(record))}.txt`,
  };
}

async function rawRun(input) {
  const outputs = await runRawLinguisticsPool({
    concurrency,
    jobs: input.jobs,
    queueLimit,
    tool: spikeRawTool(),
  });

  return {
    hash: sha256(stableJson(outputs.map((output) => output.output))),
    label: input.label,
    outputs,
  };
}

function outputAt(input) {
  const output = input.outputs[input.index]?.output;

  if (output === undefined) {
    throw new Error(`No raw output at index ${String(input.index)}.`);
  }

  return output;
}

function leadingObservation(input) {
  const rawSentence = input.document.raw.sentences[0];
  const ast = fromRawLinguisticsDocument({
    document: input.document,
  });
  const engineSentence = ast.root.edges[0]?.node ?? ast.root;
  const goldTokens = tokenNodes(input.record.sentence);
  const [gold] = goldTokens;
  const rawTokens = rawSentence?.tokens ?? [];
  const overlapping =
    gold === undefined ? [] : rawTokens.filter((token) => overlaps(token.span, requireSpan(gold)));
  const engine = overlapping.length === 1 ? overlapping[0] : rawTokens[0];
  const aligned =
    gold !== undefined &&
    engine !== undefined &&
    overlapping.length === 1 &&
    overlappingGoldTokens({
      engine,
      goldTokens,
    }).length === 1;
  const astSignal =
    engine === undefined ? emptyAstSignal() : tokenAstSignal({ engineSentence, token: engine });
  const nsubjDependents =
    engine === undefined
      ? []
      : rawTokens.filter(
          (token) =>
            token.head === engine.index && baseDeprel(normalizedDeprel(token.deprel)) === "nsubj",
        );
  const hasNsubjAnywhere = rawTokens.some(
    (token) => baseDeprel(normalizedDeprel(token.deprel)) === "nsubj",
  );
  const engineBaseDeprel =
    engine === undefined ? "missing" : baseDeprel(normalizedDeprel(engine.deprel));
  const root = engineBaseDeprel === "root";
  const noNsubjDependent = nsubjDependents.length === 0;

  return {
    aligned,
    engine: engineTokenReport(engine),
    gold: goldTokenReport(gold),
    id: sentenceId(input.record),
    signals: {
      anySOrVPAncestor: astSignal.anySOrVPAncestor,
      hasNsubjAnywhere,
      immediateParentSOrVP: astSignal.immediateParentSOrVP,
      noNsubjAnywhere: !hasNsubjAnywhere,
      noNsubjDependent,
      root,
      rootNoNsubjAnywhere: root && !hasNsubjAnywhere,
      rootNoNsubjDependent: root && noNsubjDependent,
      rootNoNsubjDependentAndAnySOrVPAncestor:
        root && noNsubjDependent && astSignal.anySOrVPAncestor,
      rootNoNsubjDependentAndImmediateParentSOrVP:
        root && noNsubjDependent && astSignal.immediateParentSOrVP,
    },
    text: input.record.sentence.text,
    tier: input.record.tier,
  };
}

function tokenAstSignal(input) {
  const parentByNode = new Map();
  walk(input.engineSentence, null, (node, parent) => {
    parentByNode.set(node, parent);
  });
  const tokenNode = tokenNodes(input.engineSentence).find(
    (node) =>
      spansOverlap(node.span, input.token.span) &&
      (node.text === input.token.text || String(node.attrs?.pos ?? "") === input.token.pos),
  );

  if (tokenNode === undefined) {
    return emptyAstSignal();
  }

  const ancestors = [];
  let parent = parentByNode.get(tokenNode);

  while (parent !== null && parent !== undefined) {
    ancestors.push(parent);
    parent = parentByNode.get(parent);
  }

  const cats = ancestors.map((node) => stringAttr(node, "cat")).filter((cat) => cat !== null);
  const [immediateParentCat] = cats;
  const immediateParentBaseCat =
    immediateParentCat === undefined ? null : baseCategory(immediateParentCat);
  const ancestorBaseCats = cats.map(baseCategory);

  return {
    ancestorBaseCats,
    ancestorCats: cats,
    anySOrVPAncestor: ancestorBaseCats.some((cat) => cat === "S" || cat === "VP"),
    immediateParentBaseCat,
    immediateParentCat: immediateParentCat ?? null,
    immediateParentSOrVP: immediateParentBaseCat === "S" || immediateParentBaseCat === "VP",
  };
}

function emptyAstSignal() {
  return {
    ancestorBaseCats: [],
    ancestorCats: [],
    anySOrVPAncestor: false,
    immediateParentBaseCat: null,
    immediateParentCat: null,
    immediateParentSOrVP: false,
  };
}

function recallReport(observations) {
  const goldLeadingVerbs = observations.filter((observation) => observation.gold.pos === "VERB");
  const misTagged = goldLeadingVerbs.filter((observation) => observation.engine.pos !== "VERB");
  const alignedMisTagged = misTagged.filter((observation) => observation.aligned);
  const rootNoNsubj = misTagged.filter((observation) => observation.signals.rootNoNsubjDependent);
  const rootNoNsubjAnySOrVP = misTagged.filter(
    (observation) => observation.signals.rootNoNsubjDependentAndAnySOrVPAncestor,
  );
  const rootNoNsubjImmediateSOrVP = misTagged.filter(
    (observation) => observation.signals.rootNoNsubjDependentAndImmediateParentSOrVP,
  );

  return {
    tier: "imperative",
    sentenceCount: observations.length,
    goldLeadingVerbCount: goldLeadingVerbs.length,
    alignedGoldLeadingVerbCount: goldLeadingVerbs.filter((observation) => observation.aligned)
      .length,
    misTaggedLeadingVerbCount: misTagged.length,
    alignedMisTaggedLeadingVerbCount: alignedMisTagged.length,
    recoverable: {
      rootNoNsubjDependent: countAndRate(rootNoNsubj.length, misTagged.length),
      rootNoNsubjDependentAndAnySOrVPAncestor: countAndRate(
        rootNoNsubjAnySOrVP.length,
        misTagged.length,
      ),
      rootNoNsubjDependentAndImmediateParentSOrVP: countAndRate(
        rootNoNsubjImmediateSOrVP.length,
        misTagged.length,
      ),
    },
    signalBreakdown: {
      anySOrVPAncestor: countAndRate(
        misTagged.filter((observation) => observation.signals.anySOrVPAncestor).length,
        misTagged.length,
      ),
      immediateParentSOrVP: countAndRate(
        misTagged.filter((observation) => observation.signals.immediateParentSOrVP).length,
        misTagged.length,
      ),
      noNsubjAnywhere: countAndRate(
        misTagged.filter((observation) => observation.signals.noNsubjAnywhere).length,
        misTagged.length,
      ),
      noNsubjDependent: countAndRate(
        misTagged.filter((observation) => observation.signals.noNsubjDependent).length,
        misTagged.length,
      ),
      root: countAndRate(
        misTagged.filter((observation) => observation.signals.root).length,
        misTagged.length,
      ),
      rootNoNsubjAnywhere: countAndRate(
        misTagged.filter((observation) => observation.signals.rootNoNsubjAnywhere).length,
        misTagged.length,
      ),
    },
    distributions: {
      enginePosOnMisTagged: topCounts(misTagged.map((observation) => observation.engine.pos)),
      leadingTextOnMisTagged: topCounts(misTagged.map((observation) => observation.gold.text)),
    },
    observations: misTagged.map(compactObservation),
  };
}

function precisionReport(observations) {
  const goldNonVerbs = observations.filter((observation) => observation.gold.pos !== "VERB");
  const alignedGoldNonVerbs = goldNonVerbs.filter((observation) => observation.aligned);
  const rootNoNsubj = goldNonVerbs.filter(
    (observation) => observation.signals.rootNoNsubjDependent,
  );
  const rootNoNsubjAnySOrVP = goldNonVerbs.filter(
    (observation) => observation.signals.rootNoNsubjDependentAndAnySOrVPAncestor,
  );
  const rootNoNsubjImmediateSOrVP = goldNonVerbs.filter(
    (observation) => observation.signals.rootNoNsubjDependentAndImmediateParentSOrVP,
  );

  return {
    tier: "hybrid",
    sentenceCount: observations.length,
    goldLeadingNonVerbCount: goldNonVerbs.length,
    alignedGoldLeadingNonVerbCount: alignedGoldNonVerbs.length,
    falsePositiveRisk: {
      rootNoNsubjDependent: countAndRate(rootNoNsubj.length, goldNonVerbs.length),
      rootNoNsubjDependentAlignedOnly: countAndRate(rootNoNsubj.length, alignedGoldNonVerbs.length),
      rootNoNsubjDependentAndAnySOrVPAncestor: countAndRate(
        rootNoNsubjAnySOrVP.length,
        goldNonVerbs.length,
      ),
      rootNoNsubjDependentAndImmediateParentSOrVP: countAndRate(
        rootNoNsubjImmediateSOrVP.length,
        goldNonVerbs.length,
      ),
    },
    signalBreakdown: {
      anySOrVPAncestor: countAndRate(
        goldNonVerbs.filter((observation) => observation.signals.anySOrVPAncestor).length,
        goldNonVerbs.length,
      ),
      immediateParentSOrVP: countAndRate(
        goldNonVerbs.filter((observation) => observation.signals.immediateParentSOrVP).length,
        goldNonVerbs.length,
      ),
      root: countAndRate(
        goldNonVerbs.filter((observation) => observation.signals.root).length,
        goldNonVerbs.length,
      ),
    },
    distributions: {
      enginePosOnFalsePositive: topCounts(rootNoNsubj.map((observation) => observation.engine.pos)),
      goldPos: topCounts(goldNonVerbs.map((observation) => observation.gold.pos)),
      leadingTextOnFalsePositive: topCounts(
        rootNoNsubj.map((observation) => observation.gold.text),
      ),
    },
    observations: rootNoNsubj.map(compactObservation),
  };
}

function compactObservation(observation) {
  return {
    aligned: observation.aligned,
    engine: observation.engine,
    gold: observation.gold,
    id: observation.id,
    signals: observation.signals,
    text: observation.text,
  };
}

function spikeRead(input) {
  const recoverable = input.recall.recoverable.rootNoNsubjDependent.rate;
  const recoverableWithAnyPhrase =
    input.recall.recoverable.rootNoNsubjDependentAndAnySOrVPAncestor.rate;
  const falsePositive = input.precision.falsePositiveRisk.rootNoNsubjDependent.rate;
  const falsePositiveWithAnyPhrase =
    input.precision.falsePositiveRisk.rootNoNsubjDependentAndAnySOrVPAncestor.rate;
  const strong = recoverable >= 0.8 && falsePositive <= 0.05;

  return {
    buildSignal:
      strong || (recoverableWithAnyPhrase >= 0.8 && falsePositiveWithAnyPhrase <= 0.05)
        ? "strong"
        : "weak-or-mixed",
    rationale:
      strong || (recoverableWithAnyPhrase >= 0.8 && falsePositiveWithAnyPhrase <= 0.05)
        ? "The root + no-nsubj signal recovers most imperative leading-verb POS misses while rarely firing on non-verb-initial general GUM sentences."
        : "The root + no-nsubj signal is not clean enough on these measurements to build without more constraints.",
    thresholds: {
      falsePositiveRiskMaximumForStrongSignal: 0.05,
      recoverableMinimumForStrongSignal: 0.8,
    },
  };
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

function goldTokenReport(token) {
  if (token === undefined) {
    return {
      deprel: "missing",
      head: null,
      id: null,
      pos: "missing",
      tag: "missing",
      text: "",
    };
  }

  return {
    deprel: String(token.attrs?.deprel ?? "missing"),
    head: typeof token.attrs?.head === "string" ? token.attrs.head : null,
    id: typeof token.id === "string" ? token.id : null,
    pos: String(token.attrs?.pos ?? "missing"),
    tag: String(token.attrs?.tag ?? "missing"),
    text: token.text,
  };
}

function tokenNodes(node, out = []) {
  if (typeof node?.attrs?.pos === "string") {
    out.push(node);
  }

  for (const item of node?.edges ?? []) {
    tokenNodes(item.node, out);
  }

  return out;
}

function walk(node, parent, visit) {
  visit(node, parent);

  for (const item of node?.edges ?? []) {
    walk(item.node, node, visit);
  }
}

function overlappingGoldTokens(input) {
  return input.goldTokens.filter((gold) => overlaps(input.engine.span, requireSpan(gold)));
}

function overlaps(left, right) {
  return left.start < right.end && right.start < left.end;
}

function spansOverlap(left, right) {
  return left !== null && left !== undefined && overlaps(left, right);
}

function requireSpan(node) {
  if (node?.span === undefined || node.span === null) {
    throw new Error(`Gold token has no span: ${String(node?.text ?? "unknown")}`);
  }

  return node.span;
}

function stringAttr(node, key) {
  const value = node?.attrs?.[key];

  return typeof value === "string" ? value : null;
}

function sentenceId(record) {
  return String(record.sentence.attrs?.sent_id ?? `${record.tier}-${String(record.index + 1)}`);
}

function sanitizeId(value) {
  return value.replace(/[^A-Za-z0-9_.-]+/gu, "-");
}

function normalizedDeprel(value) {
  return value === "ROOT" ? "root" : String(value).toLowerCase();
}

function baseDeprel(value) {
  return value.split(":")[0] ?? value;
}

function baseCategory(value) {
  return value.split("-")[0]?.toUpperCase() ?? value.toUpperCase();
}

function countAndRate(count, denominator) {
  return {
    count,
    denominator,
    rate: ratio(count, denominator),
  };
}

function ratio(numerator, denominator) {
  return denominator === 0 ? 0 : numerator / denominator;
}

function topCounts(values) {
  const counts = values.reduce((sum, value) => {
    const key = String(value);

    return {
      ...sum,
      [key]: (sum[key] ?? 0) + 1,
    };
  }, {});
  const total = values.length;

  return Object.entries(counts)
    .sort(([leftKey, leftValue], [rightKey, rightValue]) =>
      leftValue === rightValue ? leftKey.localeCompare(rightKey) : rightValue - leftValue,
    )
    .slice(0, topLimit)
    .map(([value, count]) => ({
      count,
      rate: ratio(count, total),
      value,
    }));
}

function summary(report) {
  return {
    determinism: report.determinism,
    precision: report.precision.falsePositiveRisk,
    read: report.read,
    recall: report.recall.recoverable,
  };
}

function spikeRawTool() {
  const configured = process.env.AAW_SPIKE_TOOL_COMMAND;
  const base = defaultRawLinguisticsTool(
    new URL("../packages/cli/dist/src/linguistics/tool.js", import.meta.url).href,
  );
  const localVenv = "/tmp/aaw-linguistics-venv/bin/python";

  return {
    ...base,
    command: configured ?? (existsSync(localVenv) ? localVenv : base.command),
  };
}

function stableJson(value) {
  return `${JSON.stringify(stable(value), null, 2)}\n`;
}

function stable(value) {
  if (Array.isArray(value)) {
    return value.map(stable);
  }

  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, stable(item)]),
    );
  }

  return value;
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

await main();
