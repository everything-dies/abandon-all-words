import type { AdvisoryArtifact } from "@aaw/aaw/advisory/types";
import type { ClassificationArtifact } from "@aaw/aaw/classification/types";
import type { SourceReference } from "@aaw/core/source/types";

export type EvaluationAgreement = "agreement" | "deterministic-only" | "advisory-only" | "conflict";

export type EvaluationStatus = "correct" | "partial" | "missing" | "wrong" | "extra";

export type EvaluationInput = {
  readonly advisory?: AdvisoryArtifact;
  readonly classification: ClassificationArtifact;
  readonly truth: GroundTruthArtifact;
};

export type EvaluationArtifact = {
  readonly schemaVersion: "evaluation/v0";
  readonly source: ClassificationArtifact["source"];
  readonly inputs: {
    readonly advisory?: {
      readonly schemaVersion: "advisory/v0";
      readonly provider: AdvisoryArtifact["provider"];
    };
    readonly classification: {
      readonly schemaVersion: "classification/v0";
      readonly hash: ClassificationArtifact["hash"];
    };
    readonly truth: {
      readonly schemaVersion: "ground-truth/v0";
      readonly adjudication: GroundTruthArtifact["adjudication"];
    };
  };
  readonly summary: EvaluationSummary;
  readonly outcomes: readonly EvaluationOutcome[];
  readonly diagnostics: readonly EvaluationDiagnostic[];
};

export type GroundTruthArtifact = {
  readonly schemaVersion: "ground-truth/v0";
  readonly adjudication: GroundTruthAdjudication;
  readonly labels: readonly GroundTruthLabel[];
};

export type GroundTruthAdjudication = {
  readonly by: string;
  readonly notes?: string;
};

export type GroundTruthLabel = GroundTruthOperationLabel | GroundTruthTermLabel;

export type GroundTruthTermLabel = {
  readonly id: string;
  readonly kind: "term";
  readonly source: SourceReference;
  readonly termIds: readonly string[];
};

export type GroundTruthOperationLabel = {
  readonly id: string;
  readonly kind: "operation";
  readonly source: SourceReference;
  readonly operationIds: readonly string[];
};

export type EvaluationSummary = {
  readonly agreement: Record<EvaluationAgreement, number>;
  readonly advisory?: EvaluationScore;
  readonly deterministic: EvaluationScore;
  readonly labels: number;
  readonly outcomes: number;
};

export type EvaluationScore = Record<EvaluationStatus, number>;

export type EvaluationOutcome = {
  readonly id: string;
  readonly agreement: EvaluationAgreement;
  readonly advisory?: EvaluationPrediction;
  readonly deterministic: EvaluationPrediction;
  readonly expectedOperationIds: readonly string[];
  readonly expectedTermIds: readonly string[];
  readonly kind: "labeled" | "unlabeled";
  readonly labelId?: string;
  readonly labelKind: GroundTruthLabel["kind"];
  readonly source: SourceReference;
};

export type EvaluationPrediction = {
  readonly correctOperationIds: readonly string[];
  readonly correctTermIds: readonly string[];
  readonly extraOperationIds: readonly string[];
  readonly extraTermIds: readonly string[];
  readonly missingOperationIds: readonly string[];
  readonly missingTermIds: readonly string[];
  readonly operationIds: readonly string[];
  readonly partialOperationIds: readonly string[];
  readonly status: EvaluationStatus;
  readonly termIds: readonly string[];
  readonly unresolved: number;
};

export type EvaluationDiagnostic = {
  readonly id: string;
  readonly code: string;
  readonly message: string;
  readonly source?: SourceReference;
};
