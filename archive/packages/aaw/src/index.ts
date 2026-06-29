import { parse } from "@aaw/markdown/surface/analyze";
import { discover, read } from "@aaw/markdown/surface/discover";
import { sectionize } from "@aaw/markdown/tree/sectionize";
import { structuralKinds } from "@aaw/markdown/tree/types";
import {
  diagnosticSeverities as proseAstDiagnosticSeverities,
  edgeRels as proseAstEdgeRels,
  fromDocument as proseAstFromDocument,
  nodeKinds as proseAstNodeKinds,
  parseStatement as proseAstParseStatement,
  provenances as proseAstProvenances,
  schemaVersion as proseAstSchemaVersion,
} from "@aaw/prose-ast";

import {
  artifact as advisoryArtifact,
  diagnostics as advisoryDiagnostics,
} from "./advisory/failure.js";
import { mock } from "./advisory/mock.js";
import { ollama } from "./advisory/ollama.js";
import { openai } from "./advisory/openai.js";
import { parse as parseAdvisory, safeParse as safeParseAdvisory } from "./advisory/parse.js";
import {
  apiKey,
  baseUrl as advisoryBaseUrl,
  from as advisoryFrom,
  model as advisoryModel,
} from "./advisory/provider.js";
import { diagnosticSeverities, suggestionKinds } from "./advisory/types.js";
import { from as classificationFrom } from "./classification/from.js";
import { defineConfig, msw, playwright } from "./config/define.js";
import { load as loadConfig } from "./config/load.js";
import {
  dependencyKinds,
  deterministicDependencies,
  from as dependencyEvaluationFrom,
} from "./evaluation/dependencies.js";
import { from as evaluationFrom } from "./evaluation/from.js";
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
import {
  find as findOperation,
  ids as operationIds,
  scan as scanOperations,
  vocabulary as operationVocabulary,
} from "./operations/vocabulary.js";
import { from as reportFrom, run as reportRun } from "./report/from.js";
import { terminal as reportTerminal } from "./report/render.js";
import { load as loadRunner } from "./runner/load.js";
import { find as findTerm, index as indexTerms, scan as scanTerms } from "./terms/index.js";
import { collect } from "./visitors/collect.js";

export const config = {
  defineConfig,
  load: loadConfig,
  msw,
  playwright,
};

export { defineConfig, msw, playwright };

export const classification = {
  from: classificationFrom,
};

export const evaluation = {
  dependencies: dependencyEvaluationFrom,
  dependencyKinds,
  deterministicDependencies,
  from: evaluationFrom,
};

export const advisory = {
  artifact: advisoryArtifact,
  apiKey,
  baseUrl: advisoryBaseUrl,
  diagnostics: advisoryDiagnostics,
  diagnosticSeverities,
  from: advisoryFrom,
  mock,
  model: advisoryModel,
  ollama,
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

export const operations = {
  find: findOperation,
  ids: operationIds,
  scan: scanOperations,
  vocabulary: operationVocabulary,
};

export const proseAst = {
  diagnosticSeverities: proseAstDiagnosticSeverities,
  edgeRels: proseAstEdgeRels,
  fromDocument: proseAstFromDocument,
  nodeKinds: proseAstNodeKinds,
  parseStatement: proseAstParseStatement,
  provenances: proseAstProvenances,
  schemaVersion: proseAstSchemaVersion,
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

export const report = {
  from: reportFrom,
  renderTerminal: reportTerminal,
  run: reportRun,
};

export const terms = {
  find: findTerm,
  index: indexTerms,
  scan: scanTerms,
};

export const tree = {
  sectionize,
  structuralKinds,
};

export type { ProjectConfig, RawConfig } from "./config/types.js";
export type {
  ConfigPath,
  DriverCapability,
  DriverFactory,
  PublicConfig,
  PublicConfigInput,
} from "./config/define.js";
export type {
  Report,
  ReportDiagnostic,
  ReportDiagnosticOwner,
  ReportEffect,
  ReportInput,
  ReportOutcome,
  ReportSpec,
} from "./report/from.js";
export type {
  ClassifiedSpan,
  ClassifiedNode,
  ClassifiedTermCandidate,
  ClassificationArtifact,
  ClassificationDiagnostic,
  ClassificationInputArtifact,
  ClassificationInputs,
  ClassifiedOperationCandidate,
  ClassifiedOperationSpan,
  ClassificationProvenance,
  ClassificationSeverity,
  ClassificationSource,
  ClassifiedSpanBase,
  ClassifiedTermSpan,
  ContentHash,
  ClassifyInput,
  SpanProvenance,
} from "./classification/types.js";
export type {
  EvaluationAgreement,
  EvaluationArtifact,
  EvaluationDiagnostic,
  EvaluationInput,
  EvaluationOutcome,
  EvaluationPrediction,
  EvaluationScore,
  EvaluationStatus,
  EvaluationSummary,
  GroundTruthAdjudication,
  GroundTruthArtifact,
  GroundTruthLabel,
  GroundTruthOperationLabel,
  GroundTruthTermLabel,
} from "./evaluation/types.js";
export type {
  DependencyEvaluationArtifact,
  DependencyEvaluationInput,
  DependencyGroundTruthArtifact,
  DependencyKind,
  DependencyLabel,
  DependencyOutcome,
  DependencyPrediction,
  DependencyScore,
  DependencyUnit,
} from "./evaluation/dependencies.js";
export type {
  AdvisoryAlternative,
  AdvisoryArtifact,
  AdvisoryError,
  AdvisoryFetch,
  AdvisoryDetail,
  AdvisoryDiagnostic,
  AdvisoryInput,
  AdvisoryProvider,
  AdvisoryProviderMeta,
  AdvisoryResult,
  AdvisorySuggestion,
  DiagnosticSeverity as AdvisoryDiagnosticSeverity,
  OpenAIOptions,
  OllamaOptions,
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
export type {
  OperationCategory,
  OperationDefinition,
  OperationId,
  OperationMatch,
} from "./operations/types.js";
export type {
  ParseDocumentInput,
  ParseMappedStatementInput,
  ParseStatementInput,
  ProseAst,
  ProseAstAttrs,
  ProseAstDiagnostic,
  ProseAstDiagnosticSeverity,
  ProseAstDocument,
  ProseAstEdge,
  ProseAstEdgeRel,
  ProseAstNode,
  ProseAstNodeKind,
  ProseAstProvenance,
  ProseAstSchemaVersion,
  ProseAstSpan,
} from "@aaw/prose-ast";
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
} from "@aaw/markdown/surface/types";
export type {
  IndexInput,
  TermAlias,
  TermAliasSource,
  TermDiagnostic,
  TermDiagnosticSeverity,
  TermEntry,
  TermIndex,
  TermLink,
  TermMatch,
  TermRelationship,
  TermSection,
  TermSource,
} from "./terms/types.js";
export type {
  SectionizeInput,
  SemanticNode,
  SemanticTree,
  SourcePoint,
  StructuralNodeKind,
} from "@aaw/markdown/tree/types";
export type {
  CollectInput,
  VisitorContext,
  VisitorEntry,
  VisitorFamily,
  VisitorFunction,
  VisitorGroup,
  VisitorRegistry,
} from "./visitors/types.js";
