import assert from "node:assert/strict";
import test from "node:test";

import { surface, terms, type TermEntry, type TermIndex } from "../../src/index.js";

void test("indexes glossary concepts with aliases and linked relationships", async () => {
  const index = await glossary();
  const deliveryFee = requireEntry(
    terms.find({ index, text: "DF" })[0],
    "Expected DF to resolve to Delivery Fee.",
  );
  const baseRelationship = requireRelationship(
    deliveryFee.relationships.find((relationship) => relationship.label === "Kind of"),
    "Expected Delivery Fee to have a Kind of relationship.",
  );

  assert.equal(index.schemaVersion, "terms/v0");
  assert.ok(index.entries.length > 50);
  assert.equal(deliveryFee.term, "Delivery Fee");
  assert.ok(deliveryFee.aliases.includes("delivery cost"));
  assert.equal(deliveryFee.definition, "Fee paid by the customer for delivery.");
  assert.equal(baseRelationship.targetTerm, "Base Component");
  assert.equal(
    baseRelationship.description,
    "Delivery Fee is one of the core pricing values DPS usually resolves for an order.",
  );
});

void test("uses reference glossary files as aliases without making them concept entries", async () => {
  const index = await glossary();
  const namespace = requireEntry(
    terms.find({ index, text: "APAC" })[0],
    "Expected APAC to resolve through the acronym reference.",
  );

  assert.equal(namespace.term, "Namespace");
  assert.equal(terms.find({ index, text: "Acronyms" }).length, 0);
  assert.ok(namespace.aliases.includes("APAC"));
});

void test("scans prose for bounded glossary aliases", async () => {
  const index = await glossary();
  const matches = terms.scan({
    index,
    text: "The DF changes in APAC, but scaffolding should not match SF.",
  });

  assert.deepEqual(
    matches.map((match) => [match.text, match.term]),
    [
      ["DF", "Delivery Fee"],
      ["APAC", "Namespace"],
      ["SF", "Service Fee"],
    ],
  );
});

void test("scans simple plural forms for singular glossary aliases", () => {
  const index = terms.index({
    documents: [
      {
        path: "glossary/price-scheme.md",
        content: ["# Price Scheme", "", "A pricing scheme."].join("\n"),
      },
      {
        path: "glossary/component.md",
        content: ["# Component", "", "A component."].join("\n"),
      },
    ],
  });
  const matches = terms.scan({
    index,
    text: "Open Price Schemes and review Components.",
  });

  assert.deepEqual(
    matches.map((match) => [match.text, match.term, match.alias]),
    [
      ["Price Schemes", "Price Scheme", "Price Schemes"],
      ["Components", "Component", "Components"],
    ],
  );
});

async function glossary(): Promise<TermIndex> {
  const root = ".lab/dps/glossary";
  const paths = await surface.discover(root);
  const documents = await surface.read({ paths, root });

  return terms.index({ documents });
}

void test("keeps source ids portable when documents use stable source paths", async () => {
  const index = await glossary();
  const deliveryFee = requireEntry(
    terms.find({ index, text: "Delivery Fee" })[0],
    "Expected Delivery Fee entry.",
  );
  const baseRelationship = requireRelationship(
    deliveryFee.relationships.find((relationship) => relationship.label === "Kind of"),
    "Expected Delivery Fee kind relationship.",
  );

  assert.equal(deliveryFee.id, "glossary/components/delivery-fee.md");
  assert.equal(deliveryFee.source.path, "glossary/components/delivery-fee.md");
  assert.equal(baseRelationship.targetId, "glossary/core/base-component.md");
});

void test("keeps multi-sentence definitions before the aliases line", () => {
  const index = terms.index({
    documents: [
      {
        path: "glossary/components/delivery-fee.md",
        content: [
          "# Delivery Fee",
          "",
          "First definition sentence. Second definition sentence.",
          "",
          "Aliases: DF",
        ].join("\n"),
      },
    ],
  });
  const deliveryFee = requireEntry(
    terms.find({ index, text: "DF" })[0],
    "Expected DF to resolve to Delivery Fee.",
  );

  assert.equal(deliveryFee.definition, "First definition sentence. Second definition sentence.");
});

void test("suppresses overlapping scan matches with a longest-match policy", async () => {
  const index = await glossary();
  const matches = terms.scan({
    index,
    text: "Create a Delivery Fee component.",
  });

  assert.deepEqual(
    matches.map((match) => [match.text, match.term]),
    [["Delivery Fee component", "Delivery Fee"]],
  );
});

void test("reports duplicate term and alias ambiguity diagnostics", () => {
  const index = terms.index({
    documents: [
      {
        path: "glossary/fee.md",
        content: ["# Fee", "", "A fee.", "", "Aliases: Cost"].join("\n"),
      },
      {
        path: "glossary/fee-copy.md",
        content: ["# Fee", "", "Another fee.", "", "Aliases: Charge"].join("\n"),
      },
      {
        path: "glossary/expense.md",
        content: ["# Expense", "", "An expense.", "", "Aliases: Cost"].join("\n"),
      },
    ],
  });

  assert.deepEqual(
    index.diagnostics.map((diagnostic) => diagnostic.code),
    ["term.duplicate", "term.alias.conflict", "term.alias.conflict"],
  );
});

function requireEntry(entry: TermEntry | undefined, message: string): TermEntry {
  if (entry === undefined) {
    assert.fail(message);
  }

  return entry;
}

function requireRelationship<T>(relationship: T | undefined, message: string): T {
  if (relationship === undefined) {
    assert.fail(message);
  }

  return relationship;
}
