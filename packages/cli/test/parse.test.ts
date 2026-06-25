import { main } from "@aaw/cli";
import type { ProseAstV1Document } from "@aaw/prose-ast/v1/index";

import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

void test("prose-ast parse writes stub prose-ast/v1 JSON for markdown specs", async () => {
  const fixture = fileURLToPath(new URL("../../fixtures/a0", import.meta.url));
  const outDir = await mkdtemp(join(tmpdir(), "aaw-prose-ast-a0-"));
  const stdout = writable();
  const stderr = writable();

  try {
    const code = await main(["parse", fixture, "--out", outDir, "--concurrency", "2"], {
      stderr,
      stdout,
    });
    const output = await readFile(join(outDir, "spec.prose-ast.json"), "utf8");
    const ast = JSON.parse(output) as ProseAstV1Document;

    assert.equal(code, 0);
    assert.equal(stderr.value(), "");
    assert.equal(stdout.value(), "wrote 1 prose-ast/v1 document(s)\n");
    assert.equal(ast.schemaVersion, "prose-ast/v1");
    assert.equal(ast.source.path, "spec.md");
    assert.deepEqual(
      ast.root.edges.map((item) => item.node.text),
      ["Open Reports.", "Open Experiments.", "Save it."],
    );
  } finally {
    await rm(outDir, { force: true, recursive: true });
  }
});

function writable(): Pick<NodeJS.WriteStream, "write"> & { readonly value: () => string } {
  const chunks: string[] = [];

  return {
    value: () => chunks.join(""),
    write: (chunk: string | Uint8Array) => {
      chunks.push(String(chunk));

      return true;
    },
  };
}
