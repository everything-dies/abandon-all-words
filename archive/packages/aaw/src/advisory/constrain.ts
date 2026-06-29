import { ids as operationIds } from "@aaw/aaw/operations/vocabulary";
import type { TermIndex } from "@aaw/aaw/terms/types";

import type { AdvisoryArtifact, AdvisoryDiagnostic, AdvisorySuggestion } from "./types.js";

type ConstraintInput = {
  readonly artifact: AdvisoryArtifact;
  readonly terms?: TermIndex;
};

type ConstrainedSuggestion = {
  readonly diagnostic?: AdvisoryDiagnostic;
  readonly suggestion: AdvisorySuggestion;
};

export function constrain(input: ConstraintInput): AdvisoryArtifact {
  if (input.terms === undefined) {
    return constrainOperations(input.artifact);
  }

  const ids = new Set(input.terms.entries.map((entry) => entry.id));
  const constrained = input.artifact.suggestions.map((suggestion) =>
    constrainTermSuggestion({ ids, suggestion }),
  );

  return constrainOperations({
    ...input.artifact,
    suggestions: constrained.map((item) => item.suggestion),
    diagnostics: [
      ...input.artifact.diagnostics,
      ...constrained.flatMap((item) => (item.diagnostic === undefined ? [] : [item.diagnostic])),
    ],
  });
}

function constrainOperations(artifact: AdvisoryArtifact): AdvisoryArtifact {
  const ids = new Set<string>(operationIds);
  const constrained = artifact.suggestions.map((suggestion) =>
    constrainOperationSuggestion({ ids, suggestion }),
  );

  return {
    ...artifact,
    suggestions: constrained.map((item) => item.suggestion),
    diagnostics: [
      ...artifact.diagnostics,
      ...constrained.flatMap((item) => (item.diagnostic === undefined ? [] : [item.diagnostic])),
    ],
  };
}

function constrainTermSuggestion(input: {
  readonly ids: ReadonlySet<string>;
  readonly suggestion: AdvisorySuggestion;
}): ConstrainedSuggestion {
  if (
    input.suggestion.kind !== "term" ||
    input.suggestion.termId === undefined ||
    input.ids.has(input.suggestion.termId)
  ) {
    return {
      suggestion: input.suggestion,
    };
  }

  return {
    suggestion: withoutTermId(input.suggestion),
    diagnostic: {
      severity: "warning",
      code: "advisory.term_id.unknown",
      message: `The advisory provider returned unknown termId "${input.suggestion.termId}".`,
      fragment: input.suggestion.fragment,
    },
  };
}

function withoutTermId(suggestion: AdvisorySuggestion): AdvisorySuggestion {
  return {
    id: suggestion.id,
    kind: suggestion.kind,
    fragment: suggestion.fragment,
    node: suggestion.node,
    source: suggestion.source,
    sourceText: suggestion.sourceText,
    confidence: suggestion.confidence,
    ...(suggestion.operationId === undefined ? {} : { operationId: suggestion.operationId }),
    title: suggestion.title,
    rationale: suggestion.rationale,
    details: suggestion.details,
    alternatives: suggestion.alternatives,
  };
}

function constrainOperationSuggestion(input: {
  readonly ids: ReadonlySet<string>;
  readonly suggestion: AdvisorySuggestion;
}): ConstrainedSuggestion {
  if (
    input.suggestion.kind !== "operation" ||
    input.suggestion.operationId === undefined ||
    input.ids.has(input.suggestion.operationId)
  ) {
    return {
      suggestion: input.suggestion,
    };
  }

  return {
    suggestion: withoutOperationId(input.suggestion),
    diagnostic: {
      severity: "warning",
      code: "advisory.operation_id.unknown",
      message: `The advisory provider returned unknown operationId "${input.suggestion.operationId}".`,
      fragment: input.suggestion.fragment,
    },
  };
}

function withoutOperationId(suggestion: AdvisorySuggestion): AdvisorySuggestion {
  return {
    id: suggestion.id,
    kind: suggestion.kind,
    fragment: suggestion.fragment,
    node: suggestion.node,
    source: suggestion.source,
    sourceText: suggestion.sourceText,
    confidence: suggestion.confidence,
    ...(suggestion.termId === undefined ? {} : { termId: suggestion.termId }),
    title: suggestion.title,
    rationale: suggestion.rationale,
    details: suggestion.details,
    alternatives: suggestion.alternatives,
  };
}
