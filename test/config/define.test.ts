import assert from "node:assert/strict";
import test from "node:test";

import * as aaw from "../../src/index.js";
import { defineConfig, msw, playwright } from "../../src/index.js";

void test("defineConfig exposes the ratified four-field public config shape", () => {
  const config = defineConfig({
    specs: ["specs/**/*.spec.md"],
    glossary: "glossary",
    bindings: "bindings",
    drivers: {
      dom: playwright(),
      network: msw(),
    },
  });

  assert.deepEqual(config.specs, ["specs/**/*.spec.md"]);
  assert.equal(config.glossary, "glossary");
  assert.equal(config.bindings, "bindings");
  assert.equal(config.drivers["dom"]?.id, "playwright");
  assert.equal(config.drivers["network"]?.id, "msw");
});

void test("public index exports config surface without binding anatomy", () => {
  assert.equal(typeof aaw.defineConfig, "function");
  assert.equal(typeof aaw.playwright, "function");
  assert.equal(typeof aaw.msw, "function");
  assert.equal("binding" in aaw, false);
  assert.equal("present" in aaw, false);
  assert.equal("provide" in aaw, false);
});

void test("defineConfig rejects empty paths and mismatched driver capabilities", () => {
  assert.throws(
    () =>
      defineConfig({
        specs: [],
        glossary: "glossary",
        bindings: "bindings",
        drivers: {
          dom: playwright(),
        },
      }),
    /Config field "specs" must be a string or string array/u,
  );
  assert.throws(
    () =>
      defineConfig({
        specs: "specs/**/*.spec.md",
        glossary: "glossary",
        bindings: "bindings",
        drivers: {
          dom: msw(),
        },
      }),
    /declares capability "network" but is configured as "dom"/u,
  );
});
