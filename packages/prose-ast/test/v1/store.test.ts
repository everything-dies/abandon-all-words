import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { v1 } from "@aaw/prose-ast";
import type {
  AstStore,
  AstStoreNode,
  AstStoreNodeId,
  HydratedAstStoreNode,
  RawLinguisticsDocumentInput,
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

async function readRawFixture(name: string): Promise<RawLinguisticsDocumentInput> {
  return JSON.parse(
    await readFile(`packages/cli/fixtures/a1-real-output/${name}`, "utf8"),
  ) as RawLinguisticsDocumentInput;
}

function requireStoreNode(store: AstStore, id: AstStoreNodeId): AstStoreNode {
  return requireValue(store.nodes[id], `store node ${id}`);
}

function requireValue<T>(value: T | undefined, label: string): T {
  if (value === undefined) {
    throw new Error(`missing ${label}`);
  }

  return value;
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
