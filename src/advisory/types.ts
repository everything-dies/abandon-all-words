import type { FragmentArtifact } from "../fragments/types.js";
import type { GrammarArtifact } from "../grammar/types.js";
import type { SourceReference } from "../source/types.js";

export const suggestionKinds = [
  "term",
  "operation",
  "relationship",
  "dependency",
  "intent",
  "ambiguity",
  "authoring",
] as const;

export const diagnosticSeverities = ["info", "warning", "error"] as const;

export type SuggestionKind = (typeof suggestionKinds)[number];

export type DiagnosticSeverity = (typeof diagnosticSeverities)[number];

export type AdvisoryInput = {
  fragments: FragmentArtifact;
  grammar: GrammarArtifact;
  glossary: FragmentArtifact[];
  focus?: string;
};

export type AdvisoryProvider = {
  suggest(input: AdvisoryInput): Promise<AdvisoryArtifact>;
};

export type AdvisoryArtifact = {
  schemaVersion: "advisory/v0";
  provider: AdvisoryProviderMeta;
  suggestions: AdvisorySuggestion[];
  diagnostics: AdvisoryDiagnostic[];
};

export type AdvisoryProviderMeta = {
  name: string;
  model: string;
};

export type AdvisorySuggestion = {
  id: string;
  kind: SuggestionKind;
  fragment: string;
  node: string;
  source: SourceReference;
  sourceText: string;
  confidence: number;
  title: string;
  rationale: string;
  details: AdvisoryDetail[];
  alternatives: AdvisoryAlternative[];
};

export type AdvisoryDetail = {
  name: string;
  value: string;
};

export type AdvisoryAlternative = {
  label: string;
  rationale: string;
  confidence: number;
};

export type AdvisoryDiagnostic = {
  severity: DiagnosticSeverity;
  code: string;
  message: string;
  fragment: string;
};

export type OpenAIOptions = {
  apiKey: string;
  model: string;
};
