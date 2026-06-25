import type { OperationCategory, OperationId } from "@aaw/aaw/operations/types";
import type { TermAliasSource, TermIndex } from "@aaw/aaw/terms/types";
import type { severities } from "@aaw/core/schema/primitives";
import type { DataRecord } from "@aaw/core/schema/types";
import type { SourceReference } from "@aaw/core/source/types";
import type { SourceAnchor } from "@aaw/markdown/surface/types";
import type { SemanticTree } from "@aaw/markdown/tree/types";

export type ContentHash = `sha256:${string}`;

export type ClassificationSeverity = (typeof severities)[number];

export type ClassifyInput = {
  readonly tree: SemanticTree;
  readonly terms: TermIndex;
};

export type ClassificationArtifact = {
  readonly schemaVersion: "classification/v0";
  readonly hash: ContentHash;
  readonly source: ClassificationSource;
  readonly inputs: ClassificationInputs;
  readonly provenance: ClassificationProvenance;
  readonly nodes: readonly ClassifiedNode[];
  readonly spans: readonly ClassifiedSpan[];
  readonly diagnostics: readonly ClassificationDiagnostic[];
};

export type ClassificationSource = {
  readonly path: string;
  readonly lineCount: number;
};

export type ClassificationInputs = {
  readonly tree: ClassificationInputArtifact<"tree/v0">;
  readonly terms: ClassificationInputArtifact<"terms/v0">;
};

export type ClassificationInputArtifact<TSchemaVersion extends string> = {
  readonly schemaVersion: TSchemaVersion;
  readonly hash: ContentHash;
};

export type ClassificationProvenance = {
  readonly origin: "deterministic";
  readonly stage: "classification";
  readonly source: "classification.from";
  readonly inputHashes: {
    readonly tree: ContentHash;
    readonly terms: ContentHash;
  };
};

export type SpanProvenance = {
  readonly origin: "deterministic";
  readonly stage: "operation-scan" | "term-scan";
  readonly source: "operations.scan" | "terms.scan";
  readonly inputHashes: {
    readonly tree: ContentHash;
    readonly terms: ContentHash;
  };
};

export type ClassifiedNode = {
  readonly id: string;
  readonly nodeKind: "section" | "statement" | "tableCell";
  readonly hash: ContentHash;
  readonly source: SourceReference;
  readonly headingPath: readonly string[];
  readonly role?: string;
  readonly meta?: DataRecord;
};

export type ClassifiedSpan = ClassifiedOperationSpan | ClassifiedTermSpan;

export type ClassifiedSpanBase = {
  readonly id: string;
  readonly hash: ContentHash;
  readonly sourceHash: ContentHash;
  readonly contentHash: ContentHash;
  readonly nodeId: string;
  readonly text: string;
  readonly source: SourceReference;
  readonly start: number;
  readonly end: number;
  readonly provenance: readonly SpanProvenance[];
};

export type ClassifiedTermSpan = ClassifiedSpanBase & {
  readonly kind: "term";
  readonly candidates: readonly ClassifiedTermCandidate[];
};

export type ClassifiedOperationSpan = ClassifiedSpanBase & {
  readonly kind: "operation";
  readonly candidates: readonly ClassifiedOperationCandidate[];
};

export type ClassifiedTermCandidate = {
  readonly termId: string;
  readonly term: string;
  readonly alias: string;
  readonly aliasSource: TermAliasSource;
  readonly confidence: 1;
};

export type ClassifiedOperationCandidate = {
  readonly operationId: OperationId;
  readonly category: OperationCategory;
  readonly form: string;
  readonly partialGroup: string;
  readonly confidence: 1;
};

export type ClassificationDiagnostic = {
  readonly id: string;
  readonly severity: ClassificationSeverity;
  readonly code: string;
  readonly message: string;
  readonly nodeId?: string;
  readonly spanId?: string;
  readonly anchor?: SourceAnchor;
};
