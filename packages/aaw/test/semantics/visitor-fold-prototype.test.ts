import assert from "node:assert/strict";
import test from "node:test";

import { runner } from "@aaw/aaw";
import type { ClassificationArtifact, ClassifiedNode } from "@aaw/aaw/classification/types";
import { resolveHandler, resolveTerm } from "@aaw/aaw/execution/binding";
import type { DispatchCandidate, DispatchSpecificity } from "@aaw/aaw/semantics/dispatch-prototype";
import {
  foldVisitorTree,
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
  type VisitorTreeNode,
} from "@aaw/aaw/semantics/visitor-fold-prototype";
import type { SemanticNode, SemanticTree } from "@aaw/markdown/tree/types";

import { createFlatBinding, termIds } from "#test/fixtures/create-flat";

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

void test("visitor tree fold threads ancestor section context into descendant term resolution", async () => {
  const tree = await createFlatExpectedOutcomeTree();
  const result = foldVisitorTree({
    mergePolicies,
    root: tree,
    visitors: createFlatTreeVisitors(),
  });
  const oracle = bundleOracle();
  const sectionOutcome = result.outcomes.find((outcome) => outcome.nodeId === tree.node.id);
  const childOutcome = result.outcomes.find(
    (outcome) => outcome.nodeId === tree.children[0]?.node.id,
  );
  const sectionTrace = requireTrace(
    sectionOutcome?.trace ?? [],
    "bindings/sections/expected-outcome.ts",
  );
  const verbTrace = requireTrace(childOutcome?.trace ?? [], "bindings/verbs/contain.ts");
  const termTrace = requireTrace(
    childOutcome?.trace ?? [],
    "glossary/components/delivery-fee/binding.ts",
  );

  assert.deepEqual(result.rollup, {
    ambiguous: 0,
    blocked: 0,
    failed: 0,
    passed: 2,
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
  assert.equal(sectionTrace.matched, "matched");
  assert.equal(sectionTrace.contextAfter.world.handle, "document/expected-outcome");
  assert.deepEqual(sectionTrace.contextAfter.scope.constraints, ["section:expected-outcome"]);
  assert.deepEqual(verbTrace.contextBefore.lineage, [tree.node.id, tree.children[0]?.node.id]);
  assert.equal(verbTrace.contextBefore.world.handle, "document/expected-outcome");
  assert.deepEqual(verbTrace.contribution?.scope, undefined);
  assert.deepEqual(verbTrace.contribution?.world, undefined);
  assert.equal(termTrace.contextBefore.world.handle, "document/expected-outcome");
  assert.deepEqual(termTrace.contextBefore.scope.constraints, ["section:expected-outcome"]);
});

void test("visitor tree trace localizes missing section context to the ancestor contribution", async () => {
  const tree = await createFlatExpectedOutcomeTree();
  const result = foldVisitorTree({
    mergePolicies,
    root: tree,
    visitors: createFlatTreeVisitors({
      sectionWorldHandle: "wrong-section",
    }),
  });
  const sectionOutcome = result.outcomes.find((outcome) => outcome.nodeId === tree.node.id);
  const childOutcome = result.outcomes.find(
    (outcome) => outcome.nodeId === tree.children[0]?.node.id,
  );
  const sectionTrace = requireTrace(
    sectionOutcome?.trace ?? [],
    "bindings/sections/expected-outcome.ts",
  );
  const termTrace = requireTrace(
    childOutcome?.trace ?? [],
    "glossary/components/delivery-fee/binding.ts",
  );

  assert.deepEqual(result.effects, []);
  assert.equal(sectionOutcome?.status, "passed");
  assert.equal(childOutcome?.status, "failed");
  assert.equal(sectionTrace.contextAfter.world.handle, "document/wrong-section");
  assert.equal(termTrace.matched, "rejected");
  assert.equal(termTrace.reason, "Delivery Fee table requires expected-outcome inherited context.");
  assert.deepEqual(
    (childOutcome?.diagnostics ?? []).map((diagnostic) => diagnostic.code),
    ["dispatch.no_match", "visitor.effect.no_effect"],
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

function createFlatVisitors(input?: {
  readonly worldHandle?: string | undefined;
}): readonly Visitor[] {
  return [
    containVerbVisitor({
      contributesSectionContext: true,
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

function createFlatTreeVisitors(input?: {
  readonly sectionWorldHandle?: string | undefined;
}): readonly Visitor[] {
  return [
    expectedOutcomeSectionVisitor({
      worldHandle: input?.sectionWorldHandle ?? "expected-outcome",
    }),
    containVerbVisitor({
      contributesSectionContext: false,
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
      reason: "Delivery Fee table resolved from ancestor expected-outcome context.",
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

function expectedOutcomeSectionVisitor(input: {
  readonly worldHandle: string;
}): Extract<Visitor, { readonly role: "accumulator" }> {
  return {
    id: "bindings/sections/expected-outcome.ts",
    kind: "accumulator",
    role: "accumulator",
    visit: ({ node }): AccumulatorVisit =>
      node.role === "expected-outcome" && node.terms.length === 0
        ? {
            contribution: {
              facts: ["section:expected-outcome"],
              role: "expected-outcome",
              scope: {
                constraints: ["section:expected-outcome"],
              },
              world: {
                handle: input.worldHandle,
              },
            },
            matched: true,
            reason: "expected-outcome section contributes inherited assertion context",
            synthesized: {
              role: "expected-outcome",
            },
          }
        : {
            matched: false,
            reason: "node is not the expected-outcome section ancestor",
          },
  };
}

function containVerbVisitor(input: {
  readonly contributesSectionContext: boolean;
  readonly worldHandle?: string | undefined;
}): Extract<Visitor, { readonly role: "accumulator" }> {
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
          ...(input.contributesSectionContext
            ? {
                role: "expected-outcome",
                scope: {
                  constraints: ["section:expected-outcome"],
                },
                world: {
                  handle: input.worldHandle ?? "expected-outcome",
                },
              }
            : {}),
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

function genericTermAccumulator(): Extract<Visitor, { readonly role: "accumulator" }> {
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
  readonly id: string;
  readonly match: DispatchSpecificity;
  readonly reason: string;
  readonly selector: string;
  readonly sourceOrder: number;
  readonly visitorId: string;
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

async function createFlatExpectedOutcomeTree(): Promise<VisitorTreeNode> {
  const project = await runner.load({
    config: ".lab/dps/.aaw/e2i.json",
  });
  const artifact = requiredClassification(
    project.classifications.find((candidate) => candidate.source.path === createFlatSpec),
  );
  const tree = requiredTree(
    project.trees.find((candidate) => candidate.source.path === createFlatSpec),
  );
  const section = requiredSemanticNode(
    flattenTree(tree).find(
      (candidateNode) =>
        candidateNode.kind === "section" && candidateNode.role === "expected-outcome",
    ),
  );
  const child = requiredNode(
    artifact.nodes.find((candidateNode) =>
      candidateNode.source.text.includes('Delivery Fee table contains "Sample Flat DF"'),
    ),
  );

  return {
    children: [
      {
        children: [],
        node: visitorNodeFromClassification({
          node: child,
          spans: artifact.spans.filter((span) => span.nodeId === child.id),
        }),
      },
    ],
    node: visitorNodeFromSemantic(section),
  };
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

function visitorNodeFromSemantic(node: SemanticNode): VisitorNode {
  return {
    anchor: node.anchor,
    headingPath: node.headingPath,
    id: node.id,
    kind: "tree",
    operations: [],
    ...(node.role === undefined ? {} : { role: node.role }),
    terms: [],
    text: node.text,
  };
}

function flattenTree(tree: SemanticTree): readonly SemanticNode[] {
  return flattenNode(tree.root);
}

function flattenNode(node: SemanticNode): readonly SemanticNode[] {
  return [node, ...node.children.flatMap(flattenNode)];
}

function bundleOracle(): {
  readonly interaction: "assertText";
  readonly selector: string;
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
  readonly id: string;
  readonly match: DispatchSpecificity;
  readonly sourceOrder: number;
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
  readonly node: VisitorNode;
  readonly operationId: VisitorOperationIntent["operationId"];
}) {
  return input.node.operations.some((operation) => operation.operationId === input.operationId);
}

function quotedValue(text: string): string | undefined {
  return /"([^"]+)"/u.exec(text)?.[1];
}

function requireOutcome(result: VisitorFoldResult) {
  const [outcome] = result.outcomes;

  if (outcome === undefined) {
    assert.fail("Expected one visitor-fold outcome.");
  }

  return outcome;
}

function requireTrace(trace: readonly VisitorTraceEntry[], visitorId: string): VisitorTraceEntry {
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

function requiredSemanticNode(node: SemanticNode | undefined): SemanticNode {
  if (node === undefined) {
    assert.fail("Expected create-flat expected-outcome semantic section.");
  }

  return node;
}

function requiredClassification(
  artifact: ClassificationArtifact | undefined,
): ClassificationArtifact {
  if (artifact === undefined) {
    assert.fail("Expected create-flat classification artifact.");
  }

  return artifact;
}

function requiredTree(tree: SemanticTree | undefined): SemanticTree {
  if (tree === undefined) {
    assert.fail("Expected create-flat semantic tree.");
  }

  return tree;
}
