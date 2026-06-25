import { ascend, groupBy, sortWith, uniq } from "ramda";

import type { OperationMatch } from "@aaw/aaw/operations/types";
import { scan as scanOperations } from "@aaw/aaw/operations/vocabulary";
import { scan as scanTerms } from "@aaw/aaw/terms/index";
import type { TermMatch } from "@aaw/aaw/terms/types";
import { isRecord } from "@aaw/core/schema/data";
import { rangeAnchor } from "@aaw/markdown/tree/positions";
import type { SemanticNode, SourcePoint } from "@aaw/markdown/tree/types";

import type {
  ClassifiedNode,
  ClassifiedSpan,
  ClassifiedTermCandidate,
  ClassificationArtifact,
  ClassificationDiagnostic,
  ClassificationProvenance,
  ContentHash,
  ClassifyInput,
  SpanProvenance,
} from "./types.js";

import { createHash } from "node:crypto";

type SpanGroup = {
  readonly input: ClassifiedInput;
  readonly matches: readonly TermMatch[];
};

type OperationSpanGroup = {
  readonly input: ClassifiedInput;
  readonly matches: readonly OperationMatch[];
};

type ClassifiedInput = {
  readonly node: ClassifiedNode;
  readonly textMap?: readonly SourcePoint[];
};

type TextRange = {
  readonly start: number;
  readonly end: number;
};

type SpanKeyInput = TextRange & {
  readonly text: string;
};

export function from(input: ClassifyInput): ClassificationArtifact {
  const inputHashes = {
    tree: digest(input.tree),
    terms: digest(input.terms),
  };
  const sources = classifiableNodes(input.tree.root).map(classifiedInput);
  const nodes = sources.map((source) => source.node);
  const spans = sources.flatMap((source) =>
    spansFor({
      inputHashes,
      source,
      terms: input.terms,
    }),
  );
  const draft = {
    schemaVersion: "classification/v0" as const,
    source: {
      path: input.tree.source.path,
      lineCount: input.tree.source.lineCount,
    },
    inputs: {
      tree: {
        schemaVersion: input.tree.schemaVersion,
        hash: inputHashes.tree,
      },
      terms: {
        schemaVersion: input.terms.schemaVersion,
        hash: inputHashes.terms,
      },
    },
    provenance: provenanceForArtifact(inputHashes),
    nodes,
    spans,
    diagnostics: diagnostics(spans),
  };

  return {
    ...draft,
    hash: digest(draft),
  };
}

function spansFor(input: {
  readonly inputHashes: SpanProvenance["inputHashes"];
  readonly source: ClassifiedInput;
  readonly terms: ClassifyInput["terms"];
}): readonly ClassifiedSpan[] {
  return sortWith(
    [ascend((span) => span.start), ascend((span) => span.kind)],
    [
      ...termSpansFor({
        inputHashes: input.inputHashes,
        source: input.source,
        terms: input.terms,
      }),
      ...operationSpansFor({
        inputHashes: input.inputHashes,
        source: input.source,
      }),
    ],
  );
}

function termSpansFor(input: {
  readonly inputHashes: SpanProvenance["inputHashes"];
  readonly source: ClassifiedInput;
  readonly terms: ClassifyInput["terms"];
}): readonly ClassifiedSpan[] {
  const { text } = input.source.node.source;
  const literals = quotedLiterals(text);

  return Object.values(
    groupBy(
      (match) => spanKey(match),
      scanTerms({
        index: input.terms,
        text,
      }).filter((match) =>
        meaningful({
          literals,
          match,
          source: input.source,
          text,
        }),
      ),
    ),
  )
    .filter(present)
    .map((matches) =>
      termSpan({
        matches,
        input: input.source,
        inputHashes: input.inputHashes,
      }),
    );
}

function operationSpansFor(input: {
  readonly inputHashes: SpanProvenance["inputHashes"];
  readonly source: ClassifiedInput;
}): readonly ClassifiedSpan[] {
  return Object.values(
    groupBy(
      (match) => spanKey(match),
      scanOperations({
        text: input.source.node.source.text,
      }),
    ),
  )
    .filter(present)
    .map((matches) =>
      operationSpan({
        matches,
        input: input.source,
        inputHashes: input.inputHashes,
      }),
    );
}

function termSpan(
  input: SpanGroup & { readonly inputHashes: SpanProvenance["inputHashes"] },
): ClassifiedSpan {
  const [first] = input.matches;

  if (first === undefined) {
    throw new Error("Expected at least one term match for a classified span.");
  }

  const id = [
    input.input.node.id,
    "term",
    String(first.start),
    String(first.end),
    "classification",
  ].join(":");
  const candidates = candidatesFor(input.matches);
  const contentHash = digest(first.text);
  const provenance = provenanceForTermSpan(input.inputHashes);
  const draft = {
    id,
    kind: "term" as const,
    sourceHash: input.input.node.hash,
    contentHash,
    nodeId: input.input.node.id,
    text: first.text,
    source: {
      text: first.text,
      anchor: rangeAnchor({
        anchor: input.input.node.source.anchor,
        end: first.end,
        points: input.input.textMap,
        start: first.start,
        text: input.input.node.source.text,
      }),
    },
    start: first.start,
    end: first.end,
    candidates,
    provenance,
  };

  return {
    ...draft,
    hash: digest(draft),
  };
}

function operationSpan(
  input: OperationSpanGroup & { readonly inputHashes: SpanProvenance["inputHashes"] },
): ClassifiedSpan {
  const [first] = input.matches;

  if (first === undefined) {
    throw new Error("Expected at least one operation match for a classified span.");
  }

  const id = [
    input.input.node.id,
    "operation",
    String(first.start),
    String(first.end),
    "classification",
  ].join(":");
  const candidates = operationCandidatesFor(input.matches);
  const contentHash = digest(first.text);
  const provenance = provenanceForOperationSpan(input.inputHashes);
  const draft = {
    id,
    kind: "operation" as const,
    sourceHash: input.input.node.hash,
    contentHash,
    nodeId: input.input.node.id,
    text: first.text,
    source: {
      text: first.text,
      anchor: rangeAnchor({
        anchor: input.input.node.source.anchor,
        end: first.end,
        points: input.input.textMap,
        start: first.start,
        text: input.input.node.source.text,
      }),
    },
    start: first.start,
    end: first.end,
    candidates,
    provenance,
  };

  return {
    ...draft,
    hash: digest(draft),
  };
}

function candidatesFor(matches: readonly TermMatch[]): readonly ClassifiedTermCandidate[] {
  return sortWith(
    [ascend((candidate) => candidate.term), ascend((candidate) => candidate.alias)],
    matches.map((match) => ({
      termId: match.termId,
      term: match.term,
      alias: match.alias,
      aliasSource: match.source,
      confidence: 1 as const,
    })),
  );
}

function operationCandidatesFor(matches: readonly OperationMatch[]) {
  return sortWith(
    [ascend((candidate) => candidate.operationId), ascend((candidate) => candidate.form)],
    matches.map((match) => ({
      operationId: match.operationId,
      category: match.category,
      form: match.form,
      partialGroup: match.partialGroup,
      confidence: 1 as const,
    })),
  );
}

function provenanceForArtifact(
  inputHashes: ClassificationProvenance["inputHashes"],
): ClassificationProvenance {
  return {
    origin: "deterministic",
    stage: "classification",
    source: "classification.from",
    inputHashes,
  };
}

function provenanceForTermSpan(
  inputHashes: SpanProvenance["inputHashes"],
): readonly SpanProvenance[] {
  return [
    {
      origin: "deterministic",
      stage: "term-scan",
      source: "terms.scan",
      inputHashes,
    },
  ];
}

function provenanceForOperationSpan(
  inputHashes: SpanProvenance["inputHashes"],
): readonly SpanProvenance[] {
  return [
    {
      origin: "deterministic",
      stage: "operation-scan",
      source: "operations.scan",
      inputHashes,
    },
  ];
}

function diagnostics(spans: readonly ClassifiedSpan[]): readonly ClassificationDiagnostic[] {
  return spans
    .filter((span) => span.kind === "term")
    .filter((span) => uniq(span.candidates.map((candidate) => candidate.termId)).length > 1)
    .map((span) => ({
      id: `${span.id}:ambiguous`,
      severity: "warning" as const,
      code: "classification.term.ambiguous",
      message: `The phrase "${span.text}" matches multiple glossary terms.`,
      spanId: span.id,
      nodeId: span.nodeId,
      anchor: span.source.anchor,
    }));
}

function classifiedInput(node: ClassifiableNode): ClassifiedInput {
  const draft = {
    id: node.id,
    nodeKind: node.kind,
    source: {
      text: node.text,
      anchor: node.anchor,
    },
    headingPath: node.headingPath,
    ...(node.role === undefined ? {} : { role: node.role }),
    ...(node.meta === undefined ? {} : { meta: node.meta }),
  };

  return {
    node: {
      ...draft,
      hash: digest(draft),
    },
    ...(node.textMap === undefined ? {} : { textMap: node.textMap }),
  };
}

function classifiableNodes(node: SemanticNode): readonly ClassifiableNode[] {
  return [...(classifiable(node) ? [node] : []), ...node.children.flatMap(classifiableNodes)];
}

type ClassifiableNode = SemanticNode & {
  readonly kind: ClassifiedNode["nodeKind"];
};

function classifiable(node: SemanticNode): node is ClassifiableNode {
  return topLevelSection(node) || node.kind === "statement" || node.kind === "tableCell";
}

function topLevelSection(node: SemanticNode): boolean {
  return node.kind === "section" && node.meta?.["depth"] === 1;
}

function spanKey(match: SpanKeyInput): string {
  return [String(match.start), String(match.end), match.text].join(":");
}

function meaningful(input: {
  readonly literals: readonly TextRange[];
  readonly match: TermMatch;
  readonly source: ClassifiedInput;
  readonly text: string;
}): boolean {
  return !input.literals.some(
    (literal) =>
      contains({ container: literal, range: input.match }) &&
      !meaningfulQuotedTerm({
        literal: trimmed({ range: literal, text: input.text }),
        match: input.match,
        source: input.source,
      }),
  );
}

function meaningfulQuotedTerm(input: {
  readonly literal: TextRange;
  readonly match: TermMatch;
  readonly source: ClassifiedInput;
}): boolean {
  return (
    sameRange(input.literal, input.match) &&
    startsWithUppercase(input.match.text) &&
    !literalValueCell(input.source.node)
  );
}

function startsWithUppercase(text: string): boolean {
  const letter = /\p{L}/u.exec(text)?.[0];

  return letter === undefined ? false : letter === letter.toUpperCase();
}

function literalValueCell(node: ClassifiedNode): boolean {
  return node.nodeKind === "tableCell" && node.meta?.["column"] === "Value";
}

function quotedLiterals(text: string): readonly TextRange[] {
  return quotePairs(Array.from(text.matchAll(/"/gu)).map((match) => match.index ?? 0));
}

function quotePairs(indices: readonly number[]): readonly TextRange[] {
  const [start, end, ...rest] = indices;

  return start === undefined || end === undefined
    ? []
    : [{ start: start + 1, end }, ...quotePairs(rest)];
}

function trimmed(input: { readonly range: TextRange; readonly text: string }): TextRange {
  const value = input.text.slice(input.range.start, input.range.end);
  const leading = /^\s*/u.exec(value)?.[0].length ?? 0;
  const trailing = /\s*$/u.exec(value)?.[0].length ?? 0;

  return {
    start: input.range.start + leading,
    end: input.range.end - trailing,
  };
}

function contains(input: { readonly container: TextRange; readonly range: TextRange }): boolean {
  return input.range.start >= input.container.start && input.range.end <= input.container.end;
}

function sameRange(left: TextRange, right: TextRange): boolean {
  return left.start === right.start && left.end === right.end;
}

function digest(value: unknown): ContentHash {
  return `sha256:${createHash("sha256").update(stable(value)).digest("hex")}`;
}

function stable(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "undefined";
  }

  if (Array.isArray(value)) {
    return `[${value.map(stable).join(",")}]`;
  }

  if (!isRecord(value)) {
    return JSON.stringify(value);
  }

  return `{${Object.entries(value)
    .filter(([, item]) => item !== undefined)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, item]) => `${JSON.stringify(key)}:${stable(item)}`)
    .join(",")}}`;
}

function present<TValue>(value: TValue | undefined): value is TValue {
  return value !== undefined;
}
