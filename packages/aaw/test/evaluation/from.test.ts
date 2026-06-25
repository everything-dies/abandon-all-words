import assert from "node:assert/strict";
import test from "node:test";

import {
  advisory,
  classification,
  evaluation,
  terms,
  tree,
  type AdvisoryArtifact,
  type AdvisorySuggestion,
  type GroundTruthArtifact,
  type OperationId,
  type SourceAnchor,
  type SourceReference,
} from "@aaw/aaw";

const sourcePath = "specs/eval.md";

void test("scores deterministic and advisory term spans against ground truth", () => {
  const classified = classification.from({
    tree: tree.sectionize({
      document: {
        path: sourcePath,
        content: [
          "# Eval",
          "",
          "## Expected outcome",
          "",
          "Use Delivery Fee.",
          "",
          "Use Service Fee.",
          "",
          "Use Customer Charge.",
          "",
          "Use Cost.",
        ].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [
        term({ id: "components/delivery-fee", term: "Delivery Fee" }),
        term({ id: "components/service-fee", term: "Service Fee" }),
        term({ aliases: ["Cost"], id: "components/fee", term: "Fee" }),
        term({ aliases: ["Cost"], id: "components/expense", term: "Expense" }),
      ],
    }),
  });
  const truth = groundTruth();
  const artifact = evaluation.from({
    advisory: advisoryArtifact({
      suggestions: [
        suggestion({
          id: "advisory-delivery-fee",
          label: label("delivery-fee"),
          termId: "glossary/components/delivery-fee.md",
        }),
        suggestion({
          id: "advisory-customer-fee",
          label: label("customer-fee"),
          termId: "glossary/components/customer-fee.md",
        }),
        suggestion({
          id: "advisory-cost",
          label: label("cost"),
          termId: "glossary/components/expense.md",
        }),
      ],
    }),
    classification: classified,
    truth,
  });

  assert.equal(artifact.schemaVersion, "evaluation/v0");
  assert.equal(artifact.inputs.classification.hash, classified.hash);
  assert.deepEqual(artifact.summary.agreement, {
    agreement: 1,
    "deterministic-only": 1,
    "advisory-only": 1,
    conflict: 1,
  });
  assert.equal(artifact.summary.labels, 4);
  assert.equal(artifact.summary.outcomes, 4);
  assert.deepEqual(artifact.summary.deterministic, {
    correct: 2,
    partial: 1,
    missing: 1,
    wrong: 0,
    extra: 0,
  });
  assert.deepEqual(artifact.summary.advisory, {
    correct: 2,
    partial: 0,
    missing: 1,
    wrong: 1,
    extra: 0,
  });
  assert.deepEqual(
    artifact.outcomes.map((outcome) => ({
      id: outcome.labelId,
      agreement: outcome.agreement,
      deterministic: outcome.deterministic.status,
      advisory: outcome.advisory?.status,
    })),
    [
      {
        id: "delivery-fee",
        agreement: "agreement",
        deterministic: "correct",
        advisory: "correct",
      },
      {
        id: "service-fee",
        agreement: "deterministic-only",
        deterministic: "correct",
        advisory: "missing",
      },
      {
        id: "customer-fee",
        agreement: "advisory-only",
        deterministic: "missing",
        advisory: "correct",
      },
      {
        id: "cost",
        agreement: "conflict",
        deterministic: "partial",
        advisory: "wrong",
      },
    ],
  );
});

void test("records advisory diagnostics as eval diagnostics without aborting", () => {
  const classified = classification.from({
    tree: tree.sectionize({
      document: {
        path: sourcePath,
        content: ["# Eval", "", "## Expected outcome", "", "Use Delivery Fee."].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [term({ id: "components/delivery-fee", term: "Delivery Fee" })],
    }),
  });
  const artifact = evaluation.from({
    advisory: advisory.artifact({
      provider: {
        name: "ollama",
        model: "missing",
      },
      result: {
        ok: false,
        error: {
          kind: "model-missing",
          model: "missing",
          provider: "ollama",
        },
      },
    }),
    classification: classified,
    truth: {
      schemaVersion: "ground-truth/v0",
      adjudication: {
        by: "test",
      },
      labels: [label("delivery-fee")],
    },
  });

  assert.equal(artifact.summary.advisory?.missing, 1);
  assert.deepEqual(
    artifact.diagnostics.map((diagnostic) => diagnostic.code),
    ["evaluation.advisory.advisory.model.missing"],
  );
});

void test("scores deterministic and advisory operation spans against ground truth", () => {
  const classified = classification.from({
    tree: tree.sectionize({
      document: {
        path: sourcePath,
        content: [
          "# Eval",
          "",
          "## Visible workflow",
          "",
          "Open Price Schemes.",
          "",
          "Save the component.",
          "",
          "## Expected outcome",
          "",
          "A saved confirmation appears.",
        ].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [term({ id: "components/delivery-fee", term: "Delivery Fee" })],
    }),
  });
  const artifact = evaluation.from({
    advisory: advisoryArtifact({
      suggestions: [
        operationSuggestion({
          id: "advisory-open",
          label: operationLabel("open"),
          operationId: "open",
        }),
        operationSuggestion({
          id: "advisory-save",
          label: operationLabel("save"),
          operationId: "create",
        }),
        operationSuggestion({
          id: "advisory-appear",
          label: operationLabel("appear"),
          operationId: "show",
        }),
      ],
    }),
    classification: classified,
    truth: {
      schemaVersion: "ground-truth/v0",
      adjudication: {
        by: "test",
      },
      labels: [operationLabel("open"), operationLabel("save"), operationLabel("appear")],
    },
  });

  assert.deepEqual(artifact.summary.deterministic, {
    correct: 3,
    partial: 0,
    missing: 0,
    wrong: 0,
    extra: 1,
  });
  assert.deepEqual(artifact.summary.advisory, {
    correct: 1,
    partial: 1,
    missing: 1,
    wrong: 1,
    extra: 0,
  });
  assert.deepEqual(
    artifact.outcomes.map((outcome) => ({
      id: outcome.labelId,
      kind: outcome.labelKind,
      expected: outcome.expectedOperationIds,
      deterministic: outcome.deterministic.operationIds,
      deterministicStatus: outcome.deterministic.status,
      advisory: outcome.advisory?.operationIds,
      advisoryStatus: outcome.advisory?.status,
    })),
    [
      {
        id: "open",
        kind: "operation",
        expected: ["open"],
        deterministic: ["open"],
        deterministicStatus: "correct",
        advisory: ["open"],
        advisoryStatus: "correct",
      },
      {
        id: "save",
        kind: "operation",
        expected: ["save"],
        deterministic: ["save"],
        deterministicStatus: "correct",
        advisory: ["create"],
        advisoryStatus: "wrong",
      },
      {
        id: "appear",
        kind: "operation",
        expected: ["appear"],
        deterministic: ["appear"],
        deterministicStatus: "correct",
        advisory: ["show"],
        advisoryStatus: "partial",
      },
      {
        id: undefined,
        kind: "operation",
        expected: [],
        deterministic: ["save"],
        deterministicStatus: "extra",
        advisory: [],
        advisoryStatus: "missing",
      },
    ],
  );
  assert.deepEqual(
    artifact.outcomes.find((outcome) => outcome.labelId === "appear")?.advisory
      ?.partialOperationIds,
    ["show"],
  );
});

void test("scores operation polarity opposites as wrong instead of partial", () => {
  const classified = classification.from({
    tree: tree.sectionize({
      document: {
        path: sourcePath,
        content: ["# Eval", "", "## Expected outcome", "", "The save fails."].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [term({ id: "components/delivery-fee", term: "Delivery Fee" })],
    }),
  });
  const source = sourceReference({
    column: 10,
    line: 5,
    text: "fails",
  });
  const artifact = evaluation.from({
    advisory: advisoryArtifact({
      suggestions: [
        operationSuggestion({
          id: "advisory-fails",
          label: {
            id: "fail",
            kind: "operation",
            operationIds: ["fail"],
            source,
          },
          operationId: "succeed",
        }),
      ],
    }),
    classification: classified,
    truth: {
      schemaVersion: "ground-truth/v0",
      adjudication: {
        by: "test",
      },
      labels: [
        {
          id: "fail",
          kind: "operation",
          operationIds: ["fail"],
          source,
        },
      ],
    },
  });
  const outcome = artifact.outcomes.find((item) => item.labelId === "fail");

  assert.equal(outcome?.deterministic.status, "correct");
  assert.equal(outcome?.advisory?.status, "wrong");
  assert.deepEqual(outcome?.advisory?.partialOperationIds, []);
});

void test("scores statement-level operation labels by contained operation spans", () => {
  const classified = classification.from({
    tree: tree.sectionize({
      document: {
        path: sourcePath,
        content: [
          "# Eval",
          "",
          "## Visible workflow",
          "",
          "Open Price Schemes and choose Components.",
          "",
          "## Expected outcome",
          "",
          "A saved confirmation appears.",
        ].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [term({ id: "components/delivery-fee", term: "Delivery Fee" })],
    }),
  });
  const artifact = evaluation.from({
    classification: classified,
    truth: {
      schemaVersion: "ground-truth/v0",
      adjudication: {
        by: "test",
      },
      labels: [
        {
          id: "visible-workflow",
          kind: "operation",
          source: sourceReference({
            column: 1,
            line: 5,
            text: "Open Price Schemes and choose Components.",
          }),
          operationIds: ["choose", "open"],
        },
        {
          id: "saved-confirmation",
          kind: "operation",
          source: sourceReference({
            column: 1,
            line: 9,
            text: "A saved confirmation appears.",
          }),
          operationIds: ["appear"],
        },
      ],
    },
  });

  assert.deepEqual(artifact.summary.deterministic, {
    correct: 1,
    partial: 1,
    missing: 0,
    wrong: 0,
    extra: 0,
  });
  assert.equal(artifact.summary.outcomes, 2);
  assert.deepEqual(
    artifact.outcomes.map((outcome) => ({
      id: outcome.labelId,
      deterministic: outcome.deterministic.operationIds,
      extra: outcome.deterministic.extraOperationIds,
      status: outcome.deterministic.status,
    })),
    [
      {
        id: "visible-workflow",
        deterministic: ["choose", "open"],
        extra: [],
        status: "correct",
      },
      {
        id: "saved-confirmation",
        deterministic: ["appear", "save"],
        extra: ["save"],
        status: "partial",
      },
    ],
  );
});

void test("counts labeled negative spans as extra predictions", () => {
  const classified = classification.from({
    tree: tree.sectionize({
      document: {
        path: sourcePath,
        content: ["# Eval", "", "## Expected outcome", "", "Use Fee."].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [term({ id: "components/fee", term: "Fee" })],
    }),
  });
  const artifact = evaluation.from({
    classification: classified,
    truth: {
      schemaVersion: "ground-truth/v0",
      adjudication: {
        by: "test",
        notes: "Fee is intentionally not a domain term in this negative label.",
      },
      labels: [
        {
          ...negativeLabel({
            id: "fee-not-term",
            line: 5,
            text: "Fee",
          }),
        },
      ],
    },
  });
  const [outcome] = artifact.outcomes;

  assert.equal(outcome?.kind, "labeled");
  assert.equal(outcome?.deterministic.status, "extra");
  assert.deepEqual(outcome?.expectedTermIds, []);
  assert.deepEqual(outcome?.deterministic.extraTermIds, ["glossary/components/fee.md"]);
});

void test("counts advisory term suggestions without term ids on negative labels as extra", () => {
  const classified = classification.from({
    tree: tree.sectionize({
      document: {
        path: sourcePath,
        content: ["# Eval", "", "## Expected outcome", "", "Use Surprise Charge."].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [term({ id: "components/delivery-fee", term: "Delivery Fee" })],
    }),
  });
  const source = sourceReference({
    line: 5,
    text: "Surprise Charge",
  });
  const artifact = evaluation.from({
    advisory: advisoryArtifact({
      suggestions: [
        suggestion({
          id: "advisory-surprise-charge",
          source,
        }),
      ],
    }),
    classification: classified,
    truth: {
      schemaVersion: "ground-truth/v0",
      adjudication: {
        by: "test",
      },
      labels: [
        {
          id: "surprise-charge-not-term",
          kind: "term",
          source,
          termIds: [],
        },
      ],
    },
  });
  const [outcome] = artifact.outcomes;

  assert.equal(outcome?.kind, "labeled");
  assert.equal(outcome?.advisory?.status, "extra");
  assert.equal(outcome?.advisory?.unresolved, 1);
  assert.deepEqual(outcome?.advisory?.termIds, []);
  assert.equal(artifact.summary.advisory?.extra, 1);
});

void test("counts predictions outside labeled sources as unlabeled false positives", () => {
  const classified = classification.from({
    tree: tree.sectionize({
      document: {
        path: sourcePath,
        content: ["# Eval", "", "## Expected outcome", "", "Use Delivery Fee and Fee."].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [
        term({ id: "components/delivery-fee", term: "Delivery Fee" }),
        term({ id: "components/fee", term: "Fee" }),
      ],
    }),
  });
  const artifact = evaluation.from({
    classification: classified,
    truth: {
      schemaVersion: "ground-truth/v0",
      adjudication: {
        by: "test",
      },
      labels: [label("delivery-fee")],
    },
  });
  const unlabeled = artifact.outcomes.find((outcome) => outcome.kind === "unlabeled");

  assert.equal(artifact.summary.labels, 1);
  assert.equal(artifact.summary.outcomes, 2);
  assert.equal(unlabeled?.source.text, "Fee");
  assert.equal(unlabeled?.deterministic.status, "extra");
  assert.deepEqual(unlabeled?.deterministic.termIds, ["glossary/components/fee.md"]);
});

void test("counts advisory term suggestions outside labeled sources as unlabeled false positives", () => {
  const classified = classification.from({
    tree: tree.sectionize({
      document: {
        path: sourcePath,
        content: ["# Eval", "", "## Expected outcome", "", "Use Surprise Charge."].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [term({ id: "components/delivery-fee", term: "Delivery Fee" })],
    }),
  });
  const artifact = evaluation.from({
    advisory: advisoryArtifact({
      suggestions: [
        suggestion({
          id: "advisory-surprise-charge",
          source: sourceReference({
            line: 5,
            text: "Surprise Charge",
          }),
        }),
      ],
    }),
    classification: classified,
    truth: {
      schemaVersion: "ground-truth/v0",
      adjudication: {
        by: "test",
      },
      labels: [],
    },
  });
  const outcome = artifact.outcomes.find((item) => item.source.text === "Surprise Charge");

  assert.equal(artifact.summary.labels, 0);
  assert.equal(artifact.summary.outcomes, 2);
  assert.equal(outcome?.kind, "unlabeled");
  assert.equal(outcome?.agreement, "advisory-only");
  assert.equal(outcome?.advisory?.status, "extra");
  assert.equal(outcome?.advisory?.unresolved, 1);
});

void test("does not score advisory term ids hidden in generic details", () => {
  const classified = classification.from({
    tree: tree.sectionize({
      document: {
        path: sourcePath,
        content: ["# Eval", "", "## Expected outcome", "", "Use Delivery Fee."].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [term({ id: "components/delivery-fee", term: "Delivery Fee" })],
    }),
  });
  const artifact = evaluation.from({
    advisory: advisoryArtifact({
      suggestions: [
        suggestion({
          details: [
            {
              name: "termId",
              value: "glossary/components/delivery-fee.md",
            },
          ],
          id: "advisory-delivery-fee-details-only",
          label: label("delivery-fee"),
        }),
      ],
    }),
    classification: classified,
    truth: {
      schemaVersion: "ground-truth/v0",
      adjudication: {
        by: "test",
      },
      labels: [label("delivery-fee")],
    },
  });
  const [outcome] = artifact.outcomes;

  assert.equal(outcome?.agreement, "conflict");
  assert.equal(outcome?.advisory?.status, "wrong");
  assert.equal(outcome?.advisory?.unresolved, 1);
  assert.deepEqual(outcome?.advisory?.termIds, []);
});

void test("scores deterministic-only output when no advisory artifact is provided", () => {
  const classified = classification.from({
    tree: tree.sectionize({
      document: {
        path: sourcePath,
        content: ["# Eval", "", "## Expected outcome", "", "Use Delivery Fee."].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [term({ id: "components/delivery-fee", term: "Delivery Fee" })],
    }),
  });
  const artifact = evaluation.from({
    classification: classified,
    truth: {
      schemaVersion: "ground-truth/v0",
      adjudication: {
        by: "test",
      },
      labels: [label("delivery-fee")],
    },
  });

  assert.equal(artifact.inputs.advisory, undefined);
  assert.equal(artifact.summary.advisory, undefined);
  assert.deepEqual(artifact.summary.agreement, {
    agreement: 0,
    "deterministic-only": 1,
    "advisory-only": 0,
    conflict: 0,
  });
  assert.equal(artifact.outcomes[0]?.deterministic.status, "correct");
  assert.equal(artifact.outcomes[0]?.advisory?.status, "missing");
});

void test("produces stable eval artifacts for identical inputs", () => {
  const classified = classification.from({
    tree: tree.sectionize({
      document: {
        path: sourcePath,
        content: ["# Eval", "", "## Expected outcome", "", "Use Delivery Fee."].join("\n"),
      },
    }),
    terms: terms.index({
      documents: [term({ id: "components/delivery-fee", term: "Delivery Fee" })],
    }),
  });
  const truth = {
    schemaVersion: "ground-truth/v0" as const,
    adjudication: {
      by: "test",
    },
    labels: [label("delivery-fee")],
  };

  assert.deepEqual(
    evaluation.from({
      classification: classified,
      truth,
    }),
    evaluation.from({
      classification: classified,
      truth,
    }),
  );
});

function groundTruth(): GroundTruthArtifact {
  return {
    schemaVersion: "ground-truth/v0",
    adjudication: {
      by: "test",
      notes: "Small hand-labeled sample for deterministic-vs-advisory term-span evaluation.",
    },
    labels: [label("delivery-fee"), label("service-fee"), label("customer-fee"), label("cost")],
  };
}

function label(id: "cost" | "customer-fee" | "delivery-fee" | "service-fee") {
  const labels = {
    "delivery-fee": {
      line: 5,
      termId: "glossary/components/delivery-fee.md",
      text: "Delivery Fee",
    },
    "service-fee": {
      line: 7,
      termId: "glossary/components/service-fee.md",
      text: "Service Fee",
    },
    "customer-fee": {
      line: 9,
      termId: "glossary/components/customer-fee.md",
      text: "Customer Charge",
    },
    cost: {
      line: 11,
      termId: "glossary/components/fee.md",
      text: "Cost",
    },
  };
  const item = labels[id];

  return {
    id,
    kind: "term" as const,
    source: {
      text: item.text,
      anchor: anchor({
        line: item.line,
        text: item.text,
      }),
    },
    termIds: [item.termId],
  };
}

function suggestion(input: {
  readonly details?: AdvisorySuggestion["details"];
  readonly id: string;
  readonly label?: ReturnType<typeof label>;
  readonly source?: SourceReference;
  readonly termId?: string;
}): AdvisorySuggestion {
  const source = input.source ?? input.label?.source;

  if (source === undefined) {
    throw new Error("Expected a suggestion source.");
  }

  return {
    id: input.id,
    kind: "term",
    fragment: "",
    node: "",
    source,
    sourceText: source.text,
    confidence: 0.9,
    ...(input.termId === undefined ? {} : { termId: input.termId }),
    title: `Term suggestion for ${source.text}`,
    rationale: "Test advisory suggestion.",
    details: input.details ?? [],
    alternatives: [],
  };
}

function operationSuggestion(input: {
  readonly id: string;
  readonly label: { readonly source: SourceReference } & Record<string, unknown>;
  readonly operationId?: OperationId;
}): AdvisorySuggestion {
  return {
    id: input.id,
    kind: "operation",
    fragment: "",
    node: "",
    source: input.label.source,
    sourceText: input.label.source.text,
    confidence: 0.9,
    ...(input.operationId === undefined ? {} : { operationId: input.operationId }),
    title: `Operation suggestion for ${input.label.source.text}`,
    rationale: "Test advisory operation suggestion.",
    details: [],
    alternatives: [],
  };
}

function negativeLabel(input: {
  readonly id: string;
  readonly line: number;
  readonly text: string;
}) {
  return {
    id: input.id,
    kind: "term" as const,
    source: {
      text: input.text,
      anchor: anchor({
        line: input.line,
        text: input.text,
      }),
    },
    termIds: [],
  };
}

function operationLabel(id: "appear" | "open" | "save") {
  const labels = {
    appear: {
      column: 22,
      line: 11,
      operationId: "appear",
      text: "appears",
    },
    open: {
      column: 1,
      line: 5,
      operationId: "open",
      text: "Open",
    },
    save: {
      column: 1,
      line: 7,
      operationId: "save",
      text: "Save",
    },
  } satisfies Record<
    string,
    {
      readonly column: number;
      readonly line: number;
      readonly operationId: OperationId;
      readonly text: string;
    }
  >;
  const item = labels[id];

  return {
    id,
    kind: "operation" as const,
    source: {
      text: item.text,
      anchor: anchorAt({
        column: item.column,
        line: item.line,
        text: item.text,
      }),
    },
    operationIds: [item.operationId],
  };
}

function advisoryArtifact(input: {
  readonly suggestions: readonly AdvisorySuggestion[];
}): AdvisoryArtifact {
  return {
    schemaVersion: "advisory/v0",
    provider: {
      name: "test",
      model: "static",
    },
    suggestions: input.suggestions,
    diagnostics: [],
  };
}

function term(input: {
  readonly aliases?: readonly string[];
  readonly id: string;
  readonly term: string;
}) {
  return {
    path: `glossary/${input.id}.md`,
    content: [
      `# ${input.term}`,
      "",
      `${input.term}.`,
      "",
      ...(input.aliases === undefined ? [] : [`Aliases: ${input.aliases.join(", ")}`]),
    ].join("\n"),
  };
}

function anchor(input: { readonly line: number; readonly text: string }): SourceAnchor {
  return anchorAt({
    column: 5,
    line: input.line,
    text: input.text,
  });
}

function anchorAt(input: {
  readonly column: number;
  readonly line: number;
  readonly text: string;
}): SourceAnchor {
  return {
    path: sourcePath,
    start: {
      line: input.line,
      column: input.column,
    },
    end: {
      line: input.line,
      column: input.column + input.text.length,
    },
  };
}

function sourceReference(input: {
  readonly column?: number;
  readonly line: number;
  readonly text: string;
}): SourceReference {
  return {
    text: input.text,
    anchor:
      input.column === undefined
        ? anchor(input)
        : anchorAt({
            column: input.column,
            line: input.line,
            text: input.text,
          }),
  };
}
