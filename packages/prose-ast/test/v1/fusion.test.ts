import assert from "node:assert/strict";
import test from "node:test";

import { v1 } from "@aaw/prose-ast";
import type { ProseAstV1Node } from "@aaw/prose-ast/v1/index";

void test("fuses PTB constituency and UD token attributes into prose-ast/v1", () => {
  const document = v1.fromRawLinguisticsDocument({
    document: rawDocument({
      parse: "(S (NP (JJ Aesthetic) (NN Appreciation) (CC and) (NNP Spanish) (NNP Art)) (: :))",
      text: "Aesthetic Appreciation and Spanish Art:",
      tokens: [
        token({
          deprel: "amod",
          head: 1,
          lemma: "aesthetic",
          pos: "ADJ",
          span: { start: 0, end: 9 },
          tag: "JJ",
          text: "Aesthetic",
        }),
        token({
          deprel: "root",
          head: null,
          index: 1,
          lemma: "Appreciation",
          pos: "NOUN",
          span: { start: 10, end: 22 },
          tag: "NN",
          text: "Appreciation",
        }),
        token({
          deprel: "cc",
          head: 4,
          index: 2,
          lemma: "and",
          pos: "CCONJ",
          span: { start: 23, end: 26 },
          tag: "CC",
          text: "and",
        }),
        token({
          deprel: "compound",
          head: 4,
          index: 3,
          lemma: "Spanish",
          pos: "PROPN",
          span: { start: 27, end: 34 },
          tag: "NNP",
          text: "Spanish",
        }),
        token({
          deprel: "conj",
          head: 1,
          index: 4,
          lemma: "Art",
          pos: "PROPN",
          span: { start: 35, end: 38 },
          tag: "NNP",
          text: "Art",
        }),
        token({
          deprel: "punct",
          head: 1,
          index: 5,
          lemma: ":",
          pos: "PUNCT",
          span: { start: 38, end: 39 },
          tag: ":",
          text: ":",
        }),
      ],
    }),
  });
  const sentence = firstSentence(document.root);
  const phrases = nodes(sentence, "Phrase");
  const tokens = nodes(sentence, "Token");

  assert.deepEqual(
    phrases.map((node) => node.attrs["cat"]),
    ["S", "NP"],
  );
  assert.deepEqual(
    tokens.map((node) => node.text),
    ["Aesthetic", "Appreciation", "and", "Spanish", "Art", ":"],
  );
  assert.deepEqual(tokens[0]?.attrs, {
    deprel: "amod",
    head: "t2",
    lemma: "aesthetic",
    morph: {},
    pos: "ADJ",
    tag: "JJ",
  });
  assert.equal(sentence.confidence, 1);
  assert.equal(
    tokens.every((node) => node.confidence === 1),
    true,
  );
});

void test("flags gold mismatches instead of emitting confident-wrong tokens", () => {
  const document = v1.fromRawLinguisticsDocument({
    document: rawDocument({
      parse: "(NP (NNP Open) (NNPS Reports) (. .))",
      text: "Open Reports.",
      tokens: [
        token({
          deprel: "compound",
          head: 1,
          lemma: "Open",
          pos: "PROPN",
          span: { start: 0, end: 4 },
          tag: "NNP",
          text: "Open",
        }),
        token({
          deprel: "root",
          head: null,
          index: 1,
          lemma: "Reports",
          pos: "PROPN",
          span: { start: 5, end: 12 },
          tag: "NNPS",
          text: "Reports",
        }),
        token({
          deprel: "punct",
          head: 1,
          index: 2,
          lemma: ".",
          pos: "PUNCT",
          span: { start: 12, end: 13 },
          tag: ".",
          text: ".",
        }),
      ],
    }),
    gold: [openReportsGold()],
  });
  const sentence = firstSentence(document.root);
  const [open] = nodes(sentence, "Token");
  const [phrase] = nodes(sentence, "Phrase");

  assert.equal(open?.confidence, 0.5);
  assert.deepEqual(open?.diagnostics.map((diagnostic) => diagnostic.code).sort(), [
    "deprel-mismatch",
    "head-mismatch",
    "lemma-mismatch",
    "pos-mismatch",
    "tag-mismatch",
  ]);
  assert.equal(phrase?.confidence, 0.5);
  assert.equal(phrase?.diagnostics[0]?.code, "phrase-mismatch");
});

void test("derives constituency function tags from dependency attachments", () => {
  const document = v1.fromRawLinguisticsDocument({
    document: rawDocument({
      parse: "(S (NP (NNS Cats)) (VP (VBP sleep) (PP (IN in) (NNP Berlin))) (. .))",
      text: "Cats sleep in Berlin.",
      tokens: [
        token({
          deprel: "nsubj",
          head: 1,
          lemma: "cat",
          pos: "NOUN",
          span: { start: 0, end: 4 },
          tag: "NNS",
          text: "Cats",
        }),
        token({
          deprel: "root",
          head: null,
          index: 1,
          lemma: "sleep",
          pos: "VERB",
          span: { start: 5, end: 10 },
          tag: "VBP",
          text: "sleep",
        }),
        token({
          deprel: "case",
          head: 3,
          index: 2,
          lemma: "in",
          pos: "ADP",
          span: { start: 11, end: 13 },
          tag: "IN",
          text: "in",
        }),
        token({
          deprel: "obl",
          head: 1,
          index: 3,
          lemma: "Berlin",
          ner: "GPE",
          pos: "PROPN",
          span: { start: 14, end: 20 },
          tag: "NNP",
          text: "Berlin",
        }),
        token({
          deprel: "punct",
          head: 1,
          index: 4,
          lemma: ".",
          pos: "PUNCT",
          span: { start: 20, end: 21 },
          tag: ".",
          text: ".",
        }),
      ],
    }),
  });
  const sentence = firstSentence(document.root);
  const phrases = nodes(sentence, "Phrase");
  const subject = phrases.find((phrase) => phrase.text === "Cats");
  const locative = phrases.find((phrase) => phrase.text === "in Berlin");

  assert.equal(subject?.attrs["cat"], "NP");
  assert.equal(subject?.attrs["func"], "SBJ");
  assert.equal(locative?.attrs["cat"], "PP");
  assert.equal(locative?.attrs["func"], "LOC");
});

function rawDocument(input: {
  readonly parse: string;
  readonly text: string;
  readonly tokens: readonly RawTokenFixture[];
}): Parameters<typeof v1.fromRawLinguisticsDocument>[0]["document"] {
  return {
    raw: {
      sentences: [
        {
          constituency: {
            format: "ptb",
            parse: input.parse,
          },
          diagnostics: [],
          id: "fixture#sentence-1",
          text: input.text,
          tokens: input.tokens,
        },
      ],
    },
    sentenceSourceMap: [
      {
        headingPath: [],
        id: "fixture#sentence-1",
        index: 0,
        markdownKind: "statement",
        span: {
          start: 0,
          end: input.text.length,
        },
        text: input.text,
      },
    ],
    source: {
      lineCount: 1,
      path: "fixture.txt",
    },
  };
}

function openReportsGold(): ProseAstV1Node {
  return {
    id: "n0",
    kind: "Sentence",
    text: "Open Reports.",
    span: { start: 0, end: 13 },
    attrs: { cat: "S" },
    edges: [
      {
        rel: "child",
        node: {
          kind: "Phrase",
          text: "Open Reports.",
          span: { start: 0, end: 13 },
          attrs: { cat: "S" },
          edges: [
            {
              rel: "child",
              node: goldToken({
                deprel: "root",
                head: null,
                id: "t1",
                lemma: "open",
                pos: "VERB",
                span: { start: 0, end: 4 },
                tag: "VB",
                text: "Open",
              }),
            },
            {
              rel: "child",
              node: goldToken({
                deprel: "obj",
                head: "t1",
                id: "t2",
                lemma: "report",
                pos: "NOUN",
                span: { start: 5, end: 12 },
                tag: "NNS",
                text: "Reports",
              }),
            },
            {
              rel: "child",
              node: goldToken({
                deprel: "punct",
                head: "t1",
                id: "t3",
                lemma: ".",
                pos: "PUNCT",
                span: { start: 12, end: 13 },
                tag: ".",
                text: ".",
              }),
            },
          ],
          diagnostics: [],
          confidence: 1,
          provenance: "grammar",
        },
      },
    ],
    diagnostics: [],
    confidence: 1,
    provenance: "grammar",
  };
}

function token(
  input: Partial<RawTokenFixture> & Pick<RawTokenFixture, "span" | "text">,
): RawTokenFixture {
  return {
    deprel: input.deprel ?? "dep",
    head: "head" in input ? (input.head ?? null) : 0,
    index: input.index ?? 0,
    lemma: input.lemma ?? input.text.toLowerCase(),
    morph: input.morph ?? {},
    ...(input.ner === undefined ? {} : { ner: input.ner }),
    pos: input.pos ?? "X",
    span: input.span,
    tag: input.tag ?? "XX",
    text: input.text,
  };
}

function goldToken(input: {
  readonly deprel: string;
  readonly head: string | null;
  readonly id: string;
  readonly lemma: string;
  readonly pos: string;
  readonly span: { readonly end: number; readonly start: number };
  readonly tag: string;
  readonly text: string;
}): ProseAstV1Node {
  return {
    id: input.id,
    kind: "Token",
    text: input.text,
    span: input.span,
    attrs: {
      deprel: input.deprel,
      head: input.head,
      lemma: input.lemma,
      morph: {},
      pos: input.pos,
      tag: input.tag,
    },
    edges: [],
    diagnostics: [],
    confidence: 1,
    provenance: "grammar",
  };
}

function firstSentence(root: ProseAstV1Node): ProseAstV1Node {
  const sentence = root.edges[0]?.node;

  if (sentence === undefined) {
    assert.fail("Expected a sentence.");
  }

  return sentence;
}

function nodes(root: ProseAstV1Node, kind: ProseAstV1Node["kind"]): readonly ProseAstV1Node[] {
  return [
    ...(root.kind === kind ? [root] : []),
    ...root.edges.flatMap((edge) => nodes(edge.node, kind)),
  ];
}

type RawTokenFixture = {
  readonly deprel: string;
  readonly head: number | null;
  readonly index: number;
  readonly lemma: string;
  readonly morph: Record<string, string>;
  readonly ner?: string | undefined;
  readonly pos: string;
  readonly span: { readonly end: number; readonly start: number };
  readonly tag: string;
  readonly text: string;
};
