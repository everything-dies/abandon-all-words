import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { advisory, fragments, grammar, surface } from "../../src/index.js";

void test("accepts a valid advisory artifact", () => {
  const result = advisory.safeParse(validArtifact());

  assert.equal(result.success, true);
});

void test("rejects unknown advisory suggestion kinds", () => {
  const artifact = validArtifact();
  const result = advisory.safeParse({
    ...artifact,
    suggestions: [
      {
        ...artifact.suggestions[0],
        kind: "command",
      },
    ],
  });

  assert.equal(result.success, false);
});

void test("mock provider returns source-backed advisory suggestions", async () => {
  const input = await advisoryInput(
    ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  const artifact = await advisory.mock().suggest(input);

  assert.equal(artifact.schemaVersion, "advisory/v0");
  assert.equal(artifact.provider.name, "mock");
  assert.ok(artifact.suggestions.length > 0);
  assert.ok(artifact.suggestions.some((suggestion) => suggestion.kind === "term"));
  assert.ok(artifact.suggestions.some((suggestion) => suggestion.kind === "operation"));
});

async function advisoryInput(path: string) {
  const content = await readFile(path, "utf8");
  const fragmentArtifact = fragments.from(surface.parse({ path, content }));

  return {
    fragments: fragmentArtifact,
    grammar: grammar.analyze(fragmentArtifact),
    glossary: [],
  };
}

function validArtifact() {
  return {
    schemaVersion: "advisory/v0",
    provider: {
      name: "mock",
      model: "deterministic",
    },
    suggestions: [
      {
        id: "suggestion-1",
        kind: "term",
        fragment: "listItem-1",
        node: "listItem-1:sentence-1:term-1",
        source: {
          text: "Delivery Fee",
          anchor: {
            path: "spec.md",
            start: {
              line: 1,
              column: 1,
            },
            end: {
              line: 1,
              column: 13,
            },
          },
        },
        sourceText: "Delivery Fee",
        confidence: 0.9,
        title: "Delivery Fee maps to glossary term",
        rationale: "The phrase matches the glossary entry title.",
        details: [
          {
            name: "candidate",
            value: "components/delivery-fee",
          },
        ],
        alternatives: [],
      },
    ],
    diagnostics: [],
  };
}
