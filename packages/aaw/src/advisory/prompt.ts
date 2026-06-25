import { take } from "lodash-es";

import type { SourceFragment } from "../fragments/types.js";
import type { GrammarEdge, GrammarNode } from "../grammar/types.js";
import type { OperationDefinition } from "../operations/types.js";
import { vocabulary as operationVocabulary } from "../operations/vocabulary.js";
import type { SourceReference } from "@aaw/core/source/types";
import type { TermEntry } from "../terms/types.js";

import type { AdvisoryInput } from "./types.js";

type Prompt = {
  developer: string;
  user: string;
};

type PromptFragment = {
  id: string;
  kind: string;
  role: string;
  text: string;
  headingPath: string[];
  source: SourceReference;
};

type PromptNode = {
  id: string;
  kind: string;
  text: string;
  fragment: string;
  parent: string;
  resolve: string;
  meta: unknown;
};

type PromptEdge = {
  id: string;
  kind: string;
  from: string;
  to: string;
};

type PromptTerm = {
  id: string;
  term: string;
  aliases: string[];
};

type PromptOperation = {
  id: string;
  category: string;
  forms: readonly string[];
  partialGroup: string;
};

type BuildOptions = {
  alternatives?: number;
  glossary?: number;
  operations?: number;
  suggestions?: number;
  terms?: number;
};

type Limits = {
  alternatives: number;
  glossary: number;
  operations: number;
  suggestions: number;
  terms: number;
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

function payload(value: { input: AdvisoryInput; limits: Limits }) {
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
    termIndex: take(value.input.terms?.entries ?? [], value.limits.terms).map(term),
    operationVocabulary: take(operationVocabulary, value.limits.operations).map(operation),
    glossary: take(
      value.input.glossary.flatMap((artifact) => artifact.fragments.map(fragment)),
      value.limits.glossary,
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
