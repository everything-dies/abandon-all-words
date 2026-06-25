import type { FragmentArtifact } from "../fragments/types.js";
import type { GrammarArtifact } from "../grammar/types.js";
import type { Result } from "@aaw/core/schema/result";
import type { ValidationIssue } from "@aaw/core/schema/types";
import type { SourceReference } from "@aaw/core/source/types";
import type { TermIndex } from "../terms/types.js";
import { severities } from "@aaw/core/schema/primitives";

export const suggestionKinds = [
  "term",
  "operation",
  "relationship",
  "dependency",
  "intent",
  "ambiguity",
  "authoring",
] as const;

export const diagnosticSeverities = severities;

export type SuggestionKind = (typeof suggestionKinds)[number];

export type DiagnosticSeverity = (typeof diagnosticSeverities)[number];

export type AdvisoryInput = {
  fragments: FragmentArtifact;
  grammar: GrammarArtifact;
  glossary: FragmentArtifact[];
  terms?: TermIndex;
  focus?: string;
};

export type AdvisoryProvider = {
  provider: AdvisoryProviderMeta;
  suggest(input: AdvisoryInput): Promise<AdvisoryResult>;
};

export type AdvisoryFetch = (input: string | URL, init?: RequestInit) => Promise<Response>;

export type AdvisoryResult = Result<AdvisoryArtifact, AdvisoryError>;

export type AdvisoryError =
  | {
      kind: "provider-unavailable";
      provider: string;
      status?: number;
      reason?: "fetch-failed" | "http-error" | "missing-api-key";
    }
  | {
      kind: "model-missing";
      provider: string;
      model: string;
      status?: number;
    }
  | {
      kind: "timeout";
      provider: string;
      ms: number;
    }
  | {
      kind: "malformed-response";
      provider: string;
    }
  | {
      kind: "schema-invalid";
      provider: string;
      issues: ValidationIssue[];
    }
  | {
      kind: "output-rejected";
      provider: string;
      reason: string;
    }
  | {
      kind: "egress-disallowed";
      provider: string;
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
  operationId?: string | undefined;
  termId?: string | undefined;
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
  apiKey?: string;
  fetch?: AdvisoryFetch;
  model: string;
  retries?: number;
  timeoutMs?: number;
};

export type OllamaOptions = {
  baseUrl: string;
  fetch?: AdvisoryFetch;
  model: string;
  retries?: number;
  timeoutMs?: number;
};
