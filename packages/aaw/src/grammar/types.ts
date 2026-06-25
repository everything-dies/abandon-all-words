import type { SourceFragment } from "../fragments/types.js";
import type { DataRecord } from "@aaw/core/schema/types";
import type { SourceReference } from "@aaw/core/source/types";

export const nodeKinds = ["fragment", "sentence", "operation", "term", "value"] as const;

export const edgeKinds = ["contains", "argument", "follows"] as const;

export const resolutionStages = ["fragment", "phrase", "leaf", "operation"] as const;

export type GrammarNodeKind = (typeof nodeKinds)[number];

export type GrammarEdgeKind = (typeof edgeKinds)[number];

export type ResolutionStage = (typeof resolutionStages)[number];

export type GrammarArtifact = {
  schemaVersion: "grammar/v0";
  fragments: SourceFragment[];
  nodes: GrammarNode[];
  edges: GrammarEdge[];
};

export type GrammarNode = {
  id: string;
  kind: GrammarNodeKind;
  source: SourceReference;
  text: string;
  fragment: string;
  resolve: ResolutionStage;
  parent?: string;
  meta?: DataRecord;
};

export type GrammarEdge = {
  id: string;
  kind: GrammarEdgeKind;
  source: SourceReference;
  from: string;
  to: string;
  meta?: DataRecord;
};
