import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  classification,
  surface,
  terms,
  tree,
  type ClassificationArtifact,
  type SemanticTree,
  type TermIndex,
} from "../../src/index.js";

void test("classifies deterministic glossary term spans in DPS statements", async () => {
  const artifact = classification.from({
    tree: await specTree(
      "specs/price-schemes/components/delivery-fee/create-flat.spec.md",
      ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
    ),
    terms: await glossary(),
  });
  const deliveryFeeComponent = requireSpan(
    artifact.spans.find((span) => span.text === "Delivery Fee component"),
    "Expected Delivery Fee component span.",
  );
  const deliveryFee = requireSpan(
    artifact.spans.find((span) => span.text === "Delivery Fee"),
    "Expected Delivery Fee span.",
  );

  assert.equal(artifact.schemaVersion, "classification/v0");
  assert.equal(artifact.inputs.tree.schemaVersion, "tree/v0");
  assert.equal(artifact.inputs.terms.schemaVersion, "terms/v0");
  assert.equal(artifact.inputs.tree.hash.startsWith("sha256:"), true);
  assert.equal(artifact.inputs.terms.hash.startsWith("sha256:"), true);
  assert.equal(artifact.hash.startsWith("sha256:"), true);
  assert.deepEqual(artifact.provenance, {
    origin: "deterministic",
    stage: "classification",
    source: "classification.from",
    inputHashes: {
      tree: artifact.inputs.tree.hash,
      terms: artifact.inputs.terms.hash,
    },
  });
  assert.equal(deliveryFeeComponent.kind, "term");
  assert.equal(deliveryFeeComponent.sourceHash.startsWith("sha256:"), true);
  assert.equal(deliveryFeeComponent.contentHash.startsWith("sha256:"), true);
  assert.deepEqual(
    deliveryFeeComponent.candidates.map((candidate) => candidate.term),
    ["Delivery Fee"],
  );
  assert.deepEqual(deliveryFeeComponent.provenance, [
    {
      origin: "deterministic",
      stage: "term-scan",
      source: "terms.scan",
      inputHashes: {
        tree: artifact.inputs.tree.hash,
        terms: artifact.inputs.terms.hash,
      },
    },
  ]);
  assert.equal(deliveryFee.nodeId.includes("specs/price-schemes"), true);
  assert.equal(deliveryFee.start >= 0, true);
});

void test("classifies deterministic operation spans in DPS statements", () => {
  const artifact = classification.from({
    tree: tree.sectionize({
      document: {
        path: "specs/operations.md",
        content: [
          "# Create a flat Delivery Fee component",
          "",
          "## Visible workflow",
          "",
          "- Open Price Schemes.",
          "- Choose Components.",
          "- Save the component.",
          "",
          "## Expected outcome",
          "",
          "- A saved confirmation appears.",
        ].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [
        {
          path: "glossary/delivery-fee.md",
          content: ["# Delivery Fee", "", "Delivery fee."].join("\n"),
        },
      ],
    }),
  });
  const spans = artifact.spans.filter((span) => span.kind === "operation");

  assert.deepEqual(
    spans.map((span) => [
      span.text,
      span.candidates.map((candidate) => candidate.operationId),
      span.source.anchor.start.line,
    ]),
    [
      ["Create", ["create"], 1],
      ["Open", ["open"], 5],
      ["Choose", ["choose"], 6],
      ["Save", ["save"], 7],
      ["saved", ["save"], 11],
      ["appears", ["appear"], 11],
    ],
  );
  assert.deepEqual(spans[0]?.provenance, [
    {
      origin: "deterministic",
      stage: "operation-scan",
      source: "operations.scan",
      inputHashes: {
        tree: artifact.inputs.tree.hash,
        terms: artifact.inputs.terms.hash,
      },
    },
  ]);
});

void test("classifies operation spans in table cells", () => {
  const artifact = classification.from({
    tree: tree.sectionize({
      document: {
        path: "specs/table-operations.md",
        content: [
          "# Table Operations",
          "",
          "## Input",
          "",
          "| Field | Value |",
          "| --- | --- |",
          "| Flat Delivery Fee | Checked |",
        ].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [
        {
          path: "glossary/delivery-fee.md",
          content: ["# Delivery Fee", "", "Delivery fee."].join("\n"),
        },
      ],
    }),
  });
  const span = requireSpan(
    artifact.spans.find(
      (candidate) => candidate.kind === "operation" && candidate.text === "Checked",
    ),
    "Expected Checked operation span.",
  );

  assert.equal(span.kind, "operation");
  assert.deepEqual(
    span.candidates.map((candidate) => candidate.operationId),
    ["check"],
  );
  assert.equal(span.source.anchor.start.line, 7);
});

void test("keeps exact-span glossary ambiguity visible as candidates and diagnostics", () => {
  const artifact = classification.from({
    tree: tree.sectionize({
      document: {
        path: "specs/example.md",
        content: ["# Example", "", "## Expected outcome", "", "Use Cost."].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [
        {
          path: "glossary/fee.md",
          content: ["# Fee", "", "A fee.", "", "Aliases: Cost"].join("\n"),
        },
        {
          path: "glossary/expense.md",
          content: ["# Expense", "", "An expense.", "", "Aliases: Cost"].join("\n"),
        },
      ],
    }),
  });
  const span = requireSpan(
    artifact.spans.find((candidate) => candidate.kind === "term"),
    "Expected Cost span.",
  );
  const termSpan = requireTermSpan(span, "Expected Cost to classify as a term span.");

  assert.equal(termSpan.text, "Cost");
  assert.deepEqual(
    termSpan.candidates.map((candidate) => candidate.term),
    ["Expense", "Fee"],
  );
  assert.deepEqual(
    artifact.diagnostics.map((diagnostic) => diagnostic.code),
    ["classification.term.ambiguous"],
  );
  assert.deepEqual(artifact.diagnostics[0]?.anchor, termSpan.source.anchor);
});

void test("anchors classified spans to source text even when markdown syntax is stripped", () => {
  const artifact = classification.from({
    tree: tree.sectionize({
      document: {
        path: "specs/linked.md",
        content: [
          "# Linked",
          "",
          "## Expected outcome",
          "",
          "Use [Delivery Fee](./delivery-fee.md).",
        ].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [
        {
          path: "glossary/delivery-fee.md",
          content: ["# Delivery Fee", "", "Delivery fee."].join("\n"),
        },
      ],
    }),
  });
  const span = requireSpan(
    artifact.spans.find((candidate) => candidate.kind === "term"),
    "Expected Delivery Fee span.",
  );

  assert.equal(span.text, "Delivery Fee");
  assert.equal(span.source.text, "Delivery Fee");
  assert.equal(span.source.anchor.path, "specs/linked.md");
  assert.equal(span.source.anchor.start.line, 5);
  assert.equal(span.source.anchor.start.column, 6);
  assert.equal(span.source.anchor.end.line, 5);
  assert.equal(span.source.anchor.end.column, 18);
});

void test("anchors classified spans after list markers", () => {
  const artifact = classification.from({
    tree: tree.sectionize({
      document: {
        path: "specs/list.md",
        content: ["# List", "", "## Expected outcome", "", "- Use Delivery Fee."].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [
        {
          path: "glossary/delivery-fee.md",
          content: ["# Delivery Fee", "", "Delivery fee."].join("\n"),
        },
      ],
    }),
  });
  const span = requireSpan(
    artifact.spans.find((candidate) => candidate.kind === "term"),
    "Expected Delivery Fee span.",
  );

  assert.equal(span.source.anchor.path, "specs/list.md");
  assert.equal(span.source.anchor.start.line, 5);
  assert.equal(span.source.anchor.start.column, 7);
  assert.equal(span.source.anchor.end.column, 19);
});

void test("classifies deterministic glossary term spans in table cells", () => {
  const artifact = classification.from({
    tree: tree.sectionize({
      document: {
        path: "specs/table.md",
        content: [
          "# Table",
          "",
          "## Required checks",
          "",
          "| Field | Value |",
          "| --- | --- |",
          "| Component | Delivery Fee |",
          "| Alias | DF |",
        ].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [
        {
          path: "glossary/delivery-fee.md",
          content: ["# Delivery Fee", "", "Delivery fee.", "", "Aliases: DF"].join("\n"),
        },
      ],
    }),
  });
  const tableCell = requireSpan(
    artifact.nodes.find(
      (node) => node.nodeKind === "tableCell" && node.source.text === "Delivery Fee",
    ),
    "Expected Delivery Fee table cell to be classified as a source statement.",
  );
  const span = requireSpan(
    artifact.spans.find((candidate) => candidate.nodeId === tableCell.id),
    "Expected Delivery Fee table cell span.",
  );

  assert.equal(tableCell.meta?.["column"], "Value");
  assert.equal(tableCell.meta?.["row"], 1);
  assert.equal(span.text, "Delivery Fee");
  assert.equal(span.source.anchor.path, "specs/table.md");
  assert.equal(span.source.anchor.start.line, 7);
});

void test("classifies deterministic glossary term spans in table header cells", () => {
  const artifact = classification.from({
    tree: tree.sectionize({
      document: {
        path: "specs/header-table.md",
        content: [
          "# Header Table",
          "",
          "## Required checks",
          "",
          "| From distance | To distance | Delivery Fee |",
          "| --- | --- | --- |",
          '| "0" | "2" | "1.50" |',
        ].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [
        {
          path: "glossary/delivery-fee.md",
          content: ["# Delivery Fee", "", "Delivery fee."].join("\n"),
        },
      ],
    }),
  });
  const tableCell = requireSpan(
    artifact.nodes.find(
      (node) => node.nodeKind === "tableCell" && node.source.text === "Delivery Fee",
    ),
    "Expected Delivery Fee header cell to be classified as a source statement.",
  );
  const span = requireSpan(
    artifact.spans.find((candidate) => candidate.nodeId === tableCell.id),
    "Expected Delivery Fee header cell span.",
  );

  assert.equal(tableCell.meta?.["header"], true);
  assert.equal(tableCell.meta?.["column"], "Delivery Fee");
  assert.equal(span.source.anchor.start.line, 5);
});

void test("classifies term spans in scenario titles", () => {
  const artifact = classification.from({
    tree: tree.sectionize({
      document: {
        path: "specs/title.md",
        content: [
          "# Create an Automatic Scheme Assignment with vendor filters",
          "",
          "## Assignment configuration",
          "",
          "- Save the assignment.",
        ].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [
        {
          path: "glossary/automatic-scheme-assignment.md",
          content: [
            "# Automatic Scheme Assignment",
            "",
            "Automatic scheme assignment.",
            "",
            "Aliases: Automatic Assignment",
          ].join("\n"),
        },
        {
          path: "glossary/vendor-group-filter.md",
          content: [
            "# Vendor Group Filter",
            "",
            "Vendor filter.",
            "",
            "Aliases: vendor filter",
          ].join("\n"),
        },
        {
          path: "glossary/assignment.md",
          content: ["# Assignment", "", "Assignment.", "", "Aliases: assignment"].join("\n"),
        },
      ],
    }),
  });

  assert.deepEqual(
    artifact.spans
      .filter((span) => span.kind === "term")
      .map((span) => [span.text, span.source.anchor.start.line]),
    [
      ["Automatic Scheme Assignment", 1],
      ["vendor filters", 1],
      ["assignment", 5],
    ],
  );
  assert.equal(artifact.spans.find((span) => span.kind === "term")?.source.anchor.start.column, 13);
});

void test("does not classify partial glossary matches inside quoted literals", () => {
  const artifact = classification.from({
    tree: tree.sectionize({
      document: {
        path: "specs/quoted-literals.md",
        content: [
          "# Quoted Literals",
          "",
          "## Required checks",
          "",
          'Create Delivery Fee named "Sample Flat DF".',
          'Show "Delivery Fee" in the component list.',
          'Do not read "Testing flat Delivery Fee creation" as a term assertion.',
          'Select "restaurants" as the vertical value.',
        ].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [
        {
          path: "glossary/delivery-fee.md",
          content: ["# Delivery Fee", "", "Delivery fee.", "", "Aliases: DF"].join("\n"),
        },
        {
          path: "glossary/vendor.md",
          content: ["# Vendor", "", "Vendor.", "", "Aliases: restaurant"].join("\n"),
        },
      ],
    }),
  });

  assert.deepEqual(
    artifact.spans.filter((span) => span.kind === "term").map((span) => span.text),
    ["Delivery Fee", "Delivery Fee"],
  );
  assert.deepEqual(
    artifact.spans
      .filter((span) => span.kind === "term")
      .map((span) => span.source.anchor.start.line),
    [5, 6],
  );
});

void test("does not classify quoted enum values inside table value cells", () => {
  const artifact = classification.from({
    tree: tree.sectionize({
      document: {
        path: "specs/quoted-table-values.md",
        content: [
          "# Quoted Table Values",
          "",
          "## Input",
          "",
          "| Input field | Value |",
          "| --- | --- |",
          '| Delivery Type | "Platform Delivery" |',
        ].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [
        {
          path: "glossary/delivery-type.md",
          content: [
            "# Delivery Type",
            "",
            "Delivery type.",
            "",
            "Aliases: Delivery Type, Platform Delivery",
          ].join("\n"),
        },
      ],
    }),
  });

  assert.deepEqual(
    artifact.spans.map((span) => span.text),
    ["Delivery Type"],
  );
});

void test("produces stable hashes for the same tree and term index", () => {
  const first = classifySimple("Use Delivery Fee.");
  const second = classifySimple("Use Delivery Fee.");
  const changed = classifySimple("Use Service Fee.");

  assert.equal(first.hash, second.hash);
  assert.equal(first.spans[0]?.hash, second.spans[0]?.hash);
  assert.notEqual(first.hash, changed.hash);
});

async function glossary(): Promise<TermIndex> {
  const root = ".lab/dps/glossary";
  const paths = await surface.discover(root);
  const documents = await surface.read({ paths, root });

  return terms.index({ documents });
}

async function specTree(sourcePath: string, filePath: string): Promise<SemanticTree> {
  return tree.sectionize({
    document: {
      path: sourcePath,
      content: await readFile(filePath, "utf8"),
    },
  });
}

function classifySimple(text: string): ClassificationArtifact {
  return classification.from({
    tree: tree.sectionize({
      document: {
        path: "specs/simple.md",
        content: ["# Simple", "", "## Expected outcome", "", text].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [
        {
          path: "glossary/delivery-fee.md",
          content: ["# Delivery Fee", "", "Delivery fee.", "", "Aliases: DF"].join("\n"),
        },
        {
          path: "glossary/service-fee.md",
          content: ["# Service Fee", "", "Service fee.", "", "Aliases: SF"].join("\n"),
        },
      ],
    }),
  });
}

function requireSpan<T>(span: T | undefined, message: string): T {
  if (span === undefined) {
    assert.fail(message);
  }

  return span;
}

function requireTermSpan(
  span: ClassificationArtifact["spans"][number],
  message: string,
): Extract<ClassificationArtifact["spans"][number], { kind: "term" }> {
  if (span.kind !== "term") {
    assert.fail(message);
  }

  return span;
}
