import type { SourceAnchor, SourceDocument } from "@aaw/core/source/types";
import { sectionize } from "@aaw/markdown/tree/sectionize";
import type { SemanticNode, SourcePoint } from "@aaw/markdown/tree/types";

import {
  schemaVersion,
  type ProseAstV1Document,
  type ProseAstV1Edge,
  type ProseAstV1Node,
  type ProseAstV1Span,
  type ProseAstV1StatementMeta,
} from "./types.js";

const fullConfidence = 1;

export function fromMarkdownDocument(document: SourceDocument): ProseAstV1Document {
  const semanticTree = sectionize({ document });
  const statements = statementNodes(semanticTree.root);
  const sentenceEdges = statements.map((statement, index) =>
    edge("sentence", sentenceNode({ document, index, statement })),
  );

  return {
    schemaVersion,
    source: {
      path: document.path,
      lineCount: semanticTree.source.lineCount,
    },
    root: {
      kind: "Document",
      text: statements.map((statement) => statement.text).join("\n"),
      span: {
        start: 0,
        end: document.content.length,
      },
      attrs: {},
      edges: sentenceEdges,
      diagnostics: [],
      confidence: fullConfidence,
      provenance: "grammar",
    },
  };
}

function sentenceNode(input: {
  readonly document: SourceDocument;
  readonly index: number;
  readonly statement: SemanticNode;
}): ProseAstV1Node {
  const span = spanFromAnchor(input.statement.anchor);
  const sourceRanges = sourceRangesFor({
    source: input.document.content,
    sourceSpan: span,
    statement: input.statement,
  });

  return {
    kind: "Sentence",
    text: input.statement.text,
    span,
    ...(sourceRanges === undefined ? {} : { sourceRanges }),
    attrs: statementAttrs({
      index: input.index,
      statement: input.statement,
    }),
    edges: [],
    diagnostics: [],
    confidence: fullConfidence,
    provenance: "grammar",
  };
}

function statementAttrs(input: {
  readonly index: number;
  readonly statement: SemanticNode;
}): ProseAstV1StatementMeta {
  return {
    headingPath: input.statement.headingPath,
    index: input.index,
    markdownKind: input.statement.kind,
    ...(input.statement.role === undefined ? {} : { role: input.statement.role }),
    ...(input.statement.meta ?? {}),
  };
}

function sourceRangesFor(input: {
  readonly source: string;
  readonly sourceSpan: ProseAstV1Span | null;
  readonly statement: SemanticNode;
}): readonly ProseAstV1Span[] | undefined {
  const { textMap } = input.statement;

  if (input.sourceSpan === null || textMap === undefined) {
    return undefined;
  }

  const offsets = sourceOffsets(textMap);

  if (offsets.length !== input.statement.text.length) {
    return undefined;
  }

  if (input.source.slice(input.sourceSpan.start, input.sourceSpan.end) === input.statement.text) {
    return undefined;
  }

  return offsets.map((offset) => ({
    start: offset,
    end: offset + 1,
  }));
}

function sourceOffsets(points: readonly SourcePoint[]): readonly number[] {
  return points.flatMap((point) => (point.offset === undefined ? [] : [point.offset]));
}

function spanFromAnchor(anchor: SourceAnchor): ProseAstV1Span | null {
  const start = anchor.start.offset;
  const end = anchor.end.offset;

  return start === undefined || end === undefined ? null : { start, end };
}

function statementNodes(node: SemanticNode): readonly SemanticNode[] {
  return [
    ...(isStatementNode(node) ? [node] : []),
    ...node.children.flatMap((child) => statementNodes(child)),
  ];
}

function isStatementNode(node: SemanticNode): boolean {
  return node.kind === "statement" || (node.kind === "tableCell" && node.meta?.["header"] !== true);
}

function edge(rel: "sentence", node: ProseAstV1Node): ProseAstV1Edge {
  return { rel, node };
}
