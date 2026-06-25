import type { SourceFragment } from "@aaw/aaw/fragments/types";
import type { DataRecord } from "@aaw/core/schema/types";
import type { SourceReference } from "@aaw/core/source/types";

export const nodeKinds = ["fragment", "sentence", "operation", "term", "value"] as const;

export const edgeKinds = ["contains", "argument", "follows"] as const;

export const resolutionStages = ["fragment", "phrase", "leaf", "operation"] as const;

export type GrammarNodeKind = (typeof nodeKinds)[number];

export type GrammarEdgeKind = (typeof edgeKinds)[number];

export type ResolutionStage = (typeof resolutionStages)[number];

export type GrammarArtifact = {
  readonly schemaVersion: "grammar/v0";
  readonly fragments: readonly SourceFragment[];
  readonly nodes: readonly GrammarNode[];
  readonly edges: readonly GrammarEdge[];
};

export type GrammarNode = {
  readonly id: string;
  readonly kind: GrammarNodeKind;
  readonly source: SourceReference;
  readonly text: string;
  readonly fragment: string;
  readonly resolve: ResolutionStage;
  readonly parent?: string;
  readonly meta?: DataRecord;
};

export type GrammarEdge = {
  readonly id: string;
  readonly kind: GrammarEdgeKind;
  readonly source: SourceReference;
  readonly from: string;
  readonly to: string;
  readonly meta?: DataRecord;
};
