import { take } from "ramda";

import type { SourceFragment } from "@aaw/aaw/fragments/types";
import type { GrammarEdge, GrammarNode } from "@aaw/aaw/grammar/types";
import type { OperationDefinition } from "@aaw/aaw/operations/types";
import { vocabulary as operationVocabulary } from "@aaw/aaw/operations/vocabulary";
import type { TermEntry } from "@aaw/aaw/terms/types";
import type { SourceReference } from "@aaw/core/source/types";

import type { AdvisoryInput } from "./types.js";

type Prompt = {
  readonly developer: string;
  readonly user: string;
};

type PromptFragment = {
  readonly id: string;
  readonly kind: string;
  readonly role: string;
  readonly text: string;
  readonly headingPath: readonly string[];
  readonly source: SourceReference;
};

type PromptNode = {
  readonly id: string;
  readonly kind: string;
  readonly text: string;
  readonly fragment: string;
  readonly parent: string;
  readonly resolve: string;
  readonly meta: unknown;
};

type PromptEdge = {
  readonly id: string;
  readonly kind: string;
  readonly from: string;
  readonly to: string;
};

type PromptTerm = {
  readonly id: string;
  readonly term: string;
  readonly aliases: readonly string[];
};

type PromptOperation = {
  readonly id: string;
  readonly category: string;
  readonly forms: readonly string[];
  readonly partialGroup: string;
};

type BuildOptions = {
  readonly alternatives?: number;
  readonly glossary?: number;
  readonly operations?: number;
  readonly suggestions?: number;
  readonly terms?: number;
};

type Limits = {
  readonly alternatives: number;
  readonly glossary: number;
  readonly operations: number;
  readonly suggestions: number;
  readonly terms: number;
};

export function build(input: AdvisoryInput, options: BuildOptions = {}): Prompt {
  const promptLimits = limits(options);

  return {
    developer: [
      "You are an advisory linguistic analyst for Abandon All Words.",
      "Return only the requested JSON artifact.",
      "Do not create or mutate canonical intents.",
      "Use the deterministic fragments and grammar graph as evidence, but challenge them when prose suggests missing meaning.",
      "Treat Given, When, and Then as ordinary words when they appear, not as required syntax.",
      "Suggest glossary matches, operation meanings, dependency hints, ambiguity, authoring issues, and likely intent directions.",
      "For term suggestions, select termId only from the provided termIndex ids.",
      "If no termIndex id matches, omit termId instead of inventing one.",
      "For operation suggestions, select operationId only from the provided operationVocabulary ids.",
      "If no operationVocabulary id matches, omit operationId instead of inventing one.",
      "Prefer source-backed suggestions with concise rationale and alternatives.",
      `Return at most ${String(promptLimits.suggestions)} suggestions.`,
      `Return at most ${String(promptLimits.alternatives)} alternatives per suggestion.`,
      "Confidence values must be decimals from 0 to 1; never return percentages.",
    ].join("\n"),
    user: JSON.stringify(payload({ input, limits: promptLimits }), null, 2),
  };
}

function limits(options: BuildOptions): Limits {
  return {
    alternatives: options.alternatives ?? 2,
    glossary: options.glossary ?? 80,
    operations: options.operations ?? 80,
    suggestions: options.suggestions ?? 8,
    terms: options.terms ?? 120,
  };
}

function payload(value: { readonly input: AdvisoryInput; readonly limits: Limits }) {
  return {
    task: "Analyze this Human Spec and return advisory suggestions for later deterministic resolution.",
    constraints: [
      "Suggestions are advisory only.",
      "Canonical kinds are setup, action, assertion, capture, and wait.",
      "Do not include selectors, endpoints, Playwright commands, MSW handlers, or runtime resources.",
      "Use fragment ids and grammar node ids from this payload whenever possible.",
      "If a suggestion is not tied to one grammar node, set node to an empty string.",
      "For term suggestions, set termId only when one of the termIndex ids matches.",
      "Never create new termId values. Omit termId when unsure.",
      "For operation suggestions, set operationId only when one of the operationVocabulary ids matches.",
      "Never create new operationId values. Omit operationId when unsure.",
      `Return at most ${String(value.limits.suggestions)} suggestions.`,
      `Return at most ${String(value.limits.alternatives)} alternatives per suggestion.`,
      "Confidence values must be decimals from 0 to 1; 0.82 is valid, 82 and 82% are invalid.",
    ],
    focus: value.input.focus ?? "",
    source: value.input.fragments.source,
    fragments: value.input.fragments.fragments.map(fragment),
    grammar: {
      nodes: value.input.grammar.nodes.map(node),
      edges: value.input.grammar.edges.map(edge),
    },
    termIndex: take(value.limits.terms, value.input.terms?.entries ?? []).map(term),
    operationVocabulary: take(value.limits.operations, operationVocabulary).map(operation),
    glossary: take(
      value.limits.glossary,
      value.input.glossary.flatMap((artifact) => artifact.fragments.map(fragment)),
    ),
  };
}

function operation(value: OperationDefinition): PromptOperation {
  return {
    id: value.id,
    category: value.category,
    forms: value.forms,
    partialGroup: value.partialGroup,
  };
}

function term(value: TermEntry): PromptTerm {
  return {
    id: value.id,
    term: value.term,
    aliases: value.aliases,
  };
}

function fragment(value: SourceFragment): PromptFragment {
  return {
    id: value.id,
    kind: value.kind,
    role: value.role ?? "",
    text: value.text,
    headingPath: value.headingPath,
    source: compactSource(value.source),
  };
}

function node(value: GrammarNode): PromptNode {
  return {
    id: value.id,
    kind: value.kind,
    text: value.text,
    fragment: value.fragment,
    parent: value.parent ?? "",
    resolve: value.resolve,
    meta: value.meta ?? {},
  };
}

function edge(value: GrammarEdge): PromptEdge {
  return {
    id: value.id,
    kind: value.kind,
    from: value.from,
    to: value.to,
  };
}

function compactSource(value: SourceReference): SourceReference {
  return {
    text: value.text,
    anchor: {
      path: value.anchor.path,
      start: {
        line: value.anchor.start.line,
        column: value.anchor.start.column,
      },
      end: {
        line: value.anchor.end.line,
        column: value.anchor.end.column,
      },
    },
  };
}
