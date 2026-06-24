import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";

import { config } from "../../src/index.js";

void test("loads lab config and resolves paths from the config file", async () => {
  const loaded = await config.load(".lab/dps/.aaw/e2i.json");

  assert.equal(loaded.path, path.resolve(".lab/dps/.aaw/e2i.json"));
  assert.equal(loaded.root, path.resolve(".lab/dps/.aaw"));
  assert.equal(loaded.binding, path.resolve(".lab/dps/bindings/create-flat.ts"));
  assert.deepEqual(loaded.specs, [path.resolve(".lab/dps/specs")]);
  assert.deepEqual(loaded.glossary, [path.resolve(".lab/dps/glossary")]);
  assert.deepEqual(loaded.visitors, [path.resolve(".lab/dps/visitors")]);
});
