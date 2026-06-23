import assert from "node:assert/strict";
import test from "node:test";

import { createFlatBinding, termIds } from "../../.lab/dps/bindings/create-flat.js";
import { resolveHandler, resolveTerm } from "../../src/execution/binding.js";
import { runner } from "../../src/index.js";
import {
  foldVisitors,
  summarizeOutcomes,
  visitorNodeFromClassification,
  type MergePolicies,
  type AccumulatorVisit,
  type Visitor,
  type VisitorFoldResult,
  type VisitorNode,
  type VisitorOperationIntent,
  type VisitorTraceEntry,
} from "../../src/semantics/visitor-fold-prototype.js";

import type { ClassificationArtifact, ClassifiedNode } from "../../src/classification/types.js";
import type {
  DispatchCandidate,
  DispatchSpecificity,
} from "../../src/semantics/dispatch-prototype.js";

const createFlatSpec = "specs/price-schemes/components/delivery-fee/create-flat.spec.md";

const mergePolicies: MergePolicies = {
  diagnostics: "append",
  facts: "append",
  operation: "replaceByDescent",
  references: "append",
  role: "replaceByDescent",
  scope: "intersect-narrow",
  world: "transform-narrow",
};

void test("visitor fold reproduces create-flat bundle meaning with an explain trace", async () => {
  const node = await createFlatContainsNode();
  const result = foldVisitors({
    mergePolicies,
    nodes: [node],
    visitors: createFlatVisitors(),
  });
  const oracle = bundleOracle();

  assert.deepEqual(result.rollup, {
    ambiguous: 0,
    blocked: 0,
    failed: 0,
    passed: 1,
    "skipped-incoherent": 0,
  });
  assert.deepEqual(result.effects, [
    {
      kind: "Assertion",
      interaction: oracle.interaction,
      resource: {
        abstractHandle: oracle.selector,
        role: "table",
        termId: termIds.deliveryFee,
      },
      text: "Sample Flat DF",
    },
  ]);
  assert.deepEqual(
    result.outcomes.map((outcome) => outcome.effect),
    result.effects,
  );
  assert.deepEqual(summarizeOutcomes(result.outcomes), result.rollup);

  const trace = result.outcomes[0]?.trace ?? [];
  const verbTrace = requireTrace(trace, "bindings/verbs/contain.ts");
  const genericTermTrace = requireTrace(trace, "glossary/terms/_any.ts");
  const specificTermTrace = requireTrace(trace, "glossary/components/delivery-fee/binding.ts");
  const dispatchTrace = requireTrace(trace, "visitor-fold.dispatch");

  assert.equal(verbTrace.matched, "matched");
  assert.deepEqual(verbTrace.contribution?.scope, {
    constraints: ["section:expected-outcome"],
  });
  assert.equal(verbTrace.contextAfter.world.handle, "document/expected-outcome");
  assert.equal(genericTermTrace.visitorRole, "accumulator");
  assert.deepEqual(genericTermTrace.contribution?.facts, [`term-seen:${termIds.deliveryFee}`]);
  assert.equal(specificTermTrace.contextBefore.world.handle, "document/expected-outcome");
  assert.deepEqual(specificTermTrace.synthesized, {
    abstractHandle: oracle.selector,
    role: "table",
    termId: termIds.deliveryFee,
  });
  assert.equal(dispatchTrace.decision?.selected, "delivery-fee.table.expected-outcome");
  assert.deepEqual(
    dispatchTrace.decision?.explain.rejected.map((entry) => entry.id),
    ["delivery-fee.table.fallback"],
  );
  assert.equal(
    Object.hasOwn(dispatchTrace.decision?.explain.specificity ?? {}, "glossary/terms/_any.ts"),
    false,
  );
});

void test("visitor trace localizes a wrong result to the upstream context contribution", async () => {
  const node = await createFlatContainsNode();
  const result = foldVisitors({
    mergePolicies,
    nodes: [node],
    visitors: createFlatVisitors({
      worldHandle: "wrong-section",
    }),
  });
  const outcome = requireOutcome(result);
  const verbTrace = requireTrace(outcome.trace, "bindings/verbs/contain.ts");
  const termTrace = requireTrace(outcome.trace, "glossary/components/delivery-fee/binding.ts");

  assert.equal(outcome.status, "failed");
  assert.equal(verbTrace.contextAfter.world.handle, "document/wrong-section");
  assert.equal(termTrace.matched, "rejected");
  assert.equal(termTrace.reason, "Delivery Fee table requires expected-outcome inherited context.");
  assert.deepEqual(
    outcome.diagnostics.map((diagnostic) => diagnostic.code),
    ["dispatch.no_match", "visitor.effect.no_effect"],
  );
});

void test("accumulator mutations without a declared merge policy fail loud", async () => {
  const node = await createFlatContainsNode();
  const result = foldVisitors({
    mergePolicies: {},
    nodes: [node],
    visitors: [genericTermAccumulator()],
  });
  const outcome = requireOutcome(result);

  assert.equal(outcome.status, "failed");
  assert.deepEqual(outcome.diagnostics, [
    {
      anchor: node.anchor,
      code: "visitor.context.merge_policy_missing",
      message: 'Context field "facts" cannot be mutated without a declared merge policy.',
      owner: "dev",
      severity: "error",
    },
  ]);
});

void test("synthetic incoherent nodes are skipped from the effect program", () => {
  const result = foldVisitors({
    mergePolicies,
    nodes: [incoherentNode()],
    visitors: createFlatVisitors(),
  });
  const outcome = requireOutcome(result);

  assert.deepEqual(result.effects, []);
  assert.equal(outcome.status, "skipped-incoherent");
  assert.deepEqual(result.rollup, {
    ambiguous: 0,
    blocked: 0,
    failed: 0,
    passed: 0,
    "skipped-incoherent": 1,
  });
  assert.deepEqual(outcome.diagnostics, [
    {
      anchor: incoherentNode().anchor,
      code: "visitor.coherence.incompatible_lineage",
      message:
        "Known subject resolves generally, but no compatible facet exists in the create-flat lineage.",
      owner: "author",
      severity: "warning",
    },
  ]);
  assert.equal(requireTrace(outcome.trace, "visitor.coherence.lineage").matched, "rejected");
});

function createFlatVisitors(input?: { worldHandle?: string | undefined }): Visitor[] {
  return [
    containVerbVisitor({
      worldHandle: input?.worldHandle ?? "expected-outcome",
    }),
    genericTermAccumulator(),
    coherenceVisitor(),
    deliveryFeeTableResolver({
      id: "delivery-fee.table.expected-outcome",
      match: specificity({
        operation: "exact",
        role: "exact-role",
        scope: "section",
        subject: "term",
      }),
      reason: "Delivery Fee table resolved from inherited expected-outcome context.",
      selector: bundleOracle().selector,
      sourceOrder: 0,
      visitorId: "glossary/components/delivery-fee/binding.ts",
    }),
    deliveryFeeTableResolver({
      id: "delivery-fee.table.fallback",
      match: specificity({
        operation: "any",
        role: "exact-role",
        scope: "global",
        subject: "kind",
      }),
      reason: "Fallback Delivery Fee table resolver matched.",
      selector: '[data-testid="fallback-delivery-fee-table"]',
      sourceOrder: 1,
      visitorId: "glossary/components/delivery-fee/fallback-binding.ts",
    }),
  ];
}

function containVerbVisitor(input: {
  worldHandle: string;
}): Extract<Visitor, { role: "accumulator" }> {
  return {
    id: "bindings/verbs/contain.ts",
    kind: "accumulator",
    role: "accumulator",
    visit: ({ node }): AccumulatorVisit => {
      if (!hasOperation({ node, operationId: "contain" })) {
        return {
          matched: false,
          reason: "node does not contain the contain operation",
        };
      }

      const text = quotedValue(node.text);
      const operation: VisitorOperationIntent = {
        family: "assertion",
        interaction: "assertText",
        operationId: "contain",
        role: "table",
        ...(text === undefined ? {} : { text }),
      };

      return {
        contribution: {
          facts: ["operation:contain"],
          operation,
          role: "expected-outcome",
          scope: {
            constraints: ["section:expected-outcome"],
          },
          world: {
            handle: input.worldHandle,
          },
        },
        matched: true,
        reason: "contain assertion contributes table assertion intent and narrows world context",
        synthesized: {
          operationId: "contain",
          role: "table",
        },
      };
    },
  };
}

function genericTermAccumulator(): Extract<Visitor, { role: "accumulator" }> {
  return {
    id: "glossary/terms/_any.ts",
    kind: "accumulator",
    role: "accumulator",
    visit: ({ node }): AccumulatorVisit => {
      const uniqueTerms = [...new Set(node.terms.map((term) => term.termId))];

      return uniqueTerms.length === 0
        ? {
            matched: false,
            reason: "node has no term particles",
          }
        : {
            contribution: {
              facts: uniqueTerms.map((termId) => `term-seen:${termId}`),
              references: uniqueTerms,
            },
            matched: true,
            reason: "generic term accumulator recorded term references",
            synthesized: {
              termCount: uniqueTerms.length,
            },
          };
    },
  };
}

function coherenceVisitor(): Visitor {
  return {
    id: "visitor.coherence.lineage",
    kind: "coherence",
    role: "coherence",
    visit: ({ node }) =>
      node.text.includes("Variant matrix")
        ? {
            diagnostics: [
              {
                anchor: node.anchor,
                code: "visitor.coherence.incompatible_lineage",
                message:
                  "Known subject resolves generally, but no compatible facet exists in the create-flat lineage.",
                owner: "author",
                severity: "warning",
              },
            ],
            matched: true,
            reason: "known meaning is incompatible with current lineage",
            status: "skipped-incoherent",
          }
        : {
            matched: false,
            reason: "node is coherent with current lineage",
          },
  };
}

function deliveryFeeTableResolver(input: {
  id: string;
  match: DispatchSpecificity;
  reason: string;
  selector: string;
  sourceOrder: number;
  visitorId: string;
}): Visitor {
  return {
    id: input.visitorId,
    kind: "resolver",
    role: "resolver",
    visit: ({ context, node }) => {
      const hasDeliveryFee = node.terms.some((term) => term.termId === termIds.deliveryFee);
      const hasExpectedContext =
        context.scope.constraints.includes("section:expected-outcome") &&
        context.world.handle === "document/expected-outcome";

      if (!hasDeliveryFee) {
        return {
          matched: false,
          reason: "node has no Delivery Fee term",
        };
      }

      if (!hasExpectedContext) {
        return {
          matched: false,
          reason: "Delivery Fee table requires expected-outcome inherited context.",
        };
      }

      return {
        candidate: {
          dispatch: candidate({
            id: input.id,
            match: input.match,
            sourceOrder: input.sourceOrder,
          }),
          resource: {
            abstractHandle: input.selector,
            role: "table",
            termId: termIds.deliveryFee,
          },
        },
        matched: true,
        reason: input.reason,
      };
    },
  };
}

async function createFlatContainsNode(): Promise<VisitorNode> {
  const artifact = await createFlatArtifact();
  const node = requiredNode(
    artifact.nodes.find((candidateNode) =>
      candidateNode.source.text.includes('Delivery Fee table contains "Sample Flat DF"'),
    ),
  );

  return visitorNodeFromClassification({
    node,
    spans: artifact.spans.filter((span) => span.nodeId === node.id),
  });
}

async function createFlatArtifact(): Promise<ClassificationArtifact> {
  const project = await runner.load({
    config: ".lab/dps/.aaw/e2i.json",
  });
  const artifact = project.classifications.find(
    (candidate) => candidate.source.path === createFlatSpec,
  );

  if (artifact === undefined) {
    assert.fail("Expected create-flat classification artifact.");
  }

  return artifact;
}

function incoherentNode(): VisitorNode {
  return {
    anchor: {
      path: createFlatSpec,
      start: {
        line: 99,
        column: 1,
        offset: 0,
      },
      end: {
        line: 99,
        column: 28,
        offset: 27,
      },
    },
    headingPath: ["Expected outcome"],
    id: "synthetic:variant-matrix",
    kind: "synthetic",
    operations: [
      {
        operationId: "contain",
        text: "contains",
      },
    ],
    terms: [
      {
        termId: termIds.deliveryFee,
        text: "Delivery Fee",
      },
    ],
    text: 'The Variant matrix contains "Sample Flat DF".',
  };
}

function bundleOracle(): {
  interaction: "assertText";
  selector: string;
} {
  const plan = resolveHandler({
    binding: createFlatBinding,
    family: "assertion",
    operationId: "contain",
    value: "Sample Flat DF",
  }).value;
  const resource = resolveTerm({
    binding: createFlatBinding,
    operationId: "contain",
    role: "table",
    termId: termIds.deliveryFee,
    value: "Sample Flat DF",
  }).value;

  assert.equal(plan?.interaction, "assertText");
  assert.equal(plan.roles.includes("table"), true);
  if (resource === undefined) {
    assert.fail("Expected bundle term resource.");
  }

  return {
    interaction: plan.interaction,
    selector: resource.selector,
  };
}

function candidate(input: {
  id: string;
  match: DispatchSpecificity;
  sourceOrder: number;
}): DispatchCandidate {
  return {
    declarationId: input.id,
    id: input.id,
    layer: "consumer",
    match: input.match,
    moduleId: "prototype.visitors",
    sourceOrder: input.sourceOrder,
  };
}

function specificity(
  input: Partial<Pick<DispatchSpecificity, "operation" | "role" | "scope" | "subject">>,
): DispatchSpecificity {
  return {
    guard: {
      level: "any",
    },
    operation: input.operation ?? "any",
    role: input.role ?? "any",
    scope: input.scope ?? "global",
    subject: input.subject ?? "any",
  };
}

function hasOperation(input: {
  node: VisitorNode;
  operationId: VisitorOperationIntent["operationId"];
}) {
  return input.node.operations.some((operation) => operation.operationId === input.operationId);
}

function quotedValue(text: string): string | undefined {
  return /"([^"]+)"/u.exec(text)?.[1];
}

function requireOutcome(result: VisitorFoldResult) {
  const outcome = result.outcomes[0];

  if (outcome === undefined) {
    assert.fail("Expected one visitor-fold outcome.");
  }

  return outcome;
}

function requireTrace(trace: VisitorTraceEntry[], visitorId: string): VisitorTraceEntry {
  const entry = trace.find((candidateEntry) => candidateEntry.visitorId === visitorId);

  if (entry === undefined) {
    assert.fail(`Expected trace entry for ${visitorId}.`);
  }

  return entry;
}

function requiredNode(node: ClassifiedNode | undefined): ClassifiedNode {
  if (node === undefined) {
    assert.fail("Expected create-flat expected-outcome node.");
  }

  return node;
}
