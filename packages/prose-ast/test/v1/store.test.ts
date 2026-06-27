import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import test from "node:test";

import { v1 } from "@aaw/prose-ast";
import type {
  AstStore,
  AstStoreNode,
  AstStoreNodeId,
  HydratedAstStoreNode,
  RawLinguisticsDocumentInput,
  RawTokenInput,
} from "@aaw/prose-ast/v1/index";

void test("normalizes real Stanza+benepar output into a node store", async () => {
  const document = await readRawFixture("tables.stanza-benepar.linguistics.raw.json");
  const store = v1.fromRawLinguisticsStore({ document });
  const tokenIds = store.indexes.byKind["Token"] ?? [];
  const phraseIds = store.indexes.byKind["Phrase"] ?? [];
  const it = requireStoreNode(store, "s2:t1");
  const appears = requireStoreNode(store, "s2:t2");
  const rawAppears = requireValue(document.raw.sentences[1]?.tokens[1], "raw appears token");

  assert.equal(store.root, "document");
  assert.equal(Object.keys(store.nodes).length, 13);
  assert.equal(unique(Object.keys(store.nodes)).length, Object.keys(store.nodes).length);
  assert.equal(tokenIds.length, 6);
  assert.equal(phraseIds.length, 4);
  assert.equal(it.attrs["head"], "s2:t2");
  assert.equal(appears.attrs["head"], null);
  assert.equal(appears.attrs["upos"], "VERB");
  assert.equal(appears.attrs["xpos"], "VBZ");
  assert.deepEqual(appears.raw, rawAppears);
  assert.equal(
    childLinks(store).every(({ child, parent }) => store.nodes[child]?.parent === parent),
    true,
  );
  assert.equal(
    Object.values(store.nodes).every((node) =>
      node.children.every((child) => typeof child === "string"),
    ),
    true,
  );
});

void test("hydrates store ids into DOM-style live node traversal", async () => {
  const document = await readRawFixture("tables.stanza-benepar.linguistics.raw.json");
  const store = v1.fromRawLinguisticsStore({ document });
  const view = v1.hydrateStore(store);
  const [appears] = view.byAttr("lemma", "appear");
  const sentence = appears?.closest((node) => node.kind === "Sentence") ?? null;
  const phrase = appears?.parentNode ?? null;

  assert.equal(view.root.kind, "Document");
  assert.deepEqual(
    view.root.children.map((node) => node.id),
    ["s1", "s2"],
  );
  assert.equal(appears?.id, "s2:t2");
  assert.equal(phrase?.kind, "Phrase");
  assert.equal(sentence?.id, "s2");
  assert.deepEqual(
    appears?.ancestors().map((node) => node.id),
    ["s2:p3", "s2:p1", "s2", "document"],
  );
  assert.deepEqual(
    view.select("Sentence").map((node) => node.attrs["text"]),
    ["Open Experiments.", "It appears."],
  );
  assert.equal(appears?.refersTo, null);
});

void test("round-trips normalized tree walks and indexes id references only", async () => {
  const document = await readRawFixture("flows.stanza-benepar.linguistics.raw.json");
  const store = v1.fromRawLinguisticsStore({ document });
  const view = v1.hydrateStore(store);
  const indexedIds = indexIds(store);

  assert.deepEqual(walkHydrated(view.root), walkStore(store, store.root));
  assert.equal(
    indexedIds.every((id) => store.nodes[id] !== undefined),
    true,
  );
  assert.equal(
    Object.values(store.indexes.byAttr).every((values) =>
      Object.values(values).every((ids) => ids.every((id) => typeof id === "string")),
    ),
    true,
  );
  assert.deepEqual(
    view.byAttr("deprel", "obj").map((node) => node.id),
    ["s2:t2"],
  );
});

void test("attaches coref refs as ids and hydrates them into live nodes", async () => {
  const document = await readRawFixture("tables.stanza-benepar.linguistics.raw.json");
  const store = v1.fromRawLinguisticsStore({ document });
  const experiments = requireStoreNode(store, "s1:t2");
  const it = requireStoreNode(store, "s2:t1");
  const linked = v1.withCoreference({
    clusters: [
      [
        { span: requireSpan(experiments) },
        {
          confidence: 0.92,
          provenance: "fixture-coref",
          span: requireSpan(it),
        },
      ],
    ],
    store,
  });
  const view = v1.hydrateStore(linked);
  const linkedIt = requireValue(view.node("s2:p2"), "hydrated it");

  assert.equal(linked.nodes["s2:p2"]?.attrs["refersTo"], "s1:t2");
  assert.deepEqual(linked.nodes["s2:p2"]?.attrs["coref"], {
    confidence: 0.92,
    provenance: "fixture-coref",
  });
  assert.equal(linkedIt.refersTo?.id, "s1:t2");
  assert.equal(
    Object.values(linked.indexes.byAttr["refersTo"] ?? {})
      .flat()
      .every((id) => typeof id === "string"),
    true,
  );
});

void test("passes Stanza NER through as entity type attrs", async () => {
  const document = await readRawFixture("tables.stanza-benepar.linguistics.raw.json");
  const sentence = requireValue(document.raw.sentences[0], "first sentence");
  const token = requireValue(sentence.tokens[1], "experiments token");
  const withNer: RawLinguisticsDocumentInput = {
    ...document,
    raw: {
      ...document.raw,
      sentences: [
        {
          ...sentence,
          tokens: [
            ...sentence.tokens.slice(0, 1),
            {
              ...token,
              ner: "ORG",
            },
            ...sentence.tokens.slice(2),
          ],
        },
        ...document.raw.sentences.slice(1),
      ],
    },
  };
  const store = v1.fromRawLinguisticsStore({ document: withNer });
  const experiments = requireStoreNode(store, "s1:t2");

  assert.equal(experiments.attrs["ner"], "ORG");
  assert.deepEqual(experiments.attrs["entity"], {
    type: "ORG",
  });
});

void test("measures normalized store size deterministically", async () => {
  const document = await readRawFixture("tables.stanza-benepar.linguistics.raw.json");
  const first = v1.fromRawLinguisticsStore({ document });
  const second = v1.fromRawLinguisticsStore({ document });

  assert.deepEqual(first, second);
  assert.deepEqual(v1.measureStore(first), {
    byteSize: v1.measureStore(second).byteSize,
    nodeCount: 13,
  });
  assert.equal(v1.measureStore(first).byteSize > 0, true);
});

void test("builds a 25k-node store without quadratic accumulation", () => {
  const document = largeRawDocument(25_000);
  const startedAt = performance.now();
  const first = v1.fromRawLinguisticsStore({ document });
  const elapsedMs = performance.now() - startedAt;
  const second = v1.fromRawLinguisticsStore({ document });

  assert.equal(Object.keys(first.nodes).length, 25_003);
  assert.equal(
    elapsedMs < 1_000,
    true,
    `expected 25k-node store build under 1000ms; got ${elapsedMs.toFixed(2)}ms`,
  );
  assert.equal(JSON.stringify(first), JSON.stringify(second));
  assert.deepEqual(first.indexes.byKind["Token"]?.slice(0, 3), ["s1:t1", "s1:t2", "s1:t3"]);
});

async function readRawFixture(name: string): Promise<RawLinguisticsDocumentInput> {
  return JSON.parse(
    await readFile(`packages/cli/fixtures/a1-real-output/${name}`, "utf8"),
  ) as RawLinguisticsDocumentInput;
}

function largeRawDocument(tokenCount: number): RawLinguisticsDocumentInput {
  const text = largeText(tokenCount);
  const id = "large.md#sentence-1";

  return {
    raw: {
      sentences: [
        {
          constituency: null,
          diagnostics: [],
          id,
          text,
          tokens: Array.from({ length: tokenCount }, (_, index) => largeToken(index)),
        },
      ],
    },
    sentenceSourceMap: [
      {
        headingPath: [],
        id,
        index: 0,
        markdownKind: "statement",
        span: {
          end: text.length,
          start: 0,
        },
        text,
      },
    ],
    source: {
      lineCount: 1,
      path: "large.md",
    },
  };
}

function largeText(tokenCount: number): string {
  return Array.from({ length: tokenCount }, () => "x").join(" ");
}

function largeToken(index: number): RawTokenInput {
  return {
    deprel: index === 0 ? "root" : "dep",
    head: index === 0 ? null : 0,
    index,
    lemma: "x",
    morph: {},
    pos: "X",
    span: {
      end: index * 2 + 1,
      start: index * 2,
    },
    tag: "X",
    text: "x",
  };
}

function requireStoreNode(store: AstStore, id: AstStoreNodeId): AstStoreNode {
  return requireValue(store.nodes[id], `store node ${id}`);
}

function requireValue<T>(value: T | null | undefined, label: string): T {
  if (value === undefined || value === null) {
    throw new Error(`missing ${label}`);
  }

  return value;
}

function requireSpan(node: AstStoreNode): {
  readonly end: number;
  readonly start: number;
} {
  const { ["span"]: span } = node.attrs;

  if (!isSpanRecord(span)) {
    throw new Error(`missing span for ${node.id}`);
  }

  return {
    end: span.end,
    start: span.start,
  };
}

function isSpanRecord(value: unknown): value is {
  readonly end: number;
  readonly start: number;
} {
  return (
    isUnknownRecord(value) && typeof value["start"] === "number" && typeof value["end"] === "number"
  );
}

function isUnknownRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function unique(values: readonly string[]): readonly string[] {
  return [...new Set(values)];
}

function childLinks(store: AstStore): readonly {
  readonly child: AstStoreNodeId;
  readonly parent: AstStoreNodeId;
}[] {
  return Object.values(store.nodes).flatMap((node) =>
    node.children.map((child) => ({
      child,
      parent: node.id,
    })),
  );
}

function walkHydrated(node: HydratedAstStoreNode): readonly AstStoreNodeId[] {
  return [node.id, ...node.children.flatMap(walkHydrated)];
}

function walkStore(store: AstStore, id: AstStoreNodeId): readonly AstStoreNodeId[] {
  const node = store.nodes[id];

  return node === undefined
    ? []
    : [id, ...node.children.flatMap((child) => walkStore(store, child))];
}

function indexIds(store: AstStore): readonly AstStoreNodeId[] {
  return [
    ...Object.values(store.indexes.byKind).flat(),
    ...Object.values(store.indexes.byAttr).flatMap((values) => Object.values(values).flat()),
  ];
}
