import type { DataRecord } from "../schema/types.js";
import type { SourceReference } from "../source/types.js";
import type { SurfaceArtifact } from "../surface/types.js";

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
