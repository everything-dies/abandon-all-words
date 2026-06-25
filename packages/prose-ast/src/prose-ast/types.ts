import type { DataValue } from "@aaw/core/schema/types";
import type { SourceDocument } from "@aaw/core/source/types";
import type { SourcePoint } from "@aaw/markdown/tree/types";

export const schemaVersion = "prose-ast/v0" as const;

export const nodeKinds = [
  "Statement",
  "ImperativeClause",
  "DeclarativeClause",
  "ExistentialClause",
  "ConditionalClause",
  "TemporalClause",
  "GerundClause",
  "NounPhrase",
  "PrepositionalPhrase",
  "Verb",
  "Noun",
  "Determiner",
  "Cardinal",
  "Preposition",
  "QuotedValue",
  "NamingModifier",
  "Modality",
  "Guard",
  "Predicate",
] as const;

export const edgeRels = [
  "clause",
  "antecedent",
  "consequent",
  "subject",
  "predicate",
  "object",
  "value",
  "focus",
  "target",
  "complement",
  "determiner",
  "cardinal",
  "head",
  "naming",
  "modifier",
  "guard",
  "modality",
  "outcome",
  "verb",
] as const;

export const provenances = ["grammar", "lemmatizer", "llm"] as const;
export const diagnosticSeverities = ["info", "warn", "error"] as const;

export type ProseAstSchemaVersion = typeof schemaVersion;
export type ProseAstNodeKind = (typeof nodeKinds)[number];
export type ProseAstEdgeRel = (typeof edgeRels)[number];
export type ProseAstProvenance = (typeof provenances)[number];
export type ProseAstDiagnosticSeverity = (typeof diagnosticSeverities)[number];

export type ProseAstSpan = {
  start: number;
  end: number;
};

export type ProseAstAttrs = Record<string, DataValue>;

export type ProseAstDiagnostic = {
  severity: ProseAstDiagnosticSeverity;
  code: string;
  message: string;
  span?: ProseAstSpan | undefined;
};

export type ProseAstEdge = {
  rel: ProseAstEdgeRel;
  node: ProseAstNode;
};

export type ProseAstNode = {
  kind: ProseAstNodeKind;
  text: string;
  span: ProseAstSpan | null;
  sourceRanges?: ProseAstSpan[] | undefined;
  attrs: ProseAstAttrs;
  edges: ProseAstEdge[];
  diagnostics: ProseAstDiagnostic[];
  confidence: number;
  provenance: ProseAstProvenance;
};

export type ProseAst = {
  schemaVersion: ProseAstSchemaVersion;
  source: {
    path: string;
  };
  root: ProseAstNode;
};

export type ProseAstDocument = {
  schemaVersion: ProseAstSchemaVersion;
  source: {
    path: string;
    lineCount: number;
  };
  statements: ProseAst[];
};

export type ParseStatementInput = {
  path?: string | undefined;
  text: string;
};

export type ParseDocumentInput = SourceDocument;

export type ParseMappedStatementInput = {
  path: string;
  source: string;
  sourceSpan?: ProseAstSpan | undefined;
  text: string;
  textMap?: readonly SourcePoint[] | undefined;
};
