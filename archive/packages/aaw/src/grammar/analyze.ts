import { uniqBy } from "ramda";

import type { FragmentArtifact, SourceFragment } from "@aaw/aaw/fragments/types";
import type { DataRecord } from "@aaw/core/schema/types";

import type { GrammarArtifact, GrammarEdge, GrammarNode, GrammarNodeKind } from "./types.js";

type Graph = {
  readonly nodes: readonly GrammarNode[];
  readonly edges: readonly GrammarEdge[];
};

type Candidate = {
  readonly kind: Extract<GrammarNodeKind, "operation" | "term" | "value">;
  readonly text: string;
  readonly resolve: GrammarNode["resolve"];
  readonly meta: DataRecord;
};

type SentenceInput = {
  readonly fragment: SourceFragment;
  readonly text: string;
  readonly index: number;
};

type SentenceGraph = Graph & {
  readonly sentence: GrammarNode;
};

type OperationDefinition = {
  readonly lemma: string;
  readonly forms: readonly string[];
};

const operations: readonly OperationDefinition[] = [
  { lemma: "appear", forms: ["appear", "appears", "appeared", "appearing"] },
  { lemma: "belong", forms: ["belong", "belongs", "belonged", "belonging"] },
  { lemma: "calculate", forms: ["calculate", "calculates", "calculated", "calculating"] },
  { lemma: "choose", forms: ["choose", "chooses", "chose", "chosen", "choosing"] },
  { lemma: "confirm", forms: ["confirm", "confirms", "confirmed", "confirming"] },
  { lemma: "contain", forms: ["contain", "contains", "contained", "containing"] },
  { lemma: "create", forms: ["create", "creates", "created", "creating"] },
  { lemma: "fill", forms: ["fill", "fills", "filled", "filling"] },
  { lemma: "leave", forms: ["leave", "leaves", "left", "leaving"] },
  { lemma: "open", forms: ["open", "opens", "opened", "opening"] },
  { lemma: "preserve", forms: ["preserve", "preserves", "preserved", "preserving"] },
  { lemma: "provide", forms: ["provide", "provides", "provided", "providing"] },
  { lemma: "remain", forms: ["remain", "remains", "remained", "remaining"] },
  { lemma: "resolve", forms: ["resolve", "resolves", "resolved", "resolving"] },
  { lemma: "save", forms: ["save", "saves", "saved", "saving"] },
  { lemma: "set", forms: ["set", "sets", "setting"] },
  { lemma: "write", forms: ["write", "writes", "wrote", "written", "writing"] },
];

export function analyze(input: FragmentArtifact): GrammarArtifact {
  const graphs = input.fragments.map(fragment);

  return {
    schemaVersion: "grammar/v0",
    fragments: input.fragments,
    nodes: graphs.flatMap((graph) => graph.nodes),
    edges: graphs.flatMap((graph) => graph.edges),
  };
}

function fragment(value: SourceFragment): Graph {
  const root = fragmentNode(value);
  const sentences = split(value.text).map((text, index) =>
    sentence({ fragment: value, text, index }),
  );
  const sentenceNodes = sentences.map((graph) => graph.sentence);

  return {
    nodes: [root, ...sentences.flatMap((graph) => graph.nodes)],
    edges: [
      ...sentenceNodes.map((node) => contains(root, node)),
      ...sentences.flatMap((graph) => graph.edges),
      ...following(sentenceNodes),
    ],
  };
}

function fragmentNode(fragment: SourceFragment): GrammarNode {
  return {
    id: `grammar:${fragment.id}`,
    kind: "fragment",
    source: fragment.source,
    text: fragment.text,
    fragment: fragment.id,
    resolve: "fragment",
    meta: {
      fragmentKind: fragment.kind,
      headingPath: fragment.headingPath,
      ordinal: fragment.ordinal,
      role: fragment.role ?? "",
    },
  };
}

function sentence(input: SentenceInput): SentenceGraph {
  const sentenceNode = {
    id: `${input.fragment.id}:sentence-${String(input.index + 1)}`,
    kind: "sentence",
    source: {
      anchor: input.fragment.source.anchor,
      text: input.text,
    },
    text: input.text,
    fragment: input.fragment.id,
    parent: `grammar:${input.fragment.id}`,
    resolve: "phrase",
  } satisfies GrammarNode;
  const nodes = candidates(input.text).map((candidate, index) =>
    candidateNode({ candidate, sentence: sentenceNode, index }),
  );
  const operationNodes = nodes.filter((node) => node.kind === "operation");
  const leafNodes = nodes.filter((node) => node.kind === "term" || node.kind === "value");

  return {
    sentence: sentenceNode,
    nodes: [sentenceNode, ...nodes],
    edges: [
      ...nodes.map((node) => contains(sentenceNode, node)),
      ...operationNodes.flatMap((operation) =>
        leafNodes.map((leaf) => argument({ operation, leaf })),
      ),
    ],
  };
}

function candidateNode(input: {
  readonly candidate: Candidate;
  readonly sentence: GrammarNode;
  readonly index: number;
}): GrammarNode {
  return {
    id: `${input.sentence.id}:${input.candidate.kind}-${String(input.index + 1)}`,
    kind: input.candidate.kind,
    source: {
      anchor: input.sentence.source.anchor,
      text: input.candidate.text,
    },
    text: input.candidate.text,
    fragment: input.sentence.fragment,
    parent: input.sentence.id,
    resolve: input.candidate.resolve,
    meta: input.candidate.meta,
  };
}

function candidates(text: string): readonly Candidate[] {
  return uniqBy(key, [
    ...operationCandidates(text),
    ...termCandidates(text),
    ...valueCandidates(text),
  ]);
}

function operationCandidates(text: string): readonly Candidate[] {
  return operations.flatMap((operation) =>
    operation.forms.flatMap((form) => operationCandidate({ operation, form, text })),
  );
}

function termCandidates(text: string): readonly Candidate[] {
  return matches(
    /\b(?:[A-Z][A-Za-z0-9]*|DPS|ASA|DF)(?:\s+(?:[A-Z][A-Za-z0-9]*|DPS|ASA|DF))+\b/gu,
    text,
  )
    .map((match) => match[0])
    .filter((term) => !startsWithOperation(term))
    .map((term) => ({
      kind: "term",
      text: term,
      resolve: "leaf",
      meta: {
        words: term.split(/\s+/u),
      },
    }));
}

function valueCandidates(text: string): readonly Candidate[] {
  return [
    ...matches(/"([^"]+)"/gu, text).flatMap(quotedValue),
    ...matches(/\b\d+(?:\.\d+)?(?:\s*[A-Z]{3})?\b/gu, text).map(numericValue),
  ];
}

function split(text: string): readonly string[] {
  return text
    .split(/(?<=[.!?])\s+(?=[A-Z])/u)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}

function following(nodes: readonly GrammarNode[]): readonly GrammarEdge[] {
  return nodes.slice(1).flatMap((node, index) => follows({ from: nodes[index], to: node }));
}

function contains(from: GrammarNode, to: GrammarNode): GrammarEdge {
  return {
    id: `${from.id}:contains:${to.id}`,
    kind: "contains",
    source: to.source,
    from: from.id,
    to: to.id,
  };
}

function argument(input: {
  readonly operation: GrammarNode;
  readonly leaf: GrammarNode;
}): GrammarEdge {
  return {
    id: `${input.operation.id}:argument:${input.leaf.id}`,
    kind: "argument",
    source: input.operation.source,
    from: input.operation.id,
    to: input.leaf.id,
  };
}

function follows(input: {
  readonly from: GrammarNode | undefined;
  readonly to: GrammarNode;
}): readonly GrammarEdge[] {
  return input.from === undefined
    ? []
    : [
        {
          id: `${input.from.id}:follows:${input.to.id}`,
          kind: "follows",
          source: input.to.source,
          from: input.from.id,
          to: input.to.id,
        },
      ];
}

function operationCandidate(input: {
  readonly operation: OperationDefinition;
  readonly form: string;
  readonly text: string;
}): readonly Candidate[] {
  const matched = matchWord({ form: input.form, text: input.text });

  return matched === undefined
    ? []
    : [
        {
          kind: "operation",
          text: matched,
          resolve: "operation",
          meta: {
            lemma: input.operation.lemma,
          },
        },
      ];
}

function quotedValue(match: RegExpMatchArray): readonly Candidate[] {
  return match[1] === undefined
    ? []
    : [
        {
          kind: "value",
          text: match[1],
          resolve: "leaf",
          meta: {
            quoted: true,
          },
        },
      ];
}

function numericValue(match: RegExpMatchArray): Candidate {
  return {
    kind: "value",
    text: match[0],
    resolve: "leaf",
    meta: {
      numeric: true,
    },
  };
}

function key(candidate: Candidate): string {
  return [candidate.kind, candidate.text.toLocaleLowerCase()].join(":");
}

function matches(pattern: RegExp, text: string): readonly RegExpMatchArray[] {
  return Array.from(text.matchAll(pattern));
}

function matchWord(input: { readonly form: string; readonly text: string }): string | undefined {
  return new RegExp(`\\b${input.form}\\b`, "iu").exec(input.text)?.[0];
}

function startsWithOperation(term: string): boolean {
  const first = term.split(/\s+/u)[0]?.toLocaleLowerCase() ?? "";

  return operations.some((operation) => operation.forms.includes(first));
}
