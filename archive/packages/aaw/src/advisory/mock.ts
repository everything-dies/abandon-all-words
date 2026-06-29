import { take } from "ramda";

import { ok } from "@aaw/core/schema/result";

import type {
  AdvisoryArtifact,
  AdvisoryInput,
  AdvisoryProvider,
  AdvisoryProviderMeta,
  AdvisorySuggestion,
} from "./types.js";

const provider: AdvisoryProviderMeta = {
  name: "mock",
  model: "deterministic",
};

export function mock(): AdvisoryProvider {
  return {
    provider,
    suggest: (input) => Promise.resolve(ok(suggest(input))),
  };
}

function suggest(input: AdvisoryInput): AdvisoryArtifact {
  const terms = input.grammar.nodes.filter((node) => node.kind === "term");
  const operations = input.grammar.nodes.filter((node) => node.kind === "operation");

  return {
    schemaVersion: "advisory/v0",
    provider,
    suggestions: [
      ...take(3, terms).map((node, index) => suggestion({ kind: "term", index, input, node })),
      ...take(3, operations).map((node, index) =>
        suggestion({ kind: "operation", index, input, node }),
      ),
    ],
    diagnostics: [],
  };
}

function suggestion(input: {
  readonly kind: AdvisorySuggestion["kind"];
  readonly index: number;
  readonly input: AdvisoryInput;
  readonly node: AdvisoryInput["grammar"]["nodes"][number];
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
