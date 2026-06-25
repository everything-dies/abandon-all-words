import type { FragmentArtifact } from "@aaw/aaw/fragments/types";
import type { GrammarArtifact } from "@aaw/aaw/grammar/types";
import type { TermIndex } from "@aaw/aaw/terms/types";
import { severities } from "@aaw/core/schema/primitives";
import type { Result } from "@aaw/core/schema/result";
import type { ValidationIssue } from "@aaw/core/schema/types";
import type { SourceReference } from "@aaw/core/source/types";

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
  readonly fragments: FragmentArtifact;
  readonly grammar: GrammarArtifact;
  readonly glossary: readonly FragmentArtifact[];
  readonly terms?: TermIndex;
  readonly focus?: string;
};

export type AdvisoryProvider = {
  readonly provider: AdvisoryProviderMeta;
  suggest(input: AdvisoryInput): Promise<AdvisoryResult>;
};

export type AdvisoryFetch = (input: string | URL, init?: RequestInit) => Promise<Response>;

export type AdvisoryResult = Result<AdvisoryArtifact, AdvisoryError>;

export type AdvisoryError =
  | {
      readonly kind: "provider-unavailable";
      readonly provider: string;
      readonly status?: number;
      readonly reason?: "fetch-failed" | "http-error" | "missing-api-key";
    }
  | {
      readonly kind: "model-missing";
      readonly provider: string;
      readonly model: string;
      readonly status?: number;
    }
  | {
      readonly kind: "timeout";
      readonly provider: string;
      readonly ms: number;
    }
  | {
      readonly kind: "malformed-response";
      readonly provider: string;
    }
  | {
      readonly kind: "schema-invalid";
      readonly provider: string;
      readonly issues: readonly ValidationIssue[];
    }
  | {
      readonly kind: "output-rejected";
      readonly provider: string;
      readonly reason: string;
    }
  | {
      readonly kind: "egress-disallowed";
      readonly provider: string;
    };

export type AdvisoryArtifact = {
  readonly schemaVersion: "advisory/v0";
  readonly provider: AdvisoryProviderMeta;
  readonly suggestions: readonly AdvisorySuggestion[];
  readonly diagnostics: readonly AdvisoryDiagnostic[];
};

export type AdvisoryProviderMeta = {
  readonly name: string;
  readonly model: string;
};

export type AdvisorySuggestion = {
  readonly id: string;
  readonly kind: SuggestionKind;
  readonly fragment: string;
  readonly node: string;
  readonly source: SourceReference;
  readonly sourceText: string;
  readonly confidence: number;
  readonly operationId?: string | undefined;
  readonly termId?: string | undefined;
  readonly title: string;
  readonly rationale: string;
  readonly details: readonly AdvisoryDetail[];
  readonly alternatives: readonly AdvisoryAlternative[];
};

export type AdvisoryDetail = {
  readonly name: string;
  readonly value: string;
};

export type AdvisoryAlternative = {
  readonly label: string;
  readonly rationale: string;
  readonly confidence: number;
};

export type AdvisoryDiagnostic = {
  readonly severity: DiagnosticSeverity;
  readonly code: string;
  readonly message: string;
  readonly fragment: string;
};

export type OpenAIOptions = {
  readonly apiKey?: string;
  readonly fetch?: AdvisoryFetch;
  readonly model: string;
  readonly retries?: number;
  readonly timeoutMs?: number;
};

export type OllamaOptions = {
  readonly baseUrl: string;
  readonly fetch?: AdvisoryFetch;
  readonly model: string;
  readonly retries?: number;
  readonly timeoutMs?: number;
};
