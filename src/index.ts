import { load as loadConfig } from "./config/load.js";
import { parse as parseIntent, safeParse as safeParseIntent } from "./intent/parse.js";
import {
  edgeKinds,
  groupKinds,
  kinds as intentKinds,
  severities,
  statuses,
} from "./intent/types.js";
import { parse } from "./surface/analyze.js";
import { discover, read } from "./surface/discover.js";
import { load as loadRunner } from "./runner/load.js";
import { collect } from "./visitors/collect.js";

export const config = {
  load: loadConfig,
};

export const intent = {
  edgeKinds,
  groupKinds,
  kinds: intentKinds,
  parse: parseIntent,
  safeParse: safeParseIntent,
  severities,
  statuses,
};

export const surface = {
  discover,
  parse,
  read,
};

export const visitors = {
  collect,
};

export const runner = {
  load: loadRunner,
};

export type { ProjectConfig, RawConfig } from "./config/types.js";
export type {
  CanonicalIntent,
  DataRecord,
  DataValue,
  DependencyEdge,
  DependencyEdgeKind,
  Diagnostic,
  DiagnosticSeverity,
  IntentArtifact,
  IntentGroup,
  IntentGroupKind,
  IntentKind,
  IntentStatus,
  SourceReference,
  ValidationIssue,
  ValidationResult,
} from "./intent/types.js";
export type { LoadInput, Project } from "./runner/types.js";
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
  VisitorContext,
  VisitorEntry,
  VisitorFamily,
  VisitorFunction,
  VisitorGroup,
  VisitorRegistry,
} from "./visitors/types.js";
