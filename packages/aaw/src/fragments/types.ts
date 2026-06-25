import type { DataRecord } from "@aaw/core/schema/types";
import type { SourceReference } from "@aaw/core/source/types";
import type { SurfaceArtifact } from "@aaw/markdown/surface/types";

export const kinds = [
  "heading",
  "paragraph",
  "listItem",
  "table",
  "tableRow",
  "tableCell",
] as const;

export type FragmentKind = (typeof kinds)[number];

export type FragmentArtifact = {
  schemaVersion: "fragments/v0";
  source: SurfaceArtifact["source"];
  fragments: SourceFragment[];
};

export type SourceFragment = {
  id: string;
  kind: FragmentKind;
  source: SourceReference;
  text: string;
  headingPath: string[];
  ordinal: number;
  parent?: string;
  role?: string;
  meta?: DataRecord;
};
