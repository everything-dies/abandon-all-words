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
  readonly schemaVersion: "fragments/v0";
  readonly source: SurfaceArtifact["source"];
  readonly fragments: readonly SourceFragment[];
};

export type SourceFragment = {
  readonly id: string;
  readonly kind: FragmentKind;
  readonly source: SourceReference;
  readonly text: string;
  readonly headingPath: readonly string[];
  readonly ordinal: number;
  readonly parent?: string;
  readonly role?: string;
  readonly meta?: DataRecord;
};
