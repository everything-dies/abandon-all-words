import type { severities } from "../schema/primitives.js";
import type { DataRecord } from "../schema/types.js";
import type { SourceReference } from "../source/types.js";
import type { SourceAnchor } from "../surface/types.js";
import type { OperationCategory, OperationId } from "../operations/types.js";
import type { TermAliasSource, TermIndex } from "../terms/types.js";
import type { SemanticTree } from "../tree/types.js";

export type ContentHash = `sha256:${string}`;

export type ClassificationSeverity = (typeof severities)[number];

export type ClassifyInput = {
  tree: SemanticTree;
  terms: TermIndex;
};

export type ClassificationArtifact = {
  schemaVersion: "classification/v0";
  hash: ContentHash;
  source: ClassificationSource;
  inputs: ClassificationInputs;
  provenance: ClassificationProvenance;
  nodes: ClassifiedNode[];
  spans: ClassifiedSpan[];
  diagnostics: ClassificationDiagnostic[];
};

export type ClassificationSource = {
  path: string;
  lineCount: number;
};

export type ClassificationInputs = {
  tree: ClassificationInputArtifact<"tree/v0">;
  terms: ClassificationInputArtifact<"terms/v0">;
};

export type ClassificationInputArtifact<TSchemaVersion extends string> = {
  schemaVersion: TSchemaVersion;
  hash: ContentHash;
};

export type ClassificationProvenance = {
  origin: "deterministic";
  stage: "classification";
  source: "classification.from";
  inputHashes: {
    tree: ContentHash;
    terms: ContentHash;
  };
};

export type SpanProvenance = {
  origin: "deterministic";
  stage: "operation-scan" | "term-scan";
  source: "operations.scan" | "terms.scan";
  inputHashes: {
    tree: ContentHash;
    terms: ContentHash;
  };
};

export type ClassifiedNode = {
  id: string;
  nodeKind: "section" | "statement" | "tableCell";
  hash: ContentHash;
  source: SourceReference;
  headingPath: string[];
  role?: string;
  meta?: DataRecord;
};

export type ClassifiedSpan = ClassifiedOperationSpan | ClassifiedTermSpan;

export type ClassifiedSpanBase = {
  id: string;
  hash: ContentHash;
  sourceHash: ContentHash;
  contentHash: ContentHash;
  nodeId: string;
  text: string;
  source: SourceReference;
  start: number;
  end: number;
  provenance: SpanProvenance[];
};

export type ClassifiedTermSpan = ClassifiedSpanBase & {
  kind: "term";
  candidates: ClassifiedTermCandidate[];
};

export type ClassifiedOperationSpan = ClassifiedSpanBase & {
  kind: "operation";
  candidates: ClassifiedOperationCandidate[];
};

export type ClassifiedTermCandidate = {
  termId: string;
  term: string;
  alias: string;
  aliasSource: TermAliasSource;
  confidence: 1;
};

export type ClassifiedOperationCandidate = {
  operationId: OperationId;
  category: OperationCategory;
  form: string;
  partialGroup: string;
  confidence: 1;
};

export type ClassificationDiagnostic = {
  id: string;
  severity: ClassificationSeverity;
  code: string;
  message: string;
  nodeId?: string;
  spanId?: string;
  anchor?: SourceAnchor;
};
