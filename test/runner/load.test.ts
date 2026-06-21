import assert from "node:assert/strict";
import test from "node:test";

import { runner } from "../../src/index.js";

void test("loads a configured lab project", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });

  assert.ok(project.specs.length > 0);
  assert.ok(project.glossary.length > 0);
  assert.equal(project.visitors.vocabulary.length, 1);
  assert.equal(project.visitors.normalize.length, 1);
  assert.equal(project.visitors.dispatch.length, 1);
});
