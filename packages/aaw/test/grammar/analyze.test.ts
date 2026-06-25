import { fragments, grammar, surface } from "@aaw/aaw";
import type { GrammarArtifact, GrammarNode } from "@aaw/aaw";

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

void test("extracts grammar candidates without requiring Gherkin wording", async () => {
  const artifact = await analyze(
    ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  const create = artifact.nodes.find(
    (node) => node.kind === "operation" && node.meta?.["lemma"] === "create",
  );
  const deliveryFee = artifact.nodes.find(
    (node) => node.kind === "term" && node.text === "Delivery Fee",
  );
  const sampleName = artifact.nodes.find(
    (node) => node.kind === "value" && node.text === "Sample Flat DF",
  );

  assert.ok(create);
  assert.ok(deliveryFee);
  assert.ok(sampleName);
  assert.equal(create.resolve, "operation");
  assert.equal(deliveryFee.resolve, "leaf");
  assert.equal(sampleName.resolve, "leaf");
  assert.equal(
    artifact.nodes.some((node) => node.text === "Given"),
    false,
  );
  assert.equal(
    artifact.nodes.some((node) => node.text === "When"),
    false,
  );
  assert.equal(
    artifact.nodes.some((node) => node.text === "Then"),
    false,
  );
});

void test("exposes grammar candidate vocabularies", () => {
  assert.deepEqual(grammar.nodeKinds, ["fragment", "sentence", "operation", "term", "value"]);
  assert.deepEqual(grammar.edgeKinds, ["contains", "argument", "follows"]);
  assert.deepEqual(grammar.resolutionStages, ["fragment", "phrase", "leaf", "operation"]);
});

void test("links operations to local terms and values for inside-out resolution", async () => {
  const artifact = await analyze(
    ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  const create = requireNode(
    artifact.nodes.find(
      (node) =>
        node.kind === "operation" &&
        node.meta?.["lemma"] === "create" &&
        parentText({ artifact, node }).includes("Sample Flat DF"),
    ),
  );
  const argumentsForCreate = artifact.edges
    .filter((edge) => edge.kind === "argument" && edge.from === create.id)
    .map((edge) => artifact.nodes.find((node) => node.id === edge.to)?.text)
    .filter((text): text is string => text !== undefined);

  assert.ok(argumentsForCreate.includes("Delivery Fee"));
  assert.ok(argumentsForCreate.includes("Sample Flat DF"));
  assert.ok(argumentsForCreate.includes("2.50"));
});

void test("keeps business-rule prose as grammar candidates before intent normalization", async () => {
  const artifact = await analyze(
    ".lab/dps/specs/assignments/experiments/partial-experiment-fallback.spec.md",
  );
  const zeroComponent = artifact.nodes.find(
    (node) => node.kind === "term" && node.text === "Zero Component",
  );
  const resolved = artifact.nodes.find(
    (node) => node.kind === "operation" && node.meta?.["lemma"] === "resolve",
  );

  assert.ok(zeroComponent);
  assert.ok(resolved);
  const kinds: readonly string[] = artifact.nodes.map((node) => node.kind);

  assert.equal(kinds.includes("intent"), false);
});

async function analyze(path: string) {
  const content = await readFile(path, "utf8");

  return grammar.analyze(fragments.from(surface.parse({ path, content })));
}

function requireNode<T>(node: T | undefined): T {
  if (node === undefined) {
    assert.fail("Expected node to exist.");
  }

  return node;
}

function parentText(input: {
  readonly artifact: GrammarArtifact;
  readonly node: GrammarNode;
}): string {
  return input.artifact.nodes.find((node) => node.id === input.node.parent)?.text ?? "";
}
