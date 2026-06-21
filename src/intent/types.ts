import type { SourceAnchor } from "../surface/types.js";

export type { ValidationIssue, ValidationResult } from "../schema/types.js";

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

export const severities = ["info", "warning", "error"] as const;

export type IntentKind = (typeof kinds)[number];

export type IntentStatus = (typeof statuses)[number];

export type DependencyEdgeKind = (typeof edgeKinds)[number];

export type IntentGroupKind = (typeof groupKinds)[number];

export type DiagnosticSeverity = (typeof severities)[number];

export type DataValue = null | boolean | number | string | DataValue[] | DataRecord;

export type DataRecord = {
  [key: string]: DataValue;
};

export type SourceReference = {
  anchor: SourceAnchor;
  text: string;
};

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
