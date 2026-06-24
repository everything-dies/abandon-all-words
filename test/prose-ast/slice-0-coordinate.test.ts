import assert from "node:assert/strict";
import test from "node:test";

import { proseAst, type ProseAst, type ProseAstNode } from "../../src/index.js";

void test("maps prose-ast rendered text through Markdown coordinate seams", () => {
  const content = [
    "# Slice 0",
    "",
    "## Visible workflow",
    "",
    "Open [Price Schemes](./price-schemes.md). Open `Experiments`.",
    "",
    '- Set Number of Variations to "1".',
    '  - Select [Zone](./zones.md) "Zone A".',
    "- Open `Experiments`. Save it.",
    "",
    "| Step | Action |",
    "| --- | --- |",
    "| 1 | Open [Price Schemes](./price-schemes.md). |",
    '| 2 | Select `Zone` "Zone A". |',
  ].join("\n");
  const document = proseAst.fromDocument({
    path: "slice-0-coordinate.md",
    content,
  });

  assert.equal(document.schemaVersion, "prose-ast/v0");

  const link = astByText(document.statements, "Open Price Schemes.");
  const code = astByText(document.statements, "Open Experiments.");
  const nestedList = astByText(document.statements, 'Select Zone "Zone A".');
  const tableLink = astByText(document.statements, "Open Price Schemes.", 1);
  const tableCode = astByText(document.statements, 'Select Zone "Zone A".', 1);
  const multiSentence = astByText(document.statements, "Open Experiments. Save it.");
  const plainList = astByText(document.statements, 'Set Number of Variations to "1".');

  assertMarkdownMapped({
    content,
    node: link.root,
    sourceEnclosure: "Open [Price Schemes](./price-schemes.md).",
  });
  assertMarkdownMapped({
    content,
    node: requireClause(link),
    sourceEnclosure: "Open [Price Schemes](./price-schemes.md)",
  });
  assertMarkdownMapped({
    content,
    node: code.root,
    sourceEnclosure: "Open `Experiments`.",
  });
  assertMarkdownMapped({
    content,
    node: nestedList.root,
    sourceEnclosure: 'Select [Zone](./zones.md) "Zone A".',
  });
  assertMarkdownMapped({
    content,
    node: tableLink.root,
    sourceEnclosure: "Open [Price Schemes](./price-schemes.md).",
  });
  assertMarkdownMapped({
    content,
    node: tableCode.root,
    sourceEnclosure: 'Select `Zone` "Zone A".',
  });
  assertMarkdownMapped({
    content,
    node: multiSentence.root,
    sourceEnclosure: "Open `Experiments`. Save it.",
  });

  assert.equal(multiSentence.root.confidence < 1, true);
  assert.equal(multiSentence.root.diagnostics.length > 0, true);
  assert.equal(plainList.root.sourceRanges, undefined);
  assertLeafRoundTrips({ content, node: plainList.root });
  document.statements.forEach((ast) => {
    assertSourceLiteralLeafRoundTrips({ content, node: ast.root });
  });
});

function assertMarkdownMapped(input: {
  content: string;
  node: ProseAstNode;
  sourceEnclosure: string;
}): void {
  const span = requireSpan(input.node);
  const sourceRanges = input.node.sourceRanges;

  assert.equal(input.content.slice(span.start, span.end), input.sourceEnclosure);
  assert.notEqual(input.sourceEnclosure, input.node.text);
  assert.equal(sourceRanges?.length, input.node.text.length);
  assert.equal(renderedFromRanges(input.content, sourceRanges), input.node.text);
}

function assertLeafRoundTrips(input: { content: string; node: ProseAstNode }): void {
  descendants(input.node)
    .filter((node) => node.edges.length === 0)
    .forEach((node) => {
      const span = requireSpan(node);

      assert.equal(input.content.slice(span.start, span.end), node.text, node.text);
    });
}

function assertSourceLiteralLeafRoundTrips(input: { content: string; node: ProseAstNode }): void {
  descendants(input.node)
    .filter((node) => node.edges.length === 0 && node.sourceRanges === undefined)
    .forEach((node) => {
      const span = requireSpan(node);

      assert.equal(input.content.slice(span.start, span.end), node.text, node.text);
    });
}

function astByText(statements: ProseAst[], text: string, index = 0): ProseAst {
  const matches = statements.filter((statement) => statement.root.text === text);
  const ast = matches[index];

  if (ast === undefined) {
    assert.fail(`Expected AST #${String(index + 1)} with root text "${text}".`);
  }

  return ast;
}

function requireClause(ast: ProseAst): ProseAstNode {
  const clause = ast.root.edges[0]?.node;

  if (clause === undefined) {
    assert.fail(`Expected "${ast.root.text}" to have a clause.`);
  }

  return clause;
}

function requireSpan(node: ProseAstNode): { start: number; end: number } {
  if (node.span === null) {
    assert.fail(`Expected ${node.kind} ${node.text} to have a span.`);
  }

  return node.span;
}

function renderedFromRanges(
  source: string,
  ranges: { start: number; end: number }[] | undefined,
): string {
  if (ranges === undefined) {
    assert.fail("Expected sourceRanges.");
  }

  return ranges.map((range) => source.slice(range.start, range.end)).join("");
}

function descendants(node: ProseAstNode): ProseAstNode[] {
  return [node, ...node.edges.flatMap((item) => descendants(item.node))];
}
