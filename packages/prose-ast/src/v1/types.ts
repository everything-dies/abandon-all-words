import type { DataRecord, DataValue } from "@aaw/core/schema/types";

export const schemaVersion = "prose-ast/v1" as const;

export const nodeKinds = ["Document", "Sentence"] as const;
export const edgeRels = ["sentence"] as const;
export const provenances = ["grammar", "lemmatizer", "llm", "deep-grammar", "aaw"] as const;
export const diagnosticSeverities = ["info", "warn", "error"] as const;

export type ProseAstV1SchemaVersion = typeof schemaVersion;
export type ProseAstV1NodeKind = (typeof nodeKinds)[number];
export type ProseAstV1EdgeRel = (typeof edgeRels)[number];
export type ProseAstV1Provenance = (typeof provenances)[number];
export type ProseAstV1DiagnosticSeverity = (typeof diagnosticSeverities)[number];

export type ProseAstV1Span = {
  start: number;
  end: number;
};

export type ProseAstV1Attrs = Record<string, DataValue>;

export type ProseAstV1Diagnostic = {
  severity: ProseAstV1DiagnosticSeverity;
  code: string;
  message: string;
  span?: ProseAstV1Span | undefined;
};

export type ProseAstV1Edge = {
  rel: ProseAstV1EdgeRel;
  node: ProseAstV1Node;
};

export type ProseAstV1Node = {
  kind: ProseAstV1NodeKind;
  text: string;
  span: ProseAstV1Span | null;
  sourceRanges?: ProseAstV1Span[] | undefined;
  attrs: ProseAstV1Attrs;
  edges: ProseAstV1Edge[];
  diagnostics: ProseAstV1Diagnostic[];
  confidence: number;
  provenance: ProseAstV1Provenance;
};

export type ProseAstV1Document = {
  schemaVersion: ProseAstV1SchemaVersion;
  source: {
    path: string;
    lineCount: number;
  };
  root: ProseAstV1Node;
};

export type ProseAstV1StatementMeta = DataRecord & {
  headingPath: DataValue;
  index: number;
  markdownKind: string;
};
