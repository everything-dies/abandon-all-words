export type SourceAnchor = {
  path: string;
  start: {
    line: number;
    column: number;
    offset?: number;
  };
  end: {
    line: number;
    column: number;
    offset?: number;
  };
};

export type SourceDocument = {
  path: string;
  content: string;
};

export type SurfaceArtifact = {
  schemaVersion: "surface/v0";
  source: {
    path: string;
    lineCount: number;
  };
  blocks: SurfaceBlock[];
};

export type SurfaceBlock = SurfaceHeading | SurfaceParagraph | SurfaceListItem | SurfaceTable;

type SurfaceBase = {
  id: string;
  anchor: SourceAnchor;
  headingPath: string[];
};

export type SurfaceHeading = SurfaceBase & {
  kind: "heading";
  depth: number;
  text: string;
  headingPath: string[];
};

export type SurfaceParagraph = SurfaceBase & {
  kind: "paragraph";
  text: string;
};

export type SurfaceListItem = SurfaceBase & {
  kind: "listItem";
  text: string;
  ordered: boolean;
};

export type SurfaceTable = SurfaceBase & {
  kind: "table";
  header: SurfaceTableCell[];
  rows: SurfaceTableRow[];
};

export type SurfaceTableRow = {
  id: string;
  anchor: SourceAnchor;
  cells: SurfaceTableCell[];
};

export type SurfaceTableCell = {
  id: string;
  anchor: SourceAnchor;
  text: string;
};
