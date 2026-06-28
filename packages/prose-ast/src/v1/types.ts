import type { DataRecord, DataValue } from "@aaw/core/schema/types";

import { linguisticNodeKinds } from "./kinds.js";

export const schemaVersion = "prose-ast/v1" as const;

export const nodeKinds = ["Document", "Sentence", ...linguisticNodeKinds] as const;
export const edgeRels = ["sentence", "child"] as const;
export const provenances = ["grammar", "lemmatizer", "llm", "deep-grammar", "aaw"] as const;
export const diagnosticSeverities = ["info", "warn", "error"] as const;

export type ProseAstV1SchemaVersion = typeof schemaVersion;
export type ProseAstV1NodeKind = (typeof nodeKinds)[number];
export type ProseAstV1EdgeRel = (typeof edgeRels)[number];
export type ProseAstV1Provenance = (typeof provenances)[number];
export type ProseAstV1DiagnosticSeverity = (typeof diagnosticSeverities)[number];

export type ProseAstV1Span = {
  readonly start: number;
  readonly end: number;
};

export type ProseAstV1Attrs = Record<string, DataValue>;

export type ProseAstV1Diagnostic = {
  readonly severity: ProseAstV1DiagnosticSeverity;
  readonly code: string;
  readonly message: string;
  readonly span?: ProseAstV1Span | undefined;
};

export type ProseAstV1Edge = {
  readonly rel: ProseAstV1EdgeRel;
  readonly node: ProseAstV1Node;
};

export type ProseAstV1Node = {
  readonly id?: string | undefined;
  readonly kind: ProseAstV1NodeKind;
  readonly text: string;
  readonly span: ProseAstV1Span | null;
  readonly sourceRanges?: readonly ProseAstV1Span[] | undefined;
  readonly attrs: ProseAstV1Attrs;
  readonly edges: readonly ProseAstV1Edge[];
  readonly diagnostics: readonly ProseAstV1Diagnostic[];
  readonly confidence: number;
  readonly provenance: ProseAstV1Provenance;
};

export type ProseAstV1Document = {
  readonly schemaVersion: ProseAstV1SchemaVersion;
  readonly source: {
    readonly path: string;
    readonly lineCount: number;
  };
  readonly root: ProseAstV1Node;
};

export type ProseAstV1StatementMeta = DataRecord & {
  readonly headingPath: DataValue;
  readonly index: number;
  readonly markdownKind: string;
};
