import { sectionize } from "../tree/sectionize.js";
import type { SemanticNode, SourcePoint } from "../tree/types.js";

import {
  schemaVersion,
  type ParseDocumentInput,
  type ParseMappedStatementInput,
  type ParseStatementInput,
  type ProseAst,
  type ProseAstAttrs,
  type ProseAstDiagnostic,
  type ProseAstDocument,
  type ProseAstEdge,
  type ProseAstEdgeRel,
  type ProseAstNode,
  type ProseAstNodeKind,
  type ProseAstSpan,
} from "./types.js";

type TokenKind = "word" | "quoted" | "number" | "punctuation";

type Token = {
  kind: TokenKind;
  text: string;
  lower: string;
  start: number;
  end: number;
};

type ParserState = {
  index: number;
  source: string;
  text: string;
  tokens: Token[];
  mapSpan: (span: ProseAstSpan) => MappedSpan;
};

type MappedSpan = {
  span: ProseAstSpan;
  sourceRanges?: ProseAstSpan[] | undefined;
};

const grammarConfidence = 1;
const failLoudConfidence = 0.25;
const renderedSpans = new WeakMap<ProseAstNode, ProseAstSpan>();

const verbs = new Set(["open", "choose", "activate", "save", "set", "select", "return"]);
const determiners = new Set(["a", "an", "the", "no"]);
const prepositions = new Set([
  "as",
  "for",
  "to",
  "including",
  "of",
  "with",
  "on",
  "in",
  "by",
  "from",
]);

const frameLexicon: Record<string, Partial<Record<string, ProseAstEdgeRel>>> = {
  return: {
    to: "target",
  },
  select: {
    as: "focus",
  },
  set: {
    to: "target",
  },
};

export function parseStatement(input: ParseStatementInput): ProseAst {
  return parseMappedStatement({
    path: input.path ?? "<statement>",
    source: input.text,
    text: input.text,
  });
}

export function fromDocument(input: ParseDocumentInput): ProseAstDocument {
  const semanticTree = sectionize({ document: input });
  const statements = statementNodes(semanticTree.root).map((statement) =>
    parseMappedStatement({
      path: input.path,
      source: input.content,
      sourceSpan: spanFromAnchor(statement),
      text: statement.text,
      textMap: statement.textMap,
    }),
  );

  return {
    schemaVersion,
    source: {
      path: input.path,
      lineCount: semanticTree.source.lineCount,
    },
    statements,
  };
}

export function parseMappedStatement(input: ParseMappedStatementInput): ProseAst {
  const mapSpan = mapper({
    rendered: input.text,
    source: input.source,
    sourceSpan: input.sourceSpan,
    textMap: input.textMap,
  });
  const statement = parseRenderedStatement({
    index: 0,
    mapSpan,
    source: input.source,
    text: input.text,
    tokens: tokenize(input.text),
  });

  return {
    schemaVersion,
    source: {
      path: input.path,
    },
    root: statement,
  };
}

function parseRenderedStatement(state: ParserState): ProseAstNode {
  const text = state.text.trim();
  const leading = state.text.indexOf(text);
  const start = leading === -1 ? 0 : leading;
  const end = start + text.length;
  const baseStatement = node({
    attrs: {},
    confidence: grammarConfidence,
    diagnostics: [],
    edges: [],
    kind: "Statement",
    state,
    renderedSpan: { start, end },
  });
  const clauseEnd = text.endsWith(".") ? end - 1 : end;
  const clauseState = {
    ...state,
    tokens: state.tokens.filter((token) => token.start >= start && token.end <= clauseEnd),
  };
  const first = peek(clauseState);

  if (first === undefined || !verbs.has(first.lower)) {
    return failLoud(baseStatement, unsupportedDiagnostic(text));
  }

  const clause = parseImperativeClause(clauseState);

  if (clause.diagnostics.length > 0) {
    return failLoud(
      {
        ...baseStatement,
        edges: [edge("clause", clause)],
      },
      ...clause.diagnostics,
    );
  }

  return {
    ...baseStatement,
    edges: [edge("clause", clause)],
  };
}

function parseImperativeClause(state: ParserState): ProseAstNode {
  const verbToken = take(state);

  if (verbToken === undefined || !verbs.has(verbToken.lower)) {
    return unsupportedClause(state, state.text);
  }

  const verb = verbToken.lower;
  const edges: ProseAstEdge[] = [
    edge(
      "verb",
      node({
        attrs: {
          lemma: verb,
        },
        confidence: grammarConfidence,
        diagnostics: [],
        edges: [],
        kind: "Verb",
        state,
        renderedSpan: tokenSpan(verbToken),
      }),
    ),
  ];
  const framePreps = new Set(Object.keys(frameLexicon[verb] ?? {}));
  const next = peek(state);

  if (next?.kind === "quoted") {
    edges.push(edge("object", quotedValue(state, takeRequired(state, "quoted value"))));
  } else if (next !== undefined && !prepositions.has(next.lower)) {
    edges.push(edge("object", parseNounPhrase(state, { stopPreps: framePreps })));
  }

  const value = peek(state);
  if (value?.kind === "quoted") {
    edges.push(edge("value", quotedValue(state, takeRequired(state, "quoted value"))));
  }

  edges.push(...parseFramePhrases(state, { stopPreps: framePreps, verb }));

  const extra = peek(state);
  const diagnostics =
    extra === undefined
      ? []
      : [
          {
            severity: "warn" as const,
            code: "prose-ast.unsupported-tail",
            message: `Unsupported Slice 1 tail near "${state.text.slice(extra.start)}".`,
          },
        ];

  return node({
    attrs: {
      mood: "imperative",
      illocution: "act",
      verb,
    },
    confidence: diagnostics.length === 0 ? grammarConfidence : failLoudConfidence,
    diagnostics,
    edges,
    kind: "ImperativeClause",
    state,
    renderedSpan: renderedSpanFromEdges(edges),
  });
}

function parseNounPhrase(
  state: ParserState,
  input: { stopPreps: ReadonlySet<string> },
): ProseAstNode {
  const edges: ProseAstEdge[] = [];
  const attrs: ProseAstAttrs = {};
  const determiner = peek(state);

  if (determiner !== undefined && determiners.has(determiner.lower)) {
    const taken = takeRequired(state, "determiner");
    if (taken.lower === "the") {
      attrs["reference"] = "anaphoric";
    }
    edges.push(
      edge(
        "determiner",
        node({
          attrs: {
            lemma: taken.lower,
            definite: taken.lower === "the",
            negative: taken.lower === "no",
          },
          confidence: grammarConfidence,
          diagnostics: [],
          edges: [],
          kind: "Determiner",
          state,
          renderedSpan: tokenSpan(taken),
        }),
      ),
    );
  }

  const headTokens = takeNounHeadTokens(state);
  const headStart = headTokens[0];

  if (headStart !== undefined && headTokens.length > 0) {
    const headEnd = requireLast(headTokens);
    edges.push(
      edge(
        "head",
        node({
          attrs: {
            lemma: state.text.slice(headStart.start, headEnd.end).toLowerCase(),
          },
          confidence: grammarConfidence,
          diagnostics: [],
          edges: [],
          kind: "Noun",
          state,
          renderedSpan: { start: headStart.start, end: headEnd.end },
        }),
      ),
    );
  }

  edges.push(...parseModifierPhrases(state, input));

  return node({
    attrs,
    confidence: grammarConfidence,
    diagnostics: [],
    edges,
    kind: "NounPhrase",
    state,
    renderedSpan: renderedSpanFromEdges(edges),
  });
}

function parsePrepositionalPhrase(
  state: ParserState,
  input: { stopPreps: ReadonlySet<string> },
): ProseAstNode {
  const prep = takeRequired(state, "preposition");
  const edges: ProseAstEdge[] = [
    edge(
      "head",
      node({
        attrs: {
          lemma: prep.lower,
        },
        confidence: grammarConfidence,
        diagnostics: [],
        edges: [],
        kind: "Preposition",
        state,
        renderedSpan: tokenSpan(prep),
      }),
    ),
  ];
  const object = peek(state);

  if (object?.kind === "quoted") {
    edges.push(edge("object", quotedValue(state, takeRequired(state, "quoted value"))));
  } else if (object !== undefined) {
    edges.push(edge("object", parseNounPhrase(state, input)));
  }

  return node({
    attrs: {
      prep: prep.lower,
    },
    confidence: grammarConfidence,
    diagnostics: [],
    edges,
    kind: "PrepositionalPhrase",
    state,
    renderedSpan: renderedSpanFromEdges(edges),
  });
}

function parseFramePhrases(
  state: ParserState,
  input: { stopPreps: ReadonlySet<string>; verb: string },
): ProseAstEdge[] {
  const next = peek(state);

  if (next === undefined || !prepositions.has(next.lower)) {
    return [];
  }

  const phrase = parsePrepositionalPhrase(state, input);

  return [
    edge(frameRole(input.verb, phrase.attrs["prep"]), phrase),
    ...parseFramePhrases(state, input),
  ];
}

function takeNounHeadTokens(state: ParserState): Token[] {
  const next = peek(state);

  if (next === undefined || !isNounHeadToken(next)) {
    return [];
  }

  return [takeRequired(state, "noun head"), ...takeNounHeadTokens(state)];
}

function parseModifierPhrases(
  state: ParserState,
  input: { stopPreps: ReadonlySet<string> },
): ProseAstEdge[] {
  const next = peek(state);

  if (next === undefined || !isModifierPrep(next, input.stopPreps)) {
    return [];
  }

  return [
    edge("modifier", parsePrepositionalPhrase(state, input)),
    ...parseModifierPhrases(state, input),
  ];
}

function quotedValue(state: ParserState, token: Token): ProseAstNode {
  return node({
    attrs: {
      value: token.text.slice(1, -1),
      quoted: true,
    },
    confidence: grammarConfidence,
    diagnostics: [],
    edges: [],
    kind: "QuotedValue",
    state,
    renderedSpan: tokenSpan(token),
  });
}

function node(input: {
  attrs: ProseAstAttrs;
  confidence: number;
  diagnostics: ProseAstDiagnostic[];
  edges: ProseAstEdge[];
  kind: ProseAstNodeKind;
  renderedSpan: ProseAstSpan;
  state: ParserState;
}): ProseAstNode {
  const mapped = input.state.mapSpan(input.renderedSpan);
  const result: ProseAstNode = {
    kind: input.kind,
    text: input.state.text.slice(input.renderedSpan.start, input.renderedSpan.end),
    span: mapped.span,
    ...(mapped.sourceRanges === undefined ? {} : { sourceRanges: mapped.sourceRanges }),
    attrs: input.attrs,
    edges: input.edges,
    diagnostics: input.diagnostics,
    confidence: input.confidence,
    provenance: "grammar",
  };

  renderedSpans.set(result, input.renderedSpan);

  return result;
}

function unsupportedClause(state: ParserState, text: string): ProseAstNode {
  return node({
    attrs: {},
    confidence: failLoudConfidence,
    diagnostics: [unsupportedDiagnostic(text)],
    edges: [],
    kind: "ImperativeClause",
    state,
    renderedSpan: { start: 0, end: text.length },
  });
}

function failLoud(node: ProseAstNode, ...diagnostics: ProseAstDiagnostic[]): ProseAstNode {
  return {
    ...node,
    confidence: failLoudConfidence,
    diagnostics: diagnostics.length > 0 ? diagnostics : node.diagnostics,
  };
}

function unsupportedDiagnostic(text: string): ProseAstDiagnostic {
  return {
    severity: "warn",
    code: "prose-ast.unsupported-clause-form",
    message: `Unsupported Slice 1 clause form: "${text}".`,
  };
}

function edge(rel: ProseAstEdgeRel, node: ProseAstNode): ProseAstEdge {
  return { rel, node };
}

function frameRole(verb: string, prep: unknown): ProseAstEdgeRel {
  return typeof prep === "string" ? (frameLexicon[verb]?.[prep] ?? "complement") : "complement";
}

function isNounHeadToken(token: Token): boolean {
  return (
    token.kind === "word" &&
    !verbs.has(token.lower) &&
    !determiners.has(token.lower) &&
    !prepositions.has(token.lower)
  );
}

function isModifierPrep(token: Token, stopPreps: ReadonlySet<string>): boolean {
  return prepositions.has(token.lower) && !stopPreps.has(token.lower);
}

function renderedSpanFromEdges(edges: ProseAstEdge[]): ProseAstSpan {
  const spans = edges
    .map((item) => renderedSpans.get(item.node))
    .filter((span): span is ProseAstSpan => span !== undefined);
  const first = spans[0];

  if (first === undefined) {
    return { start: 0, end: 0 };
  }

  return spans.reduce(
    (span, next) => ({
      start: Math.min(span.start, next.start),
      end: Math.max(span.end, next.end),
    }),
    first,
  );
}

function tokenSpan(token: Token): ProseAstSpan {
  return { start: token.start, end: token.end };
}

function mapper(input: {
  rendered: string;
  source: string;
  sourceSpan?: ProseAstSpan | undefined;
  textMap?: SourcePoint[] | undefined;
}): (span: ProseAstSpan) => MappedSpan {
  if (input.textMap === undefined) {
    return (span) => ({ span });
  }

  return (span) => {
    const points = input.textMap?.slice(span.start, span.end) ?? [];
    const offsets = points
      .map((point) => point.offset)
      .filter((offset): offset is number => offset !== undefined);

    if (offsets.length !== span.end - span.start || offsets.length === 0) {
      return { span };
    }

    const previous = input.textMap?.[span.start - 1]?.offset;
    const next = input.textMap?.[span.end]?.offset;
    const first = Math.min(...offsets);
    const last = Math.max(...offsets);
    const start =
      previous === undefined
        ? span.start === 0
          ? (input.sourceSpan?.start ?? first)
          : first
        : Math.min(first, previous + 1);
    const end =
      next === undefined
        ? span.end === input.rendered.length
          ? (input.sourceSpan?.end ?? last + 1)
          : last + 1
        : Math.max(last + 1, next);
    const rendered = input.rendered.slice(span.start, span.end);
    const enclosure = { start, end };
    const sourceRanges = offsets.map((offset) => ({
      start: offset,
      end: offset + 1,
    }));

    return {
      span: enclosure,
      ...(input.source.slice(start, end) === rendered ? {} : { sourceRanges }),
    };
  };
}

function tokenize(text: string): Token[] {
  const expression = /"[^"]*"|[A-Za-z][A-Za-z'-]*|\d+(?:\.\d+)?|[.,;:]/gu;

  return Array.from(text.matchAll(expression), (match) => {
    const value = match[0];

    return {
      kind: tokenKind(value),
      text: value,
      lower: value.toLowerCase(),
      start: match.index,
      end: match.index + value.length,
    };
  });
}

function tokenKind(text: string): TokenKind {
  if (text.startsWith('"')) {
    return "quoted";
  }

  if (/^\d/u.test(text)) {
    return "number";
  }

  if (/^[.,;:]$/u.test(text)) {
    return "punctuation";
  }

  return "word";
}

function statementNodes(node: SemanticNode): SemanticNode[] {
  return [
    ...(node.kind === "statement" || node.kind === "tableCell" ? [node] : []),
    ...node.children.flatMap((child) => statementNodes(child)),
  ];
}

function spanFromAnchor(node: SemanticNode): ProseAstSpan | undefined {
  const start = node.anchor.start.offset;
  const end = node.anchor.end.offset;

  return start === undefined || end === undefined ? undefined : { start, end };
}

function peek(state: ParserState): Token | undefined {
  return state.tokens[state.index];
}

function take(state: ParserState): Token | undefined {
  const token = state.tokens[state.index];
  state.index += 1;
  return token;
}

function takeRequired(state: ParserState, expected: string): Token {
  const token = take(state);

  if (token === undefined) {
    throw new Error(`Expected ${expected}, got end of input.`);
  }

  return token;
}

function requireLast<T>(items: T[]): T {
  const item = items.at(-1);

  if (item === undefined) {
    throw new Error("Expected a non-empty list.");
  }

  return item;
}
