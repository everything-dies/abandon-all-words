import { parse } from "./surface/analyze.js";
import { discover, read } from "./surface/discover.js";
import { collect } from "./visitors/collect.js";

export const surface = {
  discover,
  parse,
  read,
};

export const visitors = {
  collect,
};

export type {
  SourceAnchor,
  SourceDocument,
  SurfaceArtifact,
  SurfaceBlock,
  SurfaceHeading,
  SurfaceListItem,
  SurfaceParagraph,
  SurfaceTable,
  SurfaceTableCell,
  SurfaceTableRow,
} from "./surface/types.js";
export type {
  CollectInput,
  VisitorEntry,
  VisitorFamily,
  VisitorRegistry,
} from "./visitors/types.js";
