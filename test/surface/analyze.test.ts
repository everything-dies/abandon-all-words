import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { analyzeMarkdownSpec } from "../../src/surface/analyze.js";

test("analyzes sectioned product rules and decision tables with source anchors", async () => {
  const path = ".lab/dps/specs/assignments/experiments/partial-experiment-fallback.spec.md";
  const content = await readFile(path, "utf8");
  const artifact = analyzeMarkdownSpec({ path, content });

  assert.equal(artifact.schemaVersion, "surface/v0");
  assert.equal(artifact.source.path, path);
  assert.equal(artifact.blocks[0]?.kind, "heading");
  assert.equal(artifact.blocks[0]?.anchor.start.line, 1);

  const listItems = artifact.blocks.filter((block) => block.kind === "listItem");
  assert.equal(
    listItems[0]?.text,
    "A Partial Experiment may leave one or more component slots empty.",
  );
  assert.deepEqual(listItems[0]?.headingPath, [
    "Resolve a Partial Experiment through lower assignment layers",
    "Business rule",
  ]);

  const table = artifact.blocks.find((block) => block.kind === "table");
  if (!table) {
    assert.fail("Expected a table block in the surface artifact.");
  }

  assert.deepEqual(
    table.header.map((cell) => cell.text),
    [
      "Case",
      "Partial Experiment",
      "Experiment slot",
      "Lower assignment input",
      "Expected final resolution",
    ],
  );
  assert.equal(table.rows.length, 3);
  assert.deepEqual(
    table.rows[2]?.cells.map((cell) => cell.text),
    [
      "Explicit Priority zero",
      '"Partial Priority Fee Test"',
      "Priority Fee uses Zero Component",
      "Lower assignment provides a non-zero Priority Fee component",
      'Priority Fee remains value "0"',
    ],
  );
  assert.deepEqual(table.headingPath, [
    "Resolve a Partial Experiment through lower assignment layers",
    "Resolution matrix",
  ]);
});
