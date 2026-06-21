import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { visitors } from "../../src/index.js";

void test("collects grouped visitor exports from nested modules", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "visitors-"));
  t.after(() => rm(root, { force: true, recursive: true }));

  const nested = path.join(root, "nested");
  const modulePath = path.join(nested, "rules.mjs");

  await mkdir(nested);
  await writeFile(
    modulePath,
    `
      export const normalize = {
        setup(context) {
          return context.meta.kind;
        }
      };
      export const dispatch = {
        handlers(context) {
          return context.methods.names();
        }
      };
    `,
  );
  await writeFile(path.join(root, "notes.md"), "# Ignored");

  const registry = await visitors.collect({ roots: [root] });

  assert.equal(registry.normalize.length, 1);
  assert.equal(registry.normalize[0]?.path, modulePath);
  const setup = registry.normalize[0]?.group["setup"];
  const handlers = registry.dispatch[0]?.group["handlers"];

  if (typeof setup !== "function" || typeof handlers !== "function") {
    assert.fail("Expected collected visitor functions.");
  }

  assert.equal(setup({ meta: { kind: "setup" } }), "setup");
  assert.deepEqual(
    handlers({
      methods: {
        names: () => ["handler"],
      },
    }),
    ["handler"],
  );
  assert.equal(registry.surface.length, 0);
});

void test("rejects unknown visitor export groups", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "visitors-"));
  t.after(() => rm(root, { force: true, recursive: true }));

  await writeFile(path.join(root, "typo.mjs"), `export const normalise = {};`);

  await assert.rejects(
    () => visitors.collect({ roots: [root] }),
    /Unknown visitor export group "normalise"/,
  );
});

void test("rejects non-function visitors inside known groups", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "visitors-"));
  t.after(() => rm(root, { force: true, recursive: true }));

  await writeFile(path.join(root, "data.mjs"), `export const normalize = { setup: [] };`);

  await assert.rejects(
    () => visitors.collect({ roots: [root] }),
    /Visitor "normalize.setup".*must be a function/,
  );
});
