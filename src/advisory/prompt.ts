import { take } from "lodash-es";

import type { SourceFragment } from "../fragments/types.js";
import type { GrammarEdge, GrammarNode } from "../grammar/types.js";
import type { SourceReference } from "../source/types.js";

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

export function build(input: AdvisoryInput): Prompt {
  return {
    developer: [
      "You are an advisory linguistic analyst for Abandon All Words.",
      "Return only the requested JSON artifact.",
      "Do not create or mutate canonical intents.",
      "Use the deterministic fragments and grammar graph as evidence, but challenge them when prose suggests missing meaning.",
      "Treat Given, When, and Then as ordinary words when they appear, not as required syntax.",
      "Suggest glossary matches, operation meanings, dependency hints, ambiguity, authoring issues, and likely intent directions.",
      "Prefer source-backed suggestions with concise rationale and alternatives.",
    ].join("\n"),
    user: JSON.stringify(payload(input), null, 2),
  };
}

function payload(input: AdvisoryInput) {
  return {
    task: "Analyze this Human Spec and return advisory suggestions for later deterministic resolution.",
    constraints: [
      "Suggestions are advisory only.",
      "Canonical kinds are setup, action, assertion, capture, and wait.",
      "Do not include selectors, endpoints, Playwright commands, MSW handlers, or runtime resources.",
      "Use fragment ids and grammar node ids from this payload whenever possible.",
      "If a suggestion is not tied to one grammar node, set node to an empty string.",
    ],
    focus: input.focus ?? "",
    source: input.fragments.source,
    fragments: input.fragments.fragments.map(fragment),
    grammar: {
      nodes: input.grammar.nodes.map(node),
      edges: input.grammar.edges.map(edge),
    },
    glossary: take(
      input.glossary.flatMap((artifact) => artifact.fragments.map(fragment)),
      80,
    ),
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
