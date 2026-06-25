import { severities } from "@aaw/core/schema/primitives";
import type { DataRecord } from "@aaw/core/schema/types";
import type { SourceReference } from "@aaw/core/source/types";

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
  readonly schemaVersion: "intent/v0";
  readonly groups: readonly IntentGroup[];
  readonly intents: readonly CanonicalIntent[];
  readonly edges: readonly DependencyEdge[];
  readonly diagnostics: readonly Diagnostic[];
};

export type IntentGroup = {
  readonly id: string;
  readonly kind: IntentGroupKind;
  readonly source: SourceReference;
  readonly title?: string;
  readonly parent?: string;
  readonly role?: string;
  readonly meta?: DataRecord;
  readonly policy?: DataRecord;
  readonly guards?: readonly DataRecord[];
  readonly diagnostics?: readonly Diagnostic[];
};

export type CanonicalIntent = {
  readonly id: string;
  readonly kind: IntentKind;
  readonly status: IntentStatus;
  readonly source: SourceReference;
  readonly payload: DataRecord;
  readonly group?: string;
  readonly summary?: string;
  readonly meta?: DataRecord;
  readonly policy?: DataRecord;
  readonly guards?: readonly DataRecord[];
  readonly provenance?: DataRecord;
  readonly diagnostics?: readonly Diagnostic[];
};

export type DependencyEdge = {
  readonly id: string;
  readonly kind: DependencyEdgeKind;
  readonly source: SourceReference;
  readonly from: string;
  readonly to: string;
  readonly meta?: DataRecord;
  readonly provenance?: DataRecord;
  readonly diagnostics?: readonly Diagnostic[];
};

export type Diagnostic = {
  readonly severity: DiagnosticSeverity;
  readonly code: string;
  readonly message: string;
  readonly source?: SourceReference;
  readonly meta?: DataRecord;
};
