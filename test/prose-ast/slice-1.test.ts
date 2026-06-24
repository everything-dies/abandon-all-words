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

void test("matches ratified Slice-1 gold without fact-string heuristics", async () => {
  const gold = await sliceGold();

  assert.equal(gold.schemaVersion, "prose-ast/v0");

  gold.sentences.forEach((sentence) => {
    const ast = proseAst.parseStatement({
      path: "slice-1.gold.md",
      text: sentence.text,
    });

    assert.equal(ast.schemaVersion, "prose-ast/v0");
    assert.deepEqual(project(ast.root), sentence.expected, sentence.text);
    assertEnvelope(ast);
    assertRoundTrip(ast, sentence.text);
  });
});

void test("maps Slice-1 parser spans through Markdown statement text maps", () => {
  const content = [
    "# Slice 1",
    "",
    "## Visible workflow",
    "",
    '- Set Number of Variations to "1".',
    "- Return to the list.",
  ].join("\n");
  const document = proseAst.fromDocument({
    path: "slice-1-document.md",
    content,
  });
  const first = requireAst(document.statements[0], "Expected first parsed statement.");
  const second = requireAst(document.statements[1], "Expected second parsed statement.");
  const firstObject = requireNode(first.root.edges[0]?.node.edges[1]?.node, "Expected object.");
  const firstTarget = requireNode(first.root.edges[0]?.node.edges[2]?.node, "Expected target.");
  const secondTarget = requireNode(second.root.edges[0]?.node.edges[1]?.node, "Expected target.");

  assert.equal(document.schemaVersion, "prose-ast/v0");
  assert.equal(document.statements.length, 2);
  assert.equal(first.root.text, 'Set Number of Variations to "1".');
  assert.equal(firstObject.text, "Number of Variations");
  assert.equal(firstTarget.text, 'to "1"');
  assert.equal(secondTarget.text, "to the list");
  assertRoundTrip(first, content);
  assertRoundTrip(second, content);
});

void test("fails loud for unsupported Slice-1 clause forms", () => {
  const ast = proseAst.parseStatement({
    text: "Saving a Standard Experiment is expected to succeed.",
  });

  assert.equal(ast.root.kind, "Statement");
  assert.equal(ast.root.confidence < 1, true);
  assert.equal(ast.root.diagnostics.length, 1);
  assert.equal(ast.root.diagnostics[0]?.code, "prose-ast.unsupported-clause-form");
  assert.match(ast.root.diagnostics[0]?.message ?? "", /Unsupported Slice 1 clause form/u);
  assert.deepEqual(ast.root.edges, []);
});

async function sliceGold(): Promise<SliceGold> {
  return JSON.parse(
    await readFile("prose-ast/03-build-contract/gold/slice-1.json", "utf8"),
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
  const nodes = descendants(ast.root);

  nodes.forEach((node) => {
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

function requireAst(ast: ProseAst | undefined, message: string): ProseAst {
  if (ast === undefined) {
    assert.fail(message);
  }

  return ast;
}

function requireNode(node: ProseAstNode | undefined, message: string): ProseAstNode {
  if (node === undefined) {
    assert.fail(message);
  }

  return node;
}

function requireSpan(node: ProseAstNode): { start: number; end: number } {
  if (node.span === null) {
    assert.fail(`Expected ${node.kind} ${node.text} to have a Slice-1 span.`);
  }

  return node.span;
}
