import type { DataRecord } from "@aaw/core/schema/types";
import type { SourceReference } from "@aaw/core/source/types";
import { severities } from "@aaw/core/schema/primitives";

export type {
  DataRecord,
  DataValue,
  ValidationIssue,
  ValidationResult,
} from "@aaw/core/schema/types";
export type { SourceReference } from "@aaw/core/source/types";
export { severities };

export const kinds = ["setup", "action", "assertion", "capture", "wait"] as const;

export const statuses = ["accepted", "partial", "unsupported", "ambiguous"] as const;

export const edgeKinds = ["after", "requires", "waitsFor", "uses", "guards"] as const;

export const groupKinds = [
  "document",
  "section",
  "scenario",
  "case",
  "table",
  "row",
  "context",
  "rule",
] as const;

export type IntentKind = (typeof kinds)[number];

export type IntentStatus = (typeof statuses)[number];

export type DependencyEdgeKind = (typeof edgeKinds)[number];

export type IntentGroupKind = (typeof groupKinds)[number];

export type DiagnosticSeverity = (typeof severities)[number];

export type IntentArtifact = {
  schemaVersion: "intent/v0";
  groups: IntentGroup[];
  intents: CanonicalIntent[];
  edges: DependencyEdge[];
  diagnostics: Diagnostic[];
};

export type IntentGroup = {
  id: string;
  kind: IntentGroupKind;
  source: SourceReference;
  title?: string;
  parent?: string;
  role?: string;
  meta?: DataRecord;
  policy?: DataRecord;
  guards?: DataRecord[];
  diagnostics?: Diagnostic[];
};

export type CanonicalIntent = {
  id: string;
  kind: IntentKind;
  status: IntentStatus;
  source: SourceReference;
  payload: DataRecord;
  group?: string;
  summary?: string;
  meta?: DataRecord;
  policy?: DataRecord;
  guards?: DataRecord[];
  provenance?: DataRecord;
  diagnostics?: Diagnostic[];
};

export type DependencyEdge = {
  id: string;
  kind: DependencyEdgeKind;
  source: SourceReference;
  from: string;
  to: string;
  meta?: DataRecord;
  provenance?: DataRecord;
  diagnostics?: Diagnostic[];
};

export type Diagnostic = {
  severity: DiagnosticSeverity;
  code: string;
  message: string;
  source?: SourceReference;
  meta?: DataRecord;
};
