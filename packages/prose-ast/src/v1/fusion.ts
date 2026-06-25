import { parsePtb, isPreterminal, type PtbTree } from "./ptb.js";
import {
  schemaVersion,
  type ProseAstV1Diagnostic,
  type ProseAstV1Document,
  type ProseAstV1Edge,
  type ProseAstV1Node,
  type ProseAstV1Span,
} from "./types.js";

export type RawLinguisticsDocumentInput = {
  readonly raw: {
    readonly sentences: readonly RawLinguisticsSentenceInput[];
  };
  readonly sentenceSourceMap: readonly RawLinguisticsSentenceSourceInput[];
  readonly source: {
    readonly lineCount: number;
    readonly path: string;
  };
};

export type RawLinguisticsSentenceInput = {
  readonly constituency: {
    readonly format: "ptb";
    readonly parse: string;
  } | null;
  readonly diagnostics: readonly RawDiagnosticInput[];
  readonly id: string;
  readonly text: string;
  readonly tokens: readonly RawTokenInput[];
};

export type RawTokenInput = {
  readonly deprel: string;
  readonly head: number | null;
  readonly index: number;
  readonly lemma: string;
  readonly morph: Record<string, string>;
  readonly pos: string;
  readonly span: ProseAstV1Span;
  readonly tag: string;
  readonly text: string;
};

export type RawDiagnosticInput = {
  readonly code: string;
  readonly message: string;
  readonly severity: "info" | "warn" | "error";
};

export type RawLinguisticsSentenceSourceInput = {
  readonly headingPath: readonly string[];
  readonly id: string;
  readonly index: number;
  readonly markdownKind: string;
  readonly sourceRanges?: readonly ProseAstV1Span[] | undefined;
  readonly span: ProseAstV1Span | null;
  readonly text: string;
};

export type GoldSentenceInput = ProseAstV1Node;

export type FusionAssessment = {
  readonly aligned: boolean;
  readonly diagnostics: readonly ProseAstV1Diagnostic[];
  readonly matched: boolean;
};

type TokenBuild = {
  readonly index: number;
  readonly node: ProseAstV1Node;
};

type BuildState = {
  readonly gold: GoldIndex | undefined;
  readonly sentence: RawLinguisticsSentenceInput;
  readonly source: RawLinguisticsSentenceSourceInput;
  readonly tokenIndex: number;
};

type BuildResult = {
  readonly node: ProseAstV1Node;
  readonly state: BuildState;
};

type PhraseFunctionInput = {
  readonly cat: string;
  readonly endTokenIndex: number;
  readonly sentence: RawLinguisticsSentenceInput;
  readonly startTokenIndex: number;
};

type GoldIndex = {
  readonly phrases: readonly GoldPhrase[];
  readonly tokenAlignments: readonly TokenAlignment[];
  readonly tokens: readonly GoldToken[];
};

type GoldPhrase = {
  readonly cat: string;
  readonly span: ProseAstV1Span | null;
};

type GoldToken = {
  readonly node: ProseAstV1Node;
  readonly ordinal: number;
};

type TokenAlignment = {
  readonly engine: RawTokenInput;
  readonly engineOrdinal: number;
  readonly gold: GoldToken | undefined;
  readonly kind: "aligned" | "misaligned";
};

const fullConfidence = 1;
const flaggedConfidence = 0.5;

export function fromRawLinguisticsDocument(input: {
  readonly document: RawLinguisticsDocumentInput;
  readonly gold?: readonly GoldSentenceInput[] | undefined;
}): ProseAstV1Document {
  const sentences = input.document.raw.sentences.map((sentence, index) =>
    sentenceNode({
      gold: input.gold?.[index],
      sentence,
      source: sentenceSource({
        document: input.document,
        index,
        sentence,
      }),
    }),
  );

  return {
    schemaVersion,
    source: input.document.source,
    root: {
      kind: "Document",
      text: sentences.map((sentence) => sentence.text).join("\n"),
      span: documentSpan(sentences),
      attrs: {},
      edges: sentences.map((node) => edge("sentence", node)),
      diagnostics: [],
      confidence: fullConfidence,
      provenance: "grammar",
    },
  };
}

export function tokenAssessment(input: {
  readonly engine: RawTokenInput;
  readonly engineHead: string | null;
  readonly gold: ProseAstV1Node | undefined;
  readonly aligned: boolean;
}): FusionAssessment {
  if (input.gold === undefined) {
    return {
      aligned: true,
      diagnostics: [],
      matched: true,
    };
  }

  if (!input.aligned) {
    return {
      aligned: false,
      diagnostics: [
        diagnostic({
          code: "token-misalignment",
          message: `Token "${input.engine.text}" does not align one-to-one with the gold tokenization.`,
          span: input.engine.span,
        }),
      ],
      matched: false,
    };
  }

  const diagnostics = tokenMismatchDiagnostics({
    engine: input.engine,
    engineHead: input.engineHead,
    gold: input.gold,
  });

  return {
    aligned: true,
    diagnostics,
    matched: diagnostics.length === 0,
  };
}

function sentenceNode(input: {
  readonly gold: GoldSentenceInput | undefined;
  readonly sentence: RawLinguisticsSentenceInput;
  readonly source: RawLinguisticsSentenceSourceInput;
}): ProseAstV1Node {
  const gold =
    input.gold === undefined
      ? undefined
      : withTokenAlignments({
          gold: goldIndex(input.gold),
          tokens: input.sentence.tokens,
        });
  const child =
    input.sentence.constituency?.format === "ptb"
      ? phraseFromPtb({
          gold,
          source: input.source,
          state: {
            gold,
            sentence: input.sentence,
            source: input.source,
            tokenIndex: 0,
          },
          tree: parsePtb(input.sentence.constituency.parse),
        }).node
      : directTokenPhrase({
          gold,
          sentence: input.sentence,
          source: input.source,
        });

  const diagnostics = input.sentence.diagnostics.map((item) =>
    diagnostic({
      code: item.code,
      message: item.message,
      severity: item.severity,
      span: input.source.span ?? undefined,
    }),
  );

  return {
    id: input.source.id,
    kind: "Sentence",
    text: input.sentence.text,
    span: input.source.span,
    ...(input.source.sourceRanges === undefined ? {} : { sourceRanges: input.source.sourceRanges }),
    attrs: {
      cat: child.attrs["cat"] ?? null,
      headingPath: input.source.headingPath,
      index: input.source.index,
      markdownKind: input.source.markdownKind,
    },
    edges: [edge("child", child)],
    diagnostics,
    confidence: confidenceFor(diagnostics),
    provenance: "grammar",
  };
}

function phraseFromPtb(input: {
  readonly gold: GoldIndex | undefined;
  readonly source: RawLinguisticsSentenceSourceInput;
  readonly state: BuildState;
  readonly tree: PtbTree;
}): BuildResult {
  if (isPreterminal(input.tree)) {
    return tokenBuild(input.state);
  }

  const childResult = input.tree.children.reduce<{
    readonly nodes: readonly ProseAstV1Node[];
    readonly state: BuildState;
  }>(
    (current, child) => {
      if (typeof child === "string") {
        return current;
      }

      const result = phraseFromPtb({
        gold: input.gold,
        source: input.source,
        state: current.state,
        tree: child,
      });

      return {
        nodes: [...current.nodes, result.node],
        state: result.state,
      };
    },
    {
      nodes: [],
      state: input.state,
    },
  );
  const span = nodeSpan(childResult.nodes);
  const func = phraseFunction({
    cat: input.tree.cat,
    endTokenIndex: childResult.state.tokenIndex,
    sentence: input.state.sentence,
    startTokenIndex: input.state.tokenIndex,
  });
  const assessment = phraseAssessment({
    cat: input.tree.cat,
    func,
    gold: input.gold,
    span,
  });

  return {
    node: {
      kind: "Phrase",
      text: textForSpan({
        source: input.source,
        span,
      }),
      span,
      attrs: {
        cat: input.tree.cat,
        ...(func === null ? {} : { func }),
      },
      edges: childResult.nodes.map((node) => edge("child", node)),
      diagnostics: assessment.diagnostics,
      confidence: confidenceFor(assessment.diagnostics),
      provenance: "grammar",
    },
    state: childResult.state,
  };
}

function directTokenPhrase(input: {
  readonly gold: GoldIndex | undefined;
  readonly sentence: RawLinguisticsSentenceInput;
  readonly source: RawLinguisticsSentenceSourceInput;
}): ProseAstV1Node {
  const nodes = input.sentence.tokens.map(
    (token, tokenIndex) =>
      tokenNode({
        gold: input.gold,
        source: input.source,
        token,
        tokenIndex,
      }).node,
  );
  const span = nodeSpan(nodes);
  const diagnostics = [
    diagnostic({
      code: "constituency-missing",
      message: "No constituency parse was available for this sentence.",
      span: input.source.span ?? undefined,
    }),
  ];

  return {
    kind: "Phrase",
    text: textForSpan({ source: input.source, span }),
    span,
    attrs: {
      cat: "FRAG",
    },
    edges: nodes.map((node) => edge("child", node)),
    diagnostics,
    confidence: confidenceFor(diagnostics),
    provenance: "grammar",
  };
}

function tokenBuild(state: BuildState): BuildResult {
  const result = tokenNode({
    gold: state.gold,
    source: state.source,
    token: state.sentence.tokens[state.tokenIndex],
    tokenIndex: state.tokenIndex,
  });

  return {
    node: result.node,
    state: {
      ...state,
      tokenIndex: state.tokenIndex + 1,
    },
  };
}

function tokenNode(input: {
  readonly gold: GoldIndex | undefined;
  readonly source: RawLinguisticsSentenceSourceInput;
  readonly token: RawTokenInput | undefined;
  readonly tokenIndex: number;
}): TokenBuild {
  if (input.token === undefined) {
    return {
      index: input.tokenIndex,
      node: missingTokenNode(input),
    };
  }

  const alignment = input.gold?.tokenAlignments.find(
    (item) => item.engineOrdinal === input.tokenIndex,
  );
  const head = headId({
    gold: input.gold,
    token: input.token,
  });
  const span = sourceSpan({
    source: input.source,
    span: input.token.span,
  });
  const assessment = tokenAssessment({
    aligned: alignment?.kind === "aligned",
    engine: {
      ...input.token,
      deprel: normalizedDeprel(input.token.deprel),
      span,
    },
    engineHead: head,
    gold: alignment?.gold?.node,
  });

  return {
    index: input.tokenIndex,
    node: {
      id:
        alignment?.kind === "aligned" && alignment.gold !== undefined
          ? idFor(alignment.gold.node)
          : tokenId(input.tokenIndex),
      kind: "Token",
      text: input.token.text,
      span,
      attrs: {
        deprel: normalizedDeprel(input.token.deprel),
        head,
        lemma: input.token.lemma,
        morph: input.token.morph,
        pos: input.token.pos,
        tag: input.token.tag,
      },
      edges: [],
      diagnostics: assessment.diagnostics,
      confidence: confidenceFor(assessment.diagnostics),
      provenance: "grammar",
    },
  };
}

function missingTokenNode(input: {
  readonly source: RawLinguisticsSentenceSourceInput;
  readonly tokenIndex: number;
}): ProseAstV1Node {
  const diagnostics = [
    diagnostic({
      code: "token-missing",
      message: `The constituency parse contains more leaves than raw tokens at index ${String(input.tokenIndex)}.`,
      span: input.source.span ?? undefined,
    }),
  ];

  return {
    id: tokenId(input.tokenIndex),
    kind: "Token",
    text: "",
    span: input.source.span,
    attrs: {},
    edges: [],
    diagnostics,
    confidence: confidenceFor(diagnostics),
    provenance: "grammar",
  };
}

function phraseAssessment(input: {
  readonly cat: string;
  readonly func: string | null;
  readonly gold: GoldIndex | undefined;
  readonly span: ProseAstV1Span | null;
}): FusionAssessment {
  if (input.gold === undefined) {
    return {
      aligned: true,
      diagnostics: [],
      matched: true,
    };
  }

  const cats = categoryCandidates({ cat: input.cat, func: input.func });
  const matched = input.gold.phrases.some(
    (phrase) => cats.includes(phrase.cat) && sameSpan(phrase.span, input.span),
  );

  return matched
    ? {
        aligned: true,
        diagnostics: [],
        matched: true,
      }
    : {
        aligned: false,
        diagnostics: [
          diagnostic({
            code: "phrase-mismatch",
            message: `No gold phrase matched category ${cats.join(" or ")} at this span.`,
            span: input.span ?? undefined,
          }),
        ],
        matched: false,
      };
}

function tokenMismatchDiagnostics(input: {
  readonly engine: RawTokenInput;
  readonly engineHead: string | null;
  readonly gold: ProseAstV1Node;
}): readonly ProseAstV1Diagnostic[] {
  const checks = [
    mismatch({
      actual: input.engine.pos,
      code: "pos-mismatch",
      expected: stringAttr(input.gold, "pos"),
      label: "UPOS",
      span: input.engine.span,
    }),
    mismatch({
      actual: input.engine.tag,
      code: "tag-mismatch",
      expected: stringAttr(input.gold, "tag"),
      label: "tag",
      span: input.engine.span,
    }),
    mismatch({
      actual: input.engine.lemma,
      code: "lemma-mismatch",
      expected: stringAttr(input.gold, "lemma"),
      label: "lemma",
      span: input.engine.span,
    }),
    mismatch({
      actual: normalizedDeprel(input.engine.deprel),
      code: "deprel-mismatch",
      expected: stringAttr(input.gold, "deprel"),
      label: "deprel",
      span: input.engine.span,
    }),
    mismatch({
      actual: input.engineHead,
      code: "head-mismatch",
      expected: headAttr(input.gold),
      label: "head",
      span: input.engine.span,
    }),
    morphMismatch({
      actual: input.engine.morph,
      expected: morphAttr(input.gold),
      span: input.engine.span,
    }),
  ];

  return checks.flatMap((item) => (item === undefined ? [] : [item]));
}

function mismatch(input: {
  readonly actual: string | null;
  readonly code: string;
  readonly expected: string | null;
  readonly label: string;
  readonly span: ProseAstV1Span;
}): ProseAstV1Diagnostic | undefined {
  return input.actual === input.expected
    ? undefined
    : diagnostic({
        code: input.code,
        message: `${input.label} mismatch: expected ${JSON.stringify(input.expected)}, got ${JSON.stringify(input.actual)}.`,
        span: input.span,
      });
}

function morphMismatch(input: {
  readonly actual: Record<string, string>;
  readonly expected: Record<string, string>;
  readonly span: ProseAstV1Span;
}): ProseAstV1Diagnostic | undefined {
  return sameJson(input.actual, input.expected)
    ? undefined
    : diagnostic({
        code: "morph-mismatch",
        message: `morph mismatch: expected ${JSON.stringify(input.expected)}, got ${JSON.stringify(input.actual)}.`,
        span: input.span,
      });
}

function goldIndex(sentence: GoldSentenceInput): GoldIndex {
  const tokens = tokenNodes(sentence).map((node, ordinal) => ({ node, ordinal }));

  return {
    phrases: phraseNodes(sentence).map((node) => ({
      cat: effectiveNodeCategory(node),
      span: node.span,
    })),
    tokenAlignments: [],
    tokens,
  };
}

export function withTokenAlignments(input: {
  readonly gold: GoldIndex;
  readonly tokens: readonly RawTokenInput[];
}): GoldIndex {
  return {
    ...input.gold,
    tokenAlignments: input.tokens.map((token, engineOrdinal) =>
      tokenAlignment({
        engineOrdinal,
        gold: input.gold.tokens,
        token,
        tokens: input.tokens,
      }),
    ),
  };
}

function tokenAlignment(input: {
  readonly engineOrdinal: number;
  readonly gold: readonly GoldToken[];
  readonly token: RawTokenInput;
  readonly tokens: readonly RawTokenInput[];
}): TokenAlignment {
  const overlappingGold = input.gold.filter((gold) =>
    overlaps(input.token.span, requireSpan(gold.node)),
  );
  const overlappingEngine = input.tokens.filter((token) =>
    overlappingGold.some((gold) => overlaps(token.span, requireSpan(gold.node))),
  );
  const [gold] = overlappingGold;

  return overlappingGold.length === 1 && overlappingEngine.length === 1 && gold !== undefined
    ? {
        engine: input.token,
        engineOrdinal: input.engineOrdinal,
        gold,
        kind: "aligned",
      }
    : {
        engine: input.token,
        engineOrdinal: input.engineOrdinal,
        gold,
        kind: "misaligned",
      };
}

function tokenNodes(node: ProseAstV1Node): readonly ProseAstV1Node[] {
  return [
    ...(node.kind === "Token" ? [node] : []),
    ...edgesFor(node).flatMap((item) => tokenNodes(item.node)),
  ];
}

function phraseNodes(node: ProseAstV1Node): readonly ProseAstV1Node[] {
  return [
    ...(node.kind === "Phrase" ? [node] : []),
    ...edgesFor(node).flatMap((item) => phraseNodes(item.node)),
  ];
}

function phraseFunction(input: PhraseFunctionInput): string | null {
  const head = phraseHeadToken(input);

  if (head === undefined) {
    return null;
  }

  const deprel = normalizedDeprel(head.deprel);

  if (["nsubj", "csubj"].includes(baseDeprel(deprel))) {
    return "SBJ";
  }

  if (deprel === "advcl" && ["S", "SBAR"].includes(baseCategory(input.cat))) {
    return "ADV";
  }

  if (temporalPhrase({ ...input, head })) {
    return "TMP";
  }

  if (predicateCategory(input.cat)) {
    if (deprel === "xcomp" || copDependent(input.sentence.tokens, head.index)) {
      return "PRD";
    }
  }

  if (baseCategory(input.cat) === "PP" && ["nmod", "obl"].includes(baseDeprel(deprel))) {
    const prep = caseLemma({ head, sentence: input.sentence });

    if (prep !== null && directionalPrepositions.has(prep)) {
      return "DIR";
    }

    if (prep !== null && locativePrepositions.has(prep)) {
      return "LOC";
    }
  }

  return null;
}

function temporalPhrase(input: PhraseFunctionInput & { readonly head: RawTokenInput }): boolean {
  const deprel = normalizedDeprel(input.head.deprel);
  const cat = baseCategory(input.cat);

  if (["obl:tmod", "nmod:tmod"].includes(deprel)) {
    return cat === "PP" || cat === "NP" || cat === "ADVP";
  }

  return (cat === "ADVP" || cat === "NP" || cat === "PP") && temporalToken(input.head);
}

function phraseHeadToken(input: PhraseFunctionInput): RawTokenInput | undefined {
  const tokens = input.sentence.tokens.slice(input.startTokenIndex, input.endTokenIndex);
  const candidates = tokens.filter(
    (token) =>
      token.pos !== "PUNCT" &&
      (token.head === null ||
        token.head < input.startTokenIndex ||
        token.head >= input.endTokenIndex),
  );

  return candidates[0];
}

function temporalToken(token: RawTokenInput): boolean {
  return (
    ["NOUN", "PROPN", "ADV"].includes(token.pos) && temporalLemmas.has(token.lemma.toLowerCase())
  );
}

function predicateCategory(cat: string): boolean {
  return ["ADJP", "NP", "PP"].includes(baseCategory(cat));
}

function copDependent(tokens: readonly RawTokenInput[], headIndex: number): boolean {
  return tokens.some(
    (token) => token.head === headIndex && normalizedDeprel(token.deprel) === "cop",
  );
}

function caseLemma(input: {
  readonly head: RawTokenInput;
  readonly sentence: RawLinguisticsSentenceInput;
}): string | null {
  return (
    input.sentence.tokens
      .find((token) => token.head === input.head.index && normalizedDeprel(token.deprel) === "case")
      ?.lemma.toLowerCase() ?? null
  );
}

function baseDeprel(value: string): string {
  return value.split(":")[0] ?? value;
}

const temporalLemmas = new Set([
  "afterwards",
  "again",
  "ahead",
  "already",
  "always",
  "afternoon",
  "age",
  "before",
  "century",
  "constantly",
  "continually",
  "currently",
  "day",
  "early",
  "evening",
  "eventually",
  "ever",
  "finally",
  "first",
  "forever",
  "hour",
  "immediately",
  "long",
  "minute",
  "moment",
  "month",
  "morning",
  "never",
  "night",
  "now",
  "often",
  "once",
  "originally",
  "overnight",
  "period",
  "recently",
  "season",
  "second",
  "summer",
  "sometimes",
  "soon",
  "still",
  "then",
  "time",
  "today",
  "tomorrow",
  "tonight",
  "usually",
  "week",
  "winter",
  "year",
  "yet",
  "yesterday",
]);

const locativePrepositions = new Set([
  "aboard",
  "above",
  "alongside",
  "amid",
  "among",
  "around",
  "at",
  "behind",
  "below",
  "beneath",
  "beside",
  "between",
  "by",
  "in",
  "inside",
  "near",
  "on",
  "outside",
  "over",
  "under",
  "within",
]);

const directionalPrepositions = new Set([
  "across",
  "along",
  "away",
  "down",
  "from",
  "into",
  "off",
  "onto",
  "out",
  "through",
  "to",
  "toward",
  "towards",
  "up",
]);

function edgesFor(node: ProseAstV1Node): readonly ProseAstV1Edge[] {
  return node.edges ?? [];
}

function headId(input: {
  readonly gold: GoldIndex | undefined;
  readonly token: RawTokenInput;
}): string | null {
  if (input.token.head === null) {
    return null;
  }

  const alignment = input.gold?.tokenAlignments.find(
    (item) => item.engineOrdinal === input.token.head,
  );

  return alignment?.kind === "aligned" && alignment.gold !== undefined
    ? idFor(alignment.gold.node)
    : tokenId(input.token.head);
}

function idFor(node: ProseAstV1Node): string {
  return node.id ?? "";
}

function effectiveNodeCategory(node: ProseAstV1Node): string {
  return effectiveCategory({
    cat: stringAttr(node, "cat") ?? "",
    func: stringAttr(node, "func"),
  });
}

function effectiveCategory(input: { readonly cat: string; readonly func: string | null }): string {
  return input.func === null ? input.cat : `${input.cat}-${input.func}`;
}

function categoryCandidates(input: {
  readonly cat: string;
  readonly func: string | null;
}): readonly string[] {
  const effective = effectiveCategory(input);

  return effective === input.cat ? [input.cat] : [effective, input.cat];
}

function baseCategory(value: string): string {
  return value.split("-")[0] ?? value;
}

function tokenId(index: number): string {
  return `t${String(index + 1)}`;
}

function sourceSpan(input: {
  readonly source: RawLinguisticsSentenceSourceInput;
  readonly span: ProseAstV1Span;
}): ProseAstV1Span {
  const { sourceRanges } = input.source;

  if (sourceRanges === undefined) {
    return input.source.span === null
      ? input.span
      : {
          start: input.source.span.start + input.span.start,
          end: input.source.span.start + input.span.end,
        };
  }

  const start = sourceRanges[input.span.start];
  const end = sourceRanges[input.span.end - 1];

  return start === undefined || end === undefined
    ? (input.source.span ?? input.span)
    : {
        start: start.start,
        end: end.end,
      };
}

function nodeSpan(nodes: readonly ProseAstV1Node[]): ProseAstV1Span | null {
  const spans = nodes.flatMap((node) => (node.span === null ? [] : [node.span]));

  return spans.length === 0
    ? null
    : {
        start: Math.min(...spans.map((span) => span.start)),
        end: Math.max(...spans.map((span) => span.end)),
      };
}

function documentSpan(nodes: readonly ProseAstV1Node[]): ProseAstV1Span | null {
  return nodeSpan(nodes);
}

function sentenceSource(input: {
  readonly document: RawLinguisticsDocumentInput;
  readonly index: number;
  readonly sentence: RawLinguisticsSentenceInput;
}): RawLinguisticsSentenceSourceInput {
  return (
    input.document.sentenceSourceMap.find((source) => source.id === input.sentence.id) ??
    input.document.sentenceSourceMap[input.index] ?? {
      headingPath: [],
      id: input.sentence.id,
      index: input.index,
      markdownKind: "statement",
      span: {
        start: 0,
        end: input.sentence.text.length,
      },
      text: input.sentence.text,
    }
  );
}

function textForSpan(input: {
  readonly source: RawLinguisticsSentenceSourceInput;
  readonly span: ProseAstV1Span | null;
}): string {
  if (input.span === null || input.source.span === null) {
    return "";
  }

  const relativeStart = Math.max(0, input.span.start - input.source.span.start);
  const relativeEnd = Math.max(relativeStart, input.span.end - input.source.span.start);

  return input.source.text.slice(relativeStart, relativeEnd);
}

function confidenceFor(diagnostics: readonly ProseAstV1Diagnostic[]): number {
  return diagnostics.length === 0 ? fullConfidence : flaggedConfidence;
}

function diagnostic(input: {
  readonly code: string;
  readonly message: string;
  readonly severity?: "info" | "warn" | "error" | undefined;
  readonly span?: ProseAstV1Span | undefined;
}): ProseAstV1Diagnostic {
  return {
    code: input.code,
    message: input.message,
    severity: input.severity ?? "warn",
    ...(input.span === undefined ? {} : { span: input.span }),
  };
}

function edge(rel: "child" | "sentence", node: ProseAstV1Node): ProseAstV1Edge {
  return { rel, node };
}

function normalizedDeprel(value: string): string {
  return value === "ROOT" ? "root" : value;
}

function sameSpan(left: ProseAstV1Span | null, right: ProseAstV1Span | null): boolean {
  return left?.start === right?.start && left?.end === right?.end;
}

function overlaps(left: ProseAstV1Span, right: ProseAstV1Span): boolean {
  return left.start < right.end && right.start < left.end;
}

function requireSpan(node: ProseAstV1Node): ProseAstV1Span {
  return node.span ?? { start: 0, end: 0 };
}

function stringAttr(node: ProseAstV1Node, key: string): string | null {
  const value = node.attrs[key];

  return typeof value === "string" ? value : null;
}

function headAttr(node: ProseAstV1Node): string | null {
  const value = node.attrs["head"];

  return typeof value === "string" || value === null ? value : null;
}

function morphAttr(node: ProseAstV1Node): Record<string, string> {
  const value = node.attrs["morph"];

  return isStringRecord(value) ? value : {};
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((item) => typeof item === "string")
  );
}

function sameJson(left: unknown, right: unknown): boolean {
  return (
    JSON.stringify(left, Object.keys({ ...objectFor(left), ...objectFor(right) }).sort()) ===
    JSON.stringify(right, Object.keys({ ...objectFor(left), ...objectFor(right) }).sort())
  );
}

function objectFor(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {};
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
