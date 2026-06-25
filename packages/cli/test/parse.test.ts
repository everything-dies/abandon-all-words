import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { sortBy } from "ramda";

import { main } from "@aaw/cli";
import type { ProseAstV1Document } from "@aaw/prose-ast/v1/index";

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

void test("prose-ast linguistics writes deterministic raw tool JSON through the worker pool", async () => {
  const fixture = fileURLToPath(new URL("../../fixtures/a1", import.meta.url));
  const worker = fileURLToPath(new URL("../../tools/linguistics/worker.py", import.meta.url));
  const firstOutDir = await mkdtemp(join(tmpdir(), "aaw-linguistics-first-"));
  const secondOutDir = await mkdtemp(join(tmpdir(), "aaw-linguistics-second-"));
  const stdout = writable();
  const stderr = writable();

  try {
    const firstCode = await main(
      [
        "linguistics",
        fixture,
        "--out",
        firstOutDir,
        "--concurrency",
        "2",
        "--tool-command",
        "python3",
        "--tool-arg",
        worker,
        "--tool-arg",
        "--backend",
        "--tool-arg",
        "fixture",
      ],
      {
        stderr,
        stdout,
      },
    );
    const secondCode = await main(
      [
        "linguistics",
        fixture,
        "--out",
        secondOutDir,
        "--concurrency",
        "2",
        "--tool-command",
        "python3",
        "--tool-arg",
        worker,
        "--tool-arg",
        "--backend",
        "--tool-arg",
        "fixture",
      ],
      {
        stderr,
        stdout,
      },
    );
    const firstOutput = await outputBytes(firstOutDir);
    const secondOutput = await outputBytes(secondOutDir);
    const raw = JSON.parse(firstOutput[0] ?? "") as {
      readonly raw: {
        readonly sentences: readonly {
          readonly constituency: { readonly parse: string };
          readonly tokens: readonly { readonly deprel: string; readonly text: string }[];
        }[];
        readonly tool: { readonly backend: string };
      };
      readonly schemaVersion: string;
    };

    assert.equal(firstCode, 0);
    assert.equal(secondCode, 0);
    assert.equal(stderr.value(), "");
    assert.equal(
      stdout.value(),
      "wrote 2 linguistics/raw document(s)\nwrote 2 linguistics/raw document(s)\n",
    );
    assert.deepEqual(firstOutput, secondOutput);
    assert.equal(raw.schemaVersion, "linguistics/raw-document/v0");
    assert.equal(raw.raw.tool.backend, "fixture");
    assert.equal(raw.raw.sentences[0]?.constituency.parse.startsWith("(S "), true);
    assert.equal(raw.raw.sentences[0]?.tokens[0]?.deprel, "root");
  } finally {
    await Promise.all([
      rm(firstOutDir, { force: true, recursive: true }),
      rm(secondOutDir, { force: true, recursive: true }),
    ]);
  }
});

void test("real spaCy+benepar sample conforms to the raw linguistics shape", async () => {
  const fixture = fileURLToPath(new URL("../../fixtures/a1-real-output", import.meta.url));
  const samples = await Promise.all(
    ["flows.linguistics.raw.json", "tables.linguistics.raw.json"].map(async (file) =>
      realSample(await readFile(join(fixture, file), "utf8")),
    ),
  );
  const rawBatches = samples.map((sample) => sample.raw);
  const sentences = rawBatches.flatMap((batch) => batch.sentences);
  const tokens = sentences.flatMap((sentence) => sentence.tokens);

  assert.deepEqual(
    samples.map((sample) => sample.schemaVersion),
    ["linguistics/raw-document/v0", "linguistics/raw-document/v0"],
  );
  assert.deepEqual(
    rawBatches.map((batch) => batch.schemaVersion),
    ["linguistics/raw/v0", "linguistics/raw/v0"],
  );
  assert.deepEqual(
    rawBatches.map((batch) => batch.tool.backend),
    ["spacy-benepar", "spacy-benepar"],
  );
  assert.deepEqual(
    rawBatches.map((batch) => batch.tool.versions.spacy),
    ["3.8.7", "3.8.7"],
  );
  assert.equal(
    sentences.every((sentence) => sentence.constituency.parse.startsWith("(")),
    true,
  );
  assert.equal(
    sentences.some((sentence) => sentence.constituency.parse.includes("(TOK ")),
    false,
  );
  assert.equal(
    tokens.every((token) => token.text.length > 0),
    true,
  );
  assert.equal(
    tokens.every((token) => token.pos.length > 0),
    true,
  );
  assert.equal(
    tokens.every((token) => token.tag.length > 0),
    true,
  );
  assert.equal(
    tokens.every((token) => token.lemma.length > 0),
    true,
  );
  assert.equal(
    tokens.every((token) => token.deprel.length > 0),
    true,
  );
  assert.equal(
    tokens.some((token) => typeof token.head === "number"),
    true,
  );
  assert.equal(
    tokens.some((token) => Object.keys(token.morph).length > 0),
    true,
  );
  assert.equal(
    sentences.every((sentence) =>
      sentence.tokens.every(
        (token) => sentence.text.slice(token.span.start, token.span.end) === token.text,
      ),
    ),
    true,
  );
});

async function outputBytes(dir: string): Promise<readonly string[]> {
  const files = await readdir(dir);
  const sorted = sortBy((file) => file, files);
  const nested = await Promise.all(sorted.map((file) => readFile(join(dir, file), "utf8")));

  return nested;
}

function realSample(content: string): RealRawDocument {
  return JSON.parse(content) as RealRawDocument;
}

type RealRawDocument = {
  readonly raw: {
    readonly schemaVersion: string;
    readonly sentences: readonly {
      readonly constituency: {
        readonly parse: string;
      };
      readonly text: string;
      readonly tokens: readonly {
        readonly deprel: string;
        readonly head: number | null;
        readonly lemma: string;
        readonly morph: Record<string, string>;
        readonly pos: string;
        readonly span: {
          readonly end: number;
          readonly start: number;
        };
        readonly tag: string;
        readonly text: string;
      }[];
    }[];
    readonly tool: {
      readonly backend: string;
      readonly versions: {
        readonly spacy: string;
      };
    };
  };
  readonly schemaVersion: string;
};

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
