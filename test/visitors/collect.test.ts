import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { visitors } from "../../src/index.js";

test("collects grouped visitor exports from nested modules", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "visitors-"));
  t.after(() => rm(root, { force: true, recursive: true }));

  const nested = path.join(root, "nested");
  const modulePath = path.join(nested, "rules.mjs");

  await mkdir(nested);
  await writeFile(
    modulePath,
    `
      export const normalize = { setup: ["setup visitor"] };
      export const dispatch = { handlers: ["handler"] };
    `,
  );
  await writeFile(path.join(root, "notes.md"), "# Ignored");

  const registry = await visitors.collect({ roots: [root] });

  assert.equal(registry.normalize.length, 1);
  assert.equal(registry.normalize[0]?.path, modulePath);
  assert.deepEqual(registry.normalize[0]?.value, { setup: ["setup visitor"] });
  assert.deepEqual(registry.dispatch[0]?.value, { handlers: ["handler"] });
  assert.equal(registry.surface.length, 0);
});

test("rejects unknown visitor export groups", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "visitors-"));
  t.after(() => rm(root, { force: true, recursive: true }));

  await writeFile(path.join(root, "typo.mjs"), `export const normalise = {};`);

  await assert.rejects(
    () => visitors.collect({ roots: [root] }),
    /Unknown visitor export group "normalise"/,
  );
});
