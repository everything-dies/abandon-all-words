#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { runRawLinguisticsPool } from "../packages/cli/dist/src/linguistics/pool.js";
import { defaultRawLinguisticsTool } from "../packages/cli/dist/src/linguistics/tool.js";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const goldDir = join(repoRoot, "prose-ast/04-any-english/gold");
const outFile = join(repoRoot, "prose-ast/04-any-english/results/imperative-model-bakeoff.json");
const stanzaModelDir = process.env.AAW_STANZA_MODEL_DIR ?? "/tmp/aaw-stanza-resources";
const trankitCacheDir = process.env.AAW_TRANKIT_CACHE_DIR ?? "/tmp/aaw-trankit-cache";
const concurrency = Number.parseInt(
  process.env.AAW_BAKEOFF_CONCURRENCY ?? String(Math.min(2, availableParallelism())),
  10,
);
const queueLimit = Number.parseInt(process.env.AAW_BAKEOFF_QUEUE_LIMIT ?? "4096", 10);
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
    role: "cheap-alternative",
  }),
  stanzaCandidate({
    label: "stanza-combined",
    package: "combined",
    role: "cheap-alternative",
  }),
  trankitCandidate(),
];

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
  const reports = [];

  for (const candidate of candidates) {
    reports.push(
      await evaluateCandidate({
        candidate,
        hybridRecords: hybrid.records,
        imperativeRecords: imperative.records,
        jobs,
      }),
    );
  }

  const report = {
    schemaVersion: "aaw/imperative-model-bakeoff/v0",
    source: {
      goldDir: relative(repoRoot, goldDir),
      imperativeGold: "a1-imperative.json",
      hybridGold: "a1-hybrid.json",
    },
    discipline: {
      engineChanged: false,
      engineReceivesGold: false,
      evaluatorOnlyGoldConsumer: true,
      noEngineSwap: true,
    },
    run: {
      concurrency,
      queueLimit,
      sentences: records.length,
    },
    candidates: reports,
    comparison: comparison(reports),
    read: bakeoffRead(reports),
  };

  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, stableJson(report));
  process.stdout.write(`${stableJson(summary(report))}\n`);
}

function stanzaCandidate(input) {
  return {
    backend: "stanza",
    label: input.label,
    package: input.package,
    role: input.role,
    processors: "tokenize,mwt,pos,lemma,depparse",
    toolArgs: [
      "--backend",
      "stanza",
      "--stanza-model-dir",
      stanzaModelDir,
      "--stanza-package",
      input.package,
      "--stanza-processors",
      "tokenize,mwt,pos,lemma,depparse",
    ],
  };
}

function trankitCandidate() {
  return {
    backend: "trankit",
    label: "trankit-english",
    package: "english",
    role: "primary-candidate",
    setup: {
      cacheDir: trankitCacheDir,
      modelUrl: "http://nlp.uoregon.edu/download/trankit/v1.0.0/xlm-roberta-base/english.zip",
      pin: {
        tokenizers: "0.19.1",
        torch: "2.0.1 required by trankit, but incompatible with the active Stanza venv",
        trankit: "1.1.2",
        transformers: "4.44.2",
      },
      status: "blocked",
      statusReason:
        "Trankit 1.1.2 installs, but its English model zip host timed out from this environment; installing its torch<=2.0.1 pin in the shared venv also breaks Stanza under NumPy 2, so it was not run inside the active engine venv.",
    },
    unavailable: true,
  };
}

async function evaluateCandidate(input) {
  if (input.candidate.unavailable === true) {
    return unavailableCandidateReport(input.candidate);
  }

  try {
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

    return {
      backend: input.candidate.backend,
      determinism: {
        byteIdenticalTwice: first.hash === second.hash,
        firstHash: first.hash,
        secondHash: second.hash,
      },
      imperative: imperativeReport({
        outputs: outputs.slice(0, input.imperativeRecords.length),
        records: input.imperativeRecords,
      }),
      label: input.candidate.label,
      package: input.candidate.package,
      regressionGuard: hybridReport({
        outputs: outputs.slice(input.imperativeRecords.length),
        records: input.hybridRecords,
      }),
      role: input.candidate.role,
      status: "measured",
      tool: outputs[0]?.raw.tool ?? {},
    };
  } catch (error) {
    return {
      backend: input.candidate.backend,
      error: error instanceof Error ? error.message : String(error),
      label: input.candidate.label,
      package: input.candidate.package,
      role: input.candidate.role,
      status: "failed",
    };
  }
}

function unavailableCandidateReport(candidate) {
  return {
    backend: candidate.backend,
    label: candidate.label,
    package: candidate.package,
    role: candidate.role,
    setup: candidate.setup,
    status: "setup-blocked",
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
    command:
      process.env.AAW_BAKEOFF_TOOL_COMMAND ?? (existsSync(localVenv) ? localVenv : base.command),
  };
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

function imperativeReport(input) {
  const observations = input.records.map((record, index) =>
    leadingObservation({
      output: input.outputs[index],
      record,
    }),
  );
  const goldLeadingVerbs = observations.filter((observation) => observation.gold.pos === "VERB");
  const mistagged = goldLeadingVerbs.filter((observation) => observation.engine.pos !== "VERB");
  const unaligned = goldLeadingVerbs.filter((observation) => !observation.aligned);
  const rootRetained = goldLeadingVerbs.filter((observation) => observation.signals.root);
  const mistaggedRootRetained = mistagged.filter((observation) => observation.signals.root);
  const mistaggedNonRoot = mistagged.filter((observation) => !observation.signals.root);

  return {
    alignedGoldLeadingVerbCount: goldLeadingVerbs.filter((observation) => observation.aligned)
      .length,
    cascade: {
      goldLeadingVerbRootRetained: countAndRate(rootRetained.length, goldLeadingVerbs.length),
      misTaggedLeadingVerbRootRetained: countAndRate(
        mistaggedRootRetained.length,
        mistagged.length,
      ),
      misTaggedLeadingVerbCascadedNonRoot: countAndRate(mistaggedNonRoot.length, mistagged.length),
    },
    distributions: {
      engineDeprelOnMistagged: topCounts(mistagged.map((observation) => observation.engine.deprel)),
      enginePosOnMistagged: topCounts(mistagged.map((observation) => observation.engine.pos)),
      leadingTextOnMistagged: topCounts(mistagged.map((observation) => observation.gold.text)),
    },
    goldLeadingVerbCount: goldLeadingVerbs.length,
    leadingVerbMisTag: countAndRate(mistagged.length, goldLeadingVerbs.length),
    sentenceCount: observations.length,
    unalignedGoldLeadingVerbCount: unaligned.length,
    observations: mistagged.map(compactObservation),
  };
}

function hybridReport(input) {
  const outcomes = input.records.flatMap((record, index) =>
    tokenOutcomes({
      output: input.outputs[index],
      record,
    }),
  );
  const measurable = outcomes.filter((outcome) => !redactedPlaceholderToken(outcome.gold));
  const aligned = measurable.filter((outcome) => outcome.engine !== undefined);
  const uposCorrect = measurable.filter(
    (outcome) =>
      outcome.engine !== undefined && outcome.engine.pos === stringAttr(outcome.gold, "pos"),
  ).length;
  const deprelStrictCorrect = measurable.filter(
    (outcome) =>
      outcome.engine !== undefined &&
      normalizedDeprel(outcome.engine.deprel) === stringAttr(outcome.gold, "deprel"),
  ).length;
  const deprelBaseCorrect = measurable.filter(
    (outcome) =>
      outcome.engine !== undefined &&
      baseDeprel(normalizedDeprel(outcome.engine.deprel)) ===
        baseDeprel(stringAttr(outcome.gold, "deprel") ?? "missing"),
  ).length;

  return {
    alignedTokens: aligned.length,
    deprelBase: countAndRate(deprelBaseCorrect, measurable.length),
    deprelStrict: countAndRate(deprelStrictCorrect, measurable.length),
    goldTokens: measurable.length,
    ignoredGoldTokens: outcomes.length - measurable.length,
    sentenceCount: input.records.length,
    unalignedTokens: measurable.length - aligned.length,
    upos: countAndRate(uposCorrect, measurable.length),
  };
}

function leadingObservation(input) {
  const [gold] = tokenNodes(input.record.sentence);
  const sentence = firstRawSentence(input.output);
  const engine =
    gold === undefined ? undefined : firstOverlappingToken(sentence.tokens, requireSpan(gold));

  return {
    aligned: gold !== undefined && engine !== undefined,
    engine: engineTokenReport(engine),
    gold: goldTokenReport(gold),
    id: sentenceId(input.record),
    signals: {
      root: engine === undefined ? false : baseDeprel(normalizedDeprel(engine.deprel)) === "root",
    },
    text: input.record.sentence.text,
  };
}

function tokenOutcomes(input) {
  const sentence = firstRawSentence(input.output);
  const goldTokens = tokenNodes(input.record.sentence);

  return goldTokens.map((gold) => ({
    engine: alignedEngineToken({
      gold,
      goldTokens,
      tokens: sentence.tokens,
    }),
    gold,
  }));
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

function firstOverlappingToken(tokens, span) {
  return tokens.find((token) => overlaps(token.span, span));
}

function firstRawSentence(output) {
  const [sentence] = output.raw.sentences;

  if (sentence === undefined) {
    throw new Error(`No raw sentence emitted for ${output.source.path}`);
  }

  return sentence;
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

function comparison(reports) {
  const measured = reports.filter((report) => report.status === "measured");
  const baseline = measured.find((report) => report.label === "stanza-ewt");

  return {
    baseline: baseline?.label ?? null,
    measuredCandidates: measured.length,
    unavailableCandidates: reports.filter((report) => report.status !== "measured").length,
    rows: measured.map((report) => ({
      deprelBaseAccuracy: report.regressionGuard.deprelBase.rate,
      deprelStrictAccuracy: report.regressionGuard.deprelStrict.rate,
      imperativeCascadeNonRootRate:
        report.imperative.cascade.misTaggedLeadingVerbCascadedNonRoot.rate,
      imperativeLeadingMisTagRate: report.imperative.leadingVerbMisTag.rate,
      label: report.label,
      uposAccuracy: report.regressionGuard.upos.rate,
      vsBaseline:
        baseline === undefined
          ? null
          : {
              deprelBaseDelta:
                report.regressionGuard.deprelBase.rate - baseline.regressionGuard.deprelBase.rate,
              leadingMisTagDelta:
                report.imperative.leadingVerbMisTag.rate -
                baseline.imperative.leadingVerbMisTag.rate,
              uposDelta: report.regressionGuard.upos.rate - baseline.regressionGuard.upos.rate,
            },
    })),
  };
}

function bakeoffRead(reports) {
  const measured = reports.filter((report) => report.status === "measured");
  const baseline = measured.find((report) => report.label === "stanza-ewt");
  const candidates = measured.filter((report) => report.label !== "stanza-ewt");
  const viable = candidates.filter(
    (report) =>
      baseline !== undefined &&
      report.imperative.leadingVerbMisTag.rate < baseline.imperative.leadingVerbMisTag.rate &&
      report.regressionGuard.upos.rate >= baseline.regressionGuard.upos.rate &&
      report.regressionGuard.deprelBase.rate >= baseline.regressionGuard.deprelBase.rate,
  );
  const best = [...measured].sort(
    (left, right) =>
      left.imperative.leadingVerbMisTag.rate - right.imperative.leadingVerbMisTag.rate ||
      right.regressionGuard.deprelBase.rate - left.regressionGuard.deprelBase.rate,
  )[0];

  return {
    bestMeasuredCandidate: best?.label ?? null,
    deterministicOffTheShelfSolvesIt: viable.length > 0,
    recommendation:
      viable.length > 0
        ? "A measured deterministic candidate improves imperatives without regressing the hybrid guard; review before any engine swap."
        : "No measured deterministic off-the-shelf candidate clearly solves the imperative weakness without tradeoffs; fine-tune phase 2 remains the likely path.",
    trankitStatus:
      reports.find((report) => report.label === "trankit-english")?.status ?? "missing",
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
    comparison: report.comparison.rows,
    read: report.read,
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
