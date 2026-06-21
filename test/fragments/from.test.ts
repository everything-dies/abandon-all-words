import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { fragments, surface } from "../../src/index.js";

void test("extracts prose-first source fragments from a human spec", async () => {
  const path = ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md";
  const content = await readFile(path, "utf8");
  const analyzed = surface.parse({ path, content });
  const artifact = fragments.from(analyzed);

  assert.equal(artifact.schemaVersion, "fragments/v0");
  assert.equal(artifact.source.path, path);
  assert.equal(artifact.fragments[0]?.kind, "heading");
  assert.equal(artifact.fragments[0]?.text, "Create a flat Delivery Fee component");

  const businessIntent = artifact.fragments.find(
    (fragment) =>
      fragment.kind === "listItem" &&
      fragment.text ===
        'Create a flat Delivery Fee component named "Sample Flat DF" with Delivery Fee "2.50".',
  );

  assert.ok(businessIntent);
  assert.deepEqual(businessIntent.headingPath, [
    "Create a flat Delivery Fee component",
    "Business intent",
  ]);
  assert.equal(businessIntent.role, "business-intent");
  assert.equal(businessIntent.source.anchor.start.line, 10);
});

void test("exposes the fragment vocabulary", () => {
  assert.deepEqual(fragments.kinds, [
    "heading",
    "paragraph",
    "listItem",
    "table",
    "tableRow",
    "tableCell",
  ]);
});

void test("represents table rows and cells as nested source fragments", async () => {
  const path = ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md";
  const content = await readFile(path, "utf8");
  const artifact = fragments.from(surface.parse({ path, content }));

  const row = artifact.fragments.find(
    (fragment) =>
      fragment.kind === "tableRow" &&
      fragment.text === 'Field or option: Base Component Name; Value: "Sample Flat DF"',
  );

  assert.ok(row);
  assert.equal(row.parent, "table-1");
  assert.equal(row.meta?.["row"], 1);
  assert.deepEqual(row.meta?.["columns"], ["Field or option", "Value"]);

  const cell = artifact.fragments.find(
    (fragment) => fragment.kind === "tableCell" && fragment.text === "Base Component Name",
  );

  assert.ok(cell);
  assert.equal(cell.parent, "tableRow-2");
  assert.equal(cell.meta?.["column"], "Field or option");
});
