import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";

import { loadConsumerConfig } from "../../src/config/consumer-loader.js";

void test("consumer loader imports TS config and discovers configured trees", async () => {
  const loaded = await loadConsumerConfig(".lab/dps/aaw.config.ts");

  assert.equal(loaded.path, path.resolve(".lab/dps/aaw.config.ts"));
  assert.equal(loaded.root, path.resolve(".lab/dps"));
  const specPaths = loaded.specs.map((spec) => path.relative(process.cwd(), spec));

  assert.deepEqual(specPaths, [...specPaths].sort());
  assert.equal(
    specPaths.includes(".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md"),
    true,
  );
  assert.deepEqual(
    loaded.glossary.map((term) => term.id),
    ["components/delivery-fee", "core/base-component"],
  );
  assert.equal(
    loaded.bindings.some((binding) => binding.termId === "components/delivery-fee"),
    true,
  );
  assert.equal(
    loaded.bindings.some((binding) => binding.kind === "particle"),
    true,
  );
  assert.equal(loaded.drivers["dom"]?.id, "playwright");
  assert.equal(loaded.english.particles["determiners"]?.includes("no"), true);
});

void test("consumer loader reports coverage warnings and driver errors at load time", async () => {
  const loaded = await loadConsumerConfig(".lab/dps/aaw-no-dom.config.ts");

  assert.equal(
    loaded.diagnostics.some((diagnostic) => diagnostic.code === "config.driver.missing"),
    true,
  );
  assert.equal(
    loaded.diagnostics.some((diagnostic) => diagnostic.code === "config.coverage.unbound_term"),
    true,
  );
});

void test("consumer loader reports orphan glossary bindings as coherence errors", async () => {
  const loaded = await loadConsumerConfig(".lab/dps/aaw-orphan.config.ts");

  assert.deepEqual(
    loaded.diagnostics
      .filter((diagnostic) => diagnostic.severity === "error")
      .map((diagnostic) => diagnostic.code),
    ["config.glossary.orphan_binding"],
  );
});
