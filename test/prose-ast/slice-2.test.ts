import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { proseAst, type ProseAst, type ProseAstNode } from "../../src/index.js";

type GoldNode = {
  kind: string;
  text: string;
  span: {
    start: number;
    end: number;
  };
  attrs: Record<string, unknown>;
  edges?: { rel: string; node: GoldNode }[] | undefined;
};

type SliceGold = {
  schemaVersion: string;
  sentences: {
    text: string;
    expected: GoldNode;
  }[];
};

void test("matches ratified Slice-2 gold without fact-string heuristics", async () => {
  const gold = await sliceGold();

  assert.equal(gold.schemaVersion, "prose-ast/v0");

  gold.sentences.forEach((sentence) => {
    const ast = proseAst.parseStatement({
      path: "slice-2.gold.md",
      text: sentence.text,
    });

    assert.equal(ast.schemaVersion, "prose-ast/v0");
    assert.deepEqual(project(ast.root), sentence.expected, sentence.text);
    assertEnvelope(ast);
    assertRoundTrip(ast, sentence.text);
  });
});

void test("fails loud for unsupported Slice-2 assertion forms", () => {
  const ast = proseAst.parseStatement({
    text: "A Delivery Fee component should eventually exist.",
  });

  assert.equal(ast.root.kind, "Statement");
  assert.equal(ast.root.confidence < 1, true);
  assert.equal(ast.root.diagnostics.length, 1);
  assert.equal(ast.root.diagnostics[0]?.code, "prose-ast.unsupported-clause-form");
  assert.deepEqual(ast.root.edges, []);
});

async function sliceGold(): Promise<SliceGold> {
  return JSON.parse(
    await readFile("prose-ast/03-build-contract/gold/slice-2.json", "utf8"),
  ) as SliceGold;
}

function project(node: ProseAstNode): GoldNode {
  const projected: GoldNode = {
    kind: node.kind,
    text: node.text,
    span: requireSpan(node),
    attrs: node.attrs,
  };

  if (node.edges.length > 0) {
    projected.edges = node.edges.map((item) => ({
      rel: item.rel,
      node: project(item.node),
    }));
  }

  return projected;
}

function assertEnvelope(ast: ProseAst): void {
  descendants(ast.root).forEach((node) => {
    assert.equal(node.confidence, 1, `${node.kind} ${node.text} confidence`);
    assert.equal(node.provenance, "grammar", `${node.kind} ${node.text} provenance`);
    assert.deepEqual(node.diagnostics, [], `${node.kind} ${node.text} diagnostics`);
  });
}

function assertRoundTrip(ast: ProseAst, source: string): void {
  descendants(ast.root).forEach((node) => {
    const span = requireSpan(node);

    assert.equal(source.slice(span.start, span.end), node.text, node.text);
  });
}

function descendants(node: ProseAstNode): ProseAstNode[] {
  return [node, ...node.edges.flatMap((item) => descendants(item.node))];
}

function requireSpan(node: ProseAstNode): { start: number; end: number } {
  if (node.span === null) {
    assert.fail(`Expected ${node.kind} ${node.text} to have a Slice-2 span.`);
  }

  return node.span;
}
