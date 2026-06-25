import type { AdvisoryArtifact } from "../advisory/types.js";
import type { ClassificationArtifact } from "../classification/types.js";
import type { SourceReference } from "@aaw/core/source/types";

export type EvaluationAgreement = "agreement" | "deterministic-only" | "advisory-only" | "conflict";

export type EvaluationStatus = "correct" | "partial" | "missing" | "wrong" | "extra";

export type EvaluationInput = {
  advisory?: AdvisoryArtifact;
  classification: ClassificationArtifact;
  truth: GroundTruthArtifact;
};

export type EvaluationArtifact = {
  schemaVersion: "evaluation/v0";
  source: ClassificationArtifact["source"];
  inputs: {
    advisory?: {
      schemaVersion: "advisory/v0";
      provider: AdvisoryArtifact["provider"];
    };
    classification: {
      schemaVersion: "classification/v0";
      hash: ClassificationArtifact["hash"];
    };
    truth: {
      schemaVersion: "ground-truth/v0";
      adjudication: GroundTruthArtifact["adjudication"];
    };
  };
  summary: EvaluationSummary;
  outcomes: EvaluationOutcome[];
  diagnostics: EvaluationDiagnostic[];
};

export type GroundTruthArtifact = {
  schemaVersion: "ground-truth/v0";
  adjudication: GroundTruthAdjudication;
  labels: GroundTruthLabel[];
};

export type GroundTruthAdjudication = {
  by: string;
  notes?: string;
};

export type GroundTruthLabel = GroundTruthOperationLabel | GroundTruthTermLabel;

export type GroundTruthTermLabel = {
  id: string;
  kind: "term";
  source: SourceReference;
  termIds: string[];
};

export type GroundTruthOperationLabel = {
  id: string;
  kind: "operation";
  source: SourceReference;
  operationIds: string[];
};

export type EvaluationSummary = {
  agreement: Record<EvaluationAgreement, number>;
  advisory?: EvaluationScore;
  deterministic: EvaluationScore;
  labels: number;
  outcomes: number;
};

export type EvaluationScore = Record<EvaluationStatus, number>;

export type EvaluationOutcome = {
  id: string;
  agreement: EvaluationAgreement;
  advisory?: EvaluationPrediction;
  deterministic: EvaluationPrediction;
  expectedOperationIds: string[];
  expectedTermIds: string[];
  kind: "labeled" | "unlabeled";
  labelId?: string;
  labelKind: GroundTruthLabel["kind"];
  source: SourceReference;
};

export type EvaluationPrediction = {
  correctOperationIds: string[];
  correctTermIds: string[];
  extraOperationIds: string[];
  extraTermIds: string[];
  missingOperationIds: string[];
  missingTermIds: string[];
  operationIds: string[];
  partialOperationIds: string[];
  status: EvaluationStatus;
  termIds: string[];
  unresolved: number;
};

export type EvaluationDiagnostic = {
  id: string;
  code: string;
  message: string;
  source?: SourceReference;
};
