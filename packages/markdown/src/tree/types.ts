import type { DataRecord } from "@aaw/core/schema/types";
import type { SourceDocument, SourceAnchor } from "@aaw/core/source/types";

export type SourcePoint = SourceAnchor["start"];

export const structuralKinds = [
  "document",
  "section",
  "statementList",
  "statement",
  "table",
  "tableRow",
  "tableCell",
  "link",
] as const;

export type StructuralNodeKind = (typeof structuralKinds)[number];

export type SemanticTree = {
  schemaVersion: "tree/v0";
  source: {
    path: string;
    lineCount: number;
  };
  language: string;
  root: SemanticNode;
};

export type SemanticNode = {
  id: string;
  kind: StructuralNodeKind;
  anchor: SourceAnchor;
  headingPath: string[];
  text: string;
  /**
   * Internal positional aid for mapping rendered text offsets back to source anchors.
   * It is derived from Markdown source, not semantic metadata.
   *
   * @internal
   */
  textMap?: SourcePoint[];
  children: SemanticNode[];
  role?: string;
  meta?: DataRecord;
};

export type SectionizeInput = {
  document: SourceDocument;
  language?: string;
};
