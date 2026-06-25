import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  fromRawLinguisticsDocument,
  type ProseAstV1Node,
  type ProseAstV1Span,
} from "@aaw/prose-ast/v1/index";

import { stableJson } from "./json.js";
import { runRawLinguisticsPool } from "./pool.js";
import type {
  RawLinguisticsDocument,
  RawLinguisticsDocumentJob,
  RawLinguisticsToken,
  RawLinguisticsToolOptions,
} from "./types.js";

export type A1EvaluationOptions = {
  readonly concurrency?: number | undefined;
  readonly goldDir: string;
  readonly outFile: string;
  readonly queueLimit?: number | undefined;
  readonly tool?: RawLinguisticsToolOptions | undefined;
};

export type A1EvaluationReport = {
  readonly schemaVersion: "aaw/a1-evaluation/v0";
  readonly goldDir: string;
  readonly totals: A1Counts;
  readonly tiers: readonly A1TierReport[];
  readonly sentences: readonly A1SentenceReport[];
  readonly tool: Record<string, unknown>;
};

export type A1Counts = {
  readonly confidentWrongTokens: number;
  readonly engineTokens: number;
  readonly extraEngineTokens: number;
  readonly flaggedPhraseNodes: number;
  readonly flaggedTokenMisses: number;
  readonly goldTokens: number;
  readonly matchedTokens: number;
  readonly phraseNodes: number;
};

export type A1TierReport = A1Counts & {
  readonly accuracy: number;
  readonly sentenceCount: number;
  readonly tier: string;
};

export type A1SentenceReport = A1Counts & {
  readonly accuracy: number;
  readonly diagnosticCodes: readonly string[];
  readonly id: string;
  readonly text: string;
  readonly tier: string;
};

type GoldFileSpec = {
  readonly fileName: string;
  readonly tier: string;
};

type GoldSet = GoldFileSpec & {
  readonly sentences: readonly ProseAstV1Node[];
};

type GoldRecord = {
  readonly index: number;
  readonly sentence: ProseAstV1Node;
  readonly tier: string;
};

type EngineToken = {
  readonly node: ProseAstV1Node | undefined;
  readonly ordinal: number;
  readonly token: RawLinguisticsToken;
};

type GoldToken = {
  readonly node: ProseAstV1Node;
  readonly ordinal: number;
};

type GoldTokenOutcome = {
  readonly confidentWrong: boolean;
  readonly flagged: boolean;
  readonly matched: boolean;
};

const defaultQueueLimit = 1_024;

const goldFiles: readonly GoldFileSpec[] = [
  {
    fileName: "a1-hybrid.json",
    tier: "hybrid",
  },
  {
    fileName: "a1-spec-register.json",
    tier: "spec-register",
  },
  {
    fileName: "a1-ungrammatical.json",
    tier: "ungrammatical",
  },
];

export async function evaluateA1Gold(input: A1EvaluationOptions): Promise<A1EvaluationReport> {
  const resolvedGoldDir = resolve(input.goldDir);
  const sets = await Promise.all(
    goldFiles.map((spec) => readGoldSet({ goldDir: resolvedGoldDir, spec })),
  );
  const records = sets.flatMap((set) =>
    set.sentences.map((sentence, index) => ({
      index,
      sentence,
      tier: set.tier,
    })),
  );
  const outputs = await runRawLinguisticsPool({
    concurrency: input.concurrency ?? 1,
    jobs: records.map(jobFor),
    queueLimit: input.queueLimit ?? defaultQueueLimit,
    tool: input.tool ?? defaultTool(),
  });
  const sentences = outputs.map((output) =>
    evaluateOutput({
      document: output.output,
      record: recordAt({
        index: output.index,
        records,
      }),
    }),
  );
  const tiers = sets.map((set) =>
    tierReport({
      reports: sentences.filter((sentence) => sentence.tier === set.tier),
      tier: set.tier,
    }),
  );
  const report = {
    schemaVersion: "aaw/a1-evaluation/v0" as const,
    goldDir: input.goldDir,
    totals: sumCounts(sentences),
    tiers,
    sentences,
    tool: toolInfo(outputs.map((output) => output.output)),
  };
  const outFile = resolve(input.outFile);

  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, stableJson(report));

  return report;
}

function readGoldSet(input: {
  readonly goldDir: string;
  readonly spec: GoldFileSpec;
}): Promise<GoldSet> {
  return readFile(join(input.goldDir, input.spec.fileName), "utf8").then((content) => ({
    ...input.spec,
    sentences: goldSentences(JSON.parse(content)),
  }));
}

function goldSentences(value: unknown): readonly ProseAstV1Node[] {
  if (!isRecord(value) || !Array.isArray(value["sentences"])) {
    throw new Error("A1 gold file must contain a sentences array.");
  }

  return value["sentences"] as readonly ProseAstV1Node[];
}

function jobFor(record: GoldRecord): RawLinguisticsDocumentJob {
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

function evaluateOutput(input: {
  readonly document: RawLinguisticsDocument;
  readonly record: GoldRecord;
}): A1SentenceReport {
  const ast = fromRawLinguisticsDocument({
    document: input.document,
    gold: [input.record.sentence],
  });
  const sentence = firstSentence(input.document);
  const sentenceNode = ast.root.edges[0]?.node ?? ast.root;
  const engineTokenNodes = tokenNodes(sentenceNode);
  const engineTokens = sentence.tokens.map((token, ordinal) => ({
    node: engineTokenNodes[ordinal],
    ordinal,
    token,
  }));
  const goldTokens = tokenNodes(input.record.sentence).map((node, ordinal) => ({
    node,
    ordinal,
  }));
  const goldOutcomes = goldTokens.map((gold) =>
    goldTokenOutcome({
      engineTokens,
      gold,
      goldTokens,
    }),
  );
  const extraEngineOutcomes = engineTokens
    .filter(
      (engine) => !goldTokens.some((gold) => overlaps(engine.token.span, requireSpan(gold.node))),
    )
    .map(extraEngineOutcome);
  const phrases = phraseNodes(sentenceNode);
  const counts = {
    confidentWrongTokens: sumNumbers([
      goldOutcomes.filter((outcome) => outcome.confidentWrong).length,
      extraEngineOutcomes.filter((outcome) => outcome.confidentWrong).length,
    ]),
    engineTokens: engineTokens.length,
    extraEngineTokens: extraEngineOutcomes.length,
    flaggedPhraseNodes: phrases.filter(flaggedNode).length,
    flaggedTokenMisses: sumNumbers([
      goldOutcomes.filter((outcome) => outcome.flagged).length,
      extraEngineOutcomes.filter((outcome) => outcome.flagged).length,
    ]),
    goldTokens: goldTokens.length,
    matchedTokens: goldOutcomes.filter((outcome) => outcome.matched).length,
    phraseNodes: phrases.length,
  };

  return {
    ...counts,
    accuracy: accuracy(counts),
    diagnosticCodes: diagnosticCodes(sentenceNode),
    id: sentenceId(input.record),
    text: input.record.sentence.text,
    tier: input.record.tier,
  };
}

function goldTokenOutcome(input: {
  readonly engineTokens: readonly EngineToken[];
  readonly gold: GoldToken;
  readonly goldTokens: readonly GoldToken[];
}): GoldTokenOutcome {
  const overlappingEngine = input.engineTokens.filter((engine) =>
    overlaps(engine.token.span, requireSpan(input.gold.node)),
  );
  const [engine] = overlappingEngine;
  const aligned =
    overlappingEngine.length === 1 &&
    engine !== undefined &&
    overlappingGoldTokens({
      engine,
      goldTokens: input.goldTokens,
    }).length === 1;

  if (!aligned || engine === undefined) {
    return {
      confidentWrong: false,
      flagged: true,
      matched: false,
    };
  }

  const matched = tokenMatches({
    engine,
    engineTokens: input.engineTokens,
    gold: input.gold.node,
    goldTokens: input.goldTokens,
  });
  const flagged = flaggedNode(engine.node);

  return {
    confidentWrong: !matched && !flagged,
    flagged: !matched && flagged,
    matched,
  };
}

function extraEngineOutcome(engine: EngineToken): GoldTokenOutcome {
  const flagged = flaggedNode(engine.node);

  return {
    confidentWrong: !flagged,
    flagged,
    matched: false,
  };
}

function tokenMatches(input: {
  readonly engine: EngineToken;
  readonly engineTokens: readonly EngineToken[];
  readonly gold: ProseAstV1Node;
  readonly goldTokens: readonly GoldToken[];
}): boolean {
  return (
    input.engine.token.text === input.gold.text &&
    input.engine.token.pos === stringAttr(input.gold, "pos") &&
    input.engine.token.tag === stringAttr(input.gold, "tag") &&
    input.engine.token.lemma === stringAttr(input.gold, "lemma") &&
    normalizedDeprel(input.engine.token.deprel) === stringAttr(input.gold, "deprel") &&
    engineHeadId({
      engine: input.engine,
      engineTokens: input.engineTokens,
      goldTokens: input.goldTokens,
    }) === headAttr(input.gold) &&
    sameRecord(input.engine.token.morph, recordAttr(input.gold, "morph"))
  );
}

function engineHeadId(input: {
  readonly engine: EngineToken;
  readonly engineTokens: readonly EngineToken[];
  readonly goldTokens: readonly GoldToken[];
}): string | null {
  if (input.engine.token.head === null) {
    return null;
  }

  const headOrdinal = input.engine.token.head;
  const head = input.engineTokens.find((engine) => engine.ordinal === headOrdinal);
  const headNode = head?.node;

  return headNode === undefined
    ? `t${String(headOrdinal + 1)}`
    : (input.goldTokens.find((gold) => overlaps(requireSpan(headNode), requireSpan(gold.node)))
        ?.node.id ?? `t${String(headOrdinal + 1)}`);
}

function overlappingGoldTokens(input: {
  readonly engine: EngineToken;
  readonly goldTokens: readonly GoldToken[];
}): readonly GoldToken[] {
  return input.goldTokens.filter((gold) =>
    overlaps(input.engine.token.span, requireSpan(gold.node)),
  );
}

function firstSentence(
  document: RawLinguisticsDocument,
): RawLinguisticsDocument["raw"]["sentences"][number] {
  const [sentence] = document.raw.sentences;

  if (sentence === undefined) {
    throw new Error(
      `No raw sentence emitted for ${document.source.path}: ${JSON.stringify(document.raw.diagnostics)}`,
    );
  }

  return sentence;
}

function recordAt(input: {
  readonly index: number;
  readonly records: readonly GoldRecord[];
}): GoldRecord {
  const record = input.records[input.index];

  if (record === undefined) {
    throw new Error(`No A1 gold record for raw output ${String(input.index)}.`);
  }

  return record;
}

function tierReport(input: {
  readonly reports: readonly A1SentenceReport[];
  readonly tier: string;
}): A1TierReport {
  const counts = sumCounts(input.reports);

  return {
    ...counts,
    accuracy: accuracy(counts),
    sentenceCount: input.reports.length,
    tier: input.tier,
  };
}

function sumCounts(reports: readonly A1Counts[]): A1Counts {
  return reports.reduce(
    (sum, report) => ({
      confidentWrongTokens: sum.confidentWrongTokens + report.confidentWrongTokens,
      engineTokens: sum.engineTokens + report.engineTokens,
      extraEngineTokens: sum.extraEngineTokens + report.extraEngineTokens,
      flaggedPhraseNodes: sum.flaggedPhraseNodes + report.flaggedPhraseNodes,
      flaggedTokenMisses: sum.flaggedTokenMisses + report.flaggedTokenMisses,
      goldTokens: sum.goldTokens + report.goldTokens,
      matchedTokens: sum.matchedTokens + report.matchedTokens,
      phraseNodes: sum.phraseNodes + report.phraseNodes,
    }),
    {
      confidentWrongTokens: 0,
      engineTokens: 0,
      extraEngineTokens: 0,
      flaggedPhraseNodes: 0,
      flaggedTokenMisses: 0,
      goldTokens: 0,
      matchedTokens: 0,
      phraseNodes: 0,
    },
  );
}

function accuracy(counts: A1Counts): number {
  return counts.goldTokens === 0 ? 1 : counts.matchedTokens / counts.goldTokens;
}

function tokenNodes(node: ProseAstV1Node): readonly ProseAstV1Node[] {
  return [
    ...(node.kind === "Token" ? [node] : []),
    ...edgesFor(node).flatMap((edge) => tokenNodes(edge.node)),
  ];
}

function phraseNodes(node: ProseAstV1Node): readonly ProseAstV1Node[] {
  return [
    ...(node.kind === "Phrase" ? [node] : []),
    ...edgesFor(node).flatMap((edge) => phraseNodes(edge.node)),
  ];
}

function diagnosticCodes(node: ProseAstV1Node): readonly string[] {
  return Array.from(
    new Set([
      ...diagnosticsFor(node).map((diagnostic) => diagnostic.code),
      ...edgesFor(node).flatMap((edge) => diagnosticCodes(edge.node)),
    ]),
  ).sort((left, right) => left.localeCompare(right));
}

function edgesFor(node: ProseAstV1Node): readonly ProseAstV1Node["edges"][number][] {
  return node.edges ?? [];
}

function diagnosticsFor(node: ProseAstV1Node): ProseAstV1Node["diagnostics"] {
  return node.diagnostics ?? [];
}

function sentenceId(record: GoldRecord): string {
  return (
    stringAttr(record.sentence, "sent_id") ??
    record.sentence.id ??
    `${record.tier}-${String(record.index)}`
  );
}

function sanitizeId(value: string): string {
  return value.replace(/[^A-Za-z0-9._-]+/gu, "_");
}

function flaggedNode(node: ProseAstV1Node | undefined): boolean {
  return node === undefined || (node.confidence < 1 && node.diagnostics.length > 0);
}

function requireSpan(node: ProseAstV1Node): ProseAstV1Span {
  return node.span ?? { start: 0, end: 0 };
}

function overlaps(left: ProseAstV1Span, right: ProseAstV1Span): boolean {
  return left.start < right.end && right.start < left.end;
}

function normalizedDeprel(value: string): string {
  return value === "ROOT" ? "root" : value;
}

function stringAttr(node: ProseAstV1Node, key: string): string | null {
  const value = node.attrs[key];

  return typeof value === "string" ? value : null;
}

function headAttr(node: ProseAstV1Node): string | null {
  const value = node.attrs["head"];

  return typeof value === "string" || value === null ? value : null;
}

function recordAttr(node: ProseAstV1Node, key: string): Readonly<Record<string, string>> {
  const value = node.attrs[key];

  return isStringRecord(value) ? value : {};
}

function isStringRecord(value: unknown): value is Readonly<Record<string, string>> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((item) => typeof item === "string")
  );
}

function sameRecord(
  left: Readonly<Record<string, string>>,
  right: Readonly<Record<string, string>>,
): boolean {
  const keys = Array.from(new Set([...Object.keys(left), ...Object.keys(right)])).sort((a, b) =>
    a.localeCompare(b),
  );

  return keys.every((key) => left[key] === right[key]);
}

function sumNumbers(values: readonly number[]): number {
  return values.reduce((sum, value) => sum + value, 0);
}

function toolInfo(documents: readonly RawLinguisticsDocument[]): Record<string, unknown> {
  return documents[0]?.raw.tool ?? {};
}

function defaultTool(): RawLinguisticsToolOptions {
  return {
    args: [fileURLToPath(new URL("../../tools/linguistics/worker.py", import.meta.url))],
    command: "python3",
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
