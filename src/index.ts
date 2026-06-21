import { mock } from "./advisory/mock.js";
import { openai } from "./advisory/openai.js";
import { apiKey, from as advisoryFrom, model as advisoryModel } from "./advisory/provider.js";
import { parse as parseAdvisory, safeParse as safeParseAdvisory } from "./advisory/parse.js";
import { diagnosticSeverities, suggestionKinds } from "./advisory/types.js";
import { load as loadConfig } from "./config/load.js";
import { from as fragmentsFrom } from "./fragments/from.js";
import { kinds as fragmentKinds } from "./fragments/types.js";
import { analyze as analyzeGrammar } from "./grammar/analyze.js";
import {
  edgeKinds as grammarEdgeKinds,
  nodeKinds as grammarNodeKinds,
  resolutionStages,
} from "./grammar/types.js";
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

export const advisory = {
  apiKey,
  diagnosticSeverities,
  from: advisoryFrom,
  mock,
  model: advisoryModel,
  openai,
  parse: parseAdvisory,
  safeParse: safeParseAdvisory,
  suggestionKinds,
};

export const fragments = {
  from: fragmentsFrom,
  kinds: fragmentKinds,
};

export const grammar = {
  analyze: analyzeGrammar,
  edgeKinds: grammarEdgeKinds,
  nodeKinds: grammarNodeKinds,
  resolutionStages,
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
  AdvisoryAlternative,
  AdvisoryArtifact,
  AdvisoryDetail,
  AdvisoryDiagnostic,
  AdvisoryInput,
  AdvisoryProvider,
  AdvisoryProviderMeta,
  AdvisorySuggestion,
  DiagnosticSeverity as AdvisoryDiagnosticSeverity,
  OpenAIOptions,
  SuggestionKind,
} from "./advisory/types.js";
export type { FragmentArtifact, FragmentKind, SourceFragment } from "./fragments/types.js";
export type {
  GrammarArtifact,
  GrammarEdge,
  GrammarEdgeKind,
  GrammarNode,
  GrammarNodeKind,
  ResolutionStage,
} from "./grammar/types.js";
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
