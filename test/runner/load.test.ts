import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";

import { runner } from "../../src/index.js";

void test("loads a configured lab project", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });

  assert.ok(project.specs.length > 0);
  assert.ok(project.glossary.length > 0);
  assert.equal(project.terms.schemaVersion, "terms/v0");
  assert.ok(project.trees.length > 0);
  assert.ok(project.classifications.length > 0);
  assert.equal(
    project.classifications.every((artifact) => artifact.schemaVersion === "classification/v0"),
    true,
  );
  assert.equal(
    project.terms.entries.some((entry) => entry.term === "Delivery Fee"),
    true,
  );
  assert.equal(
    project.specs.every((artifact) => !path.isAbsolute(artifact.source.path)),
    true,
  );
  assert.equal(
    project.glossary.every((artifact) => !path.isAbsolute(artifact.source.path)),
    true,
  );
  assert.equal(
    project.terms.entries.find((entry) => entry.term === "Delivery Fee")?.id,
    "glossary/components/delivery-fee.md",
  );
  assert.equal(project.visitors.vocabulary.length, 1);
  assert.equal(project.visitors.normalize.length, 1);
  assert.equal(project.visitors.dispatch.length, 1);
});
