import { take } from "lodash-es";

import type {
  AdvisoryArtifact,
  AdvisoryInput,
  AdvisoryProvider,
  AdvisorySuggestion,
} from "./types.js";

export function mock(): AdvisoryProvider {
  return {
    suggest: (input) => Promise.resolve(suggest(input)),
  };
}

function suggest(input: AdvisoryInput): AdvisoryArtifact {
  const terms = input.grammar.nodes.filter((node) => node.kind === "term");
  const operations = input.grammar.nodes.filter((node) => node.kind === "operation");

  return {
    schemaVersion: "advisory/v0",
    provider: {
      name: "mock",
      model: "deterministic",
    },
    suggestions: [
      ...take(terms, 3).map((node, index) => suggestion({ kind: "term", index, input, node })),
      ...take(operations, 3).map((node, index) =>
        suggestion({ kind: "operation", index, input, node }),
      ),
    ],
    diagnostics: [],
  };
}

function suggestion(input: {
  kind: AdvisorySuggestion["kind"];
  index: number;
  input: AdvisoryInput;
  node: AdvisoryInput["grammar"]["nodes"][number];
}): AdvisorySuggestion {
  const fragment = input.input.fragments.fragments.find(
    (candidate) => candidate.id === input.node.fragment,
  );

  return {
    id: `mock:${input.kind}:${String(input.index + 1)}`,
    kind: input.kind,
    fragment: input.node.fragment,
    node: input.node.id,
    source: fragment?.source ?? input.node.source,
    sourceText: input.node.text,
    confidence: 0.5,
    title: `Candidate ${input.kind}: ${input.node.text}`,
    rationale: "Deterministic mock suggestion used to validate the advisory artifact contract.",
    details: [
      {
        name: "resolve",
        value: input.node.resolve,
      },
    ],
    alternatives: [],
  };
}
