import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { classification, runner, tree } from "@aaw/aaw";
import type { ClassificationArtifact, SourceDocument } from "@aaw/aaw";
import type { BindingBundle, ResourceBundle, ResourceRole } from "@aaw/aaw/execution/binding";
import { createFlat, fromClassification, fromControlFlowEffect } from "@aaw/aaw/execution/spike";
import type { SpikeAction } from "@aaw/aaw/execution/spike";
import { analyze as controlFlow } from "@aaw/aaw/semantics/control-flow-prototype";
import type { ControlFlowEffect } from "@aaw/aaw/semantics/control-flow-prototype";

import { createFlatBinding, termIds } from "#test/fixtures/create-flat";

void test("projects create-flat into one Delivery Fee workflow", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });
  const [projection] = createFlat({ binding: createFlatBinding, project });

  assert.equal(projection?.name, "create-flat drives the Delivery Fee workflow");
  assert.deepEqual(
    projection?.actions.map((action) => action.kind),
    [
      "goto",
      "click",
      "click",
      "click",
      "click",
      "fill",
      "check",
      "fill",
      "click",
      "fill",
      "click",
      "assertText",
      "assertText",
      "click",
      "assertText",
    ],
  );
  assert.equal(projection?.actions.at(-1)?.kind, "assertText");
  assert.equal(
    projection?.source.path,
    "specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  assert.deepEqual(projection?.diagnostics, []);
  assert.match(
    projection?.actions.find((action) => action.kind === "goto")?.url ?? "",
    /\/\.lab\/dps\/fixtures\/create-flat\.html$/u,
  );
});

void test("projects edited spec values from classification output", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });
  const source = await readFile(
    ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
    "utf8",
  );
  const document: SourceDocument = {
    path: "specs/price-schemes/components/delivery-fee/create-flat.spec.md",
    content: source
      .replaceAll("Sample Flat DF", "Sample Flat DF Edited")
      .replaceAll('"2.50"', '"3.75"'),
  };
  const artifact = classification.from({
    terms: project.terms,
    tree: tree.sectionize({ document }),
  });
  const [projection] = fromClassification({
    binding: createFlatBinding,
    classification: artifact,
    root: project.config.root,
  });
  const values = (projection?.actions ?? []).filter(fillAction).map((action) => action.value);
  const assertions = (projection?.actions ?? [])
    .filter(assertTextAction)
    .map((action) => action.text);

  assert.equal(values.includes("Sample Flat DF Edited"), true);
  assert.equal(values.includes("3.75"), true);
  assert.equal(assertions.includes("Sample Flat DF Edited"), true);
  assert.equal(assertions.includes("Delivery Fee"), true);
});

void test("resolves execution targets from classified term ids", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });
  const artifact = project.classifications.find(
    (candidate) =>
      candidate.source.path === "specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  const [projection] =
    artifact === undefined
      ? []
      : fromClassification({
          binding: createFlatBinding,
          classification: rewordedTargetText(artifact),
          root: project.config.root,
        });

  assert.deepEqual(
    projection?.actions.map((action) => action.kind),
    [
      "goto",
      "click",
      "click",
      "click",
      "click",
      "fill",
      "check",
      "fill",
      "click",
      "fill",
      "click",
      "assertText",
      "assertText",
      "click",
      "assertText",
    ],
  );
});

void test("projects lowered controlled effects through the supplied binding bundle", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });
  const [projection] = fromClassification({
    binding: createFlatBinding,
    classification: createFlatArtifact(project),
    root: project.config.root,
  });
  const effectAssertion = (projection?.actions ?? [])
    .filter(assertTextAction)
    .find((action) => action.text === "Delivery Fee");

  assert.deepEqual(effectAssertion, {
    kind: "assertText",
    selector: '[data-testid="delivery-fee-table"]',
    text: "Delivery Fee",
  });
  assert.equal(
    (projection?.actions ?? [])
      .filter(clickAction)
      .some((action) => action.selector === '[data-testid="choose-delivery-fee"]'),
    true,
  );
  assert.deepEqual(projection?.diagnostics, []);
});

void test("projects lowered effects from ControlFlowEffect IR without reparsing actor or object text", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });
  const artifact = createFlatArtifact(project);
  const node = controlledEffectNode(artifact);
  const [projection] = fromControlFlowEffect({
    binding: createFlatBinding,
    effect: rewordedEffectSubjectText(controlledEffect(node)),
    root: project.config.root,
    source: {
      anchor: node.source.anchor,
      nodeId: node.id,
      path: artifact.source.path,
    },
  });

  assert.deepEqual(
    projection?.actions.map((action) => action.kind),
    ["goto", "click", "assertText"],
  );
  assert.deepEqual(projection?.actions.at(1), {
    kind: "click",
    selector: '[data-testid="choose-delivery-fee"]',
  });
  assert.deepEqual(projection?.actions.at(2), {
    kind: "assertText",
    selector: '[data-testid="delivery-fee-table"]',
    text: "Delivery Fee",
  });
  assert.deepEqual(projection?.diagnostics, []);
});

void test("reports missing effect actor role bindings with source anchors", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });
  const [projection] = fromClassification({
    binding: withoutTermRole({
      role: "navigation",
      termId: termIds.automaticSchemeAssignment,
    }),
    classification: createFlatArtifact(project),
    root: project.config.root,
  });
  const diagnostic = (projection?.diagnostics ?? []).find(
    (candidate) =>
      candidate.code === "execution.binding.term_role_missing" &&
      candidate.operationId === "provide" &&
      candidate.termId === termIds.automaticSchemeAssignment,
  );

  assert.equal(diagnostic?.role, "navigation");
  assert.equal(
    diagnostic?.message,
    `Effect actor "${termIds.automaticSchemeAssignment}" does not provide a "navigation" resource for operation "provide".`,
  );
  assert.equal(
    diagnostic?.anchor.path,
    "specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  assert.equal(typeof diagnostic?.anchor.start.line, "number");
});

void test("resolves selectors from the supplied binding bundle", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });
  const [projection] = fromClassification({
    binding: overrideBinding({
      [termIds.priceScheme]: {
        navigation: {
          kind: "testId",
          value: "custom-open-price-schemes",
        },
      },
    }),
    classification: createFlatArtifact(project),
    root: project.config.root,
  });

  assert.equal(
    firstClick(projection?.actions)?.selector,
    '[data-testid="custom-open-price-schemes"]',
  );
});

void test("uses function binding entries for dynamic targets", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });
  const [projection] = fromClassification({
    binding: overrideBinding({
      [termIds.deliveryFee]: {
        table: (input) =>
          input.value === undefined
            ? undefined
            : {
                selector: {
                  kind: "testId",
                  value: "custom-delivery-fee-table",
                },
              },
      },
    }),
    classification: createFlatArtifact(project),
    root: project.config.root,
  });

  assert.equal(
    (projection?.actions ?? []).find(assertTextAction)?.selector,
    '[data-testid="saved-confirmation"]',
  );
  assert.equal(
    lastAssertText(projection?.actions)?.selector,
    '[data-testid="custom-delivery-fee-table"]',
  );
});

void test("reports missing term role bindings with source anchors", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });
  const [projection] = fromClassification({
    binding: withoutTermRole({
      role: "table",
      termId: termIds.deliveryFee,
    }),
    classification: createFlatArtifact(project),
    root: project.config.root,
  });
  const [diagnostic] = projection?.diagnostics ?? [];

  assert.equal(diagnostic?.code, "execution.binding.term_role_missing");
  assert.equal(diagnostic?.termId, termIds.deliveryFee);
  assert.equal(diagnostic?.role, "table");
  assert.equal(diagnostic?.operationId, "contain");
  assert.equal(
    diagnostic?.anchor.path,
    "specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  assert.equal(typeof diagnostic?.anchor.start.line, "number");
});

void test("reports missing effect term role bindings with source anchors", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });
  const [projection] = fromClassification({
    binding: withoutTermRole({
      role: "table",
      termId: termIds.deliveryFee,
    }),
    classification: createFlatArtifact(project),
    root: project.config.root,
  });
  const diagnostic = (projection?.diagnostics ?? []).find(
    (candidate) =>
      candidate.code === "execution.binding.term_role_missing" &&
      candidate.operationId === "provide",
  );

  assert.equal(diagnostic?.termId, termIds.deliveryFee);
  assert.equal(diagnostic?.role, "table");
  assert.equal(
    diagnostic?.anchor.path,
    "specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  assert.equal(typeof diagnostic?.anchor.start.line, "number");
});

void test("reports missing effect handlers with source anchors", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });
  const [projection] = fromClassification({
    binding: withoutProvideHandler(),
    classification: createFlatArtifact(project),
    root: project.config.root,
  });
  const diagnostic = (projection?.diagnostics ?? []).find(
    (candidate) =>
      candidate.code === "execution.binding.handler_missing" && candidate.operationId === "provide",
  );

  assert.equal(
    diagnostic?.message,
    'No assertion handler is bound for effect operation "provide".',
  );
  assert.equal(
    diagnostic?.anchor.path,
    "specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  assert.equal(typeof diagnostic?.anchor.start.line, "number");
});

void test("reports missing affordance role bindings with source anchors", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });
  const [projection] = fromClassification({
    binding: withoutAffordanceRole({
      affordanceId: "savedConfirmation",
      role: "status",
    }),
    classification: createFlatArtifact(project),
    root: project.config.root,
  });
  const [diagnostic] = projection?.diagnostics ?? [];

  assert.equal(diagnostic?.code, "execution.binding.affordance_role_missing");
  assert.equal(diagnostic?.affordanceId, "savedConfirmation");
  assert.equal(diagnostic?.role, "status");
  assert.equal(diagnostic?.operationId, "appear");
  assert.equal(
    diagnostic?.anchor.path,
    "specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  assert.equal(typeof diagnostic?.anchor.start.line, "number");
});

void test("reports dispatch ambiguity for competing affordance bindings with source anchors", async () => {
  const project = await runner.load({ config: ".lab/dps/.aaw/e2i.json" });
  const [projection] = fromClassification({
    binding: withAmbiguousSavedConfirmationAffordance(),
    classification: createFlatArtifact(project),
    root: project.config.root,
  });
  const diagnostic = (projection?.diagnostics ?? []).find(
    (candidate) => candidate.code === "dispatch.ambiguous",
  );

  assert.deepEqual(diagnostic?.candidateIds, [
    "consumer.affordance.savedConfirmation.status",
    "consumer.affordance.savedConfirmationScoped.status",
  ]);
  assert.equal(
    diagnostic?.anchor.path,
    "specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  assert.equal(typeof diagnostic?.anchor.start.line, "number");
  assert.deepEqual(diagnostic?.specificity, {
    "consumer.affordance.savedConfirmation.status": {
      guard: {
        level: "any",
      },
      operation: "exact",
      role: "exact-role",
      scope: "global",
      subject: "term",
    },
    "consumer.affordance.savedConfirmationScoped.status": {
      guard: {
        level: "any",
      },
      operation: "exact",
      role: "exact-role",
      scope: "section",
      subject: "kind",
    },
  });
});

function fillAction(
  action: SpikeAction,
): action is Extract<SpikeAction, { readonly kind: "fill" }> {
  return action.kind === "fill";
}

function assertTextAction(
  action: SpikeAction,
): action is Extract<SpikeAction, { readonly kind: "assertText" }> {
  return action.kind === "assertText";
}

function firstClick(
  actions: readonly SpikeAction[] | undefined,
): Extract<SpikeAction, { readonly kind: "click" }> | undefined {
  return (actions ?? []).find(clickAction);
}

function clickAction(
  action: SpikeAction,
): action is Extract<SpikeAction, { readonly kind: "click" }> {
  return action.kind === "click";
}

function lastAssertText(
  actions: readonly SpikeAction[] | undefined,
): Extract<SpikeAction, { readonly kind: "assertText" }> | undefined {
  return (actions ?? []).filter(assertTextAction).at(-1);
}

function createFlatArtifact(
  project: Awaited<ReturnType<typeof runner.load>>,
): ClassificationArtifact {
  const artifact = project.classifications.find(
    (candidate) =>
      candidate.source.path === "specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );

  assert.ok(artifact);

  return artifact;
}

function controlledEffectNode(artifact: ClassificationArtifact) {
  const node = artifact.nodes.find((candidate) => /^If\b/u.test(candidate.source.text));

  assert.ok(node);

  return node;
}

function controlledEffect(node: ReturnType<typeof controlledEffectNode>): ControlFlowEffect {
  const [branch] = controlFlow({ text: node.source.text }).nodes;

  assert.ok(branch);
  assert.equal(branch.kind, "branch");
  assert.ok(branch.consequent.effect);

  return branch.consequent.effect;
}

function rewordedEffectSubjectText(effect: ControlFlowEffect): ControlFlowEffect {
  return {
    ...effect,
    actor: {
      ...effect.actor,
      head:
        effect.actor.head.kind === "term"
          ? {
              ...effect.actor.head,
              text: "Price Schemes",
            }
          : effect.actor.head,
      text: "unrelated actor prose that should not be parsed",
    },
    object: {
      ...effect.object,
      head:
        effect.object.head.kind === "term"
          ? {
              ...effect.object.head,
              text: "Price Schemes",
            }
          : effect.object.head,
      text: "unrelated object prose that should not be parsed",
    },
  };
}

function overrideBinding(input: ResourceBundle["terms"]): BindingBundle {
  return {
    ...createFlatBinding,
    resources: {
      ...createFlatBinding.resources,
      terms: {
        ...createFlatBinding.resources.terms,
        ...Object.fromEntries(
          Object.entries(input).map(([termId, roles]) => [
            termId,
            {
              ...createFlatBinding.resources.terms[termId],
              ...roles,
            },
          ]),
        ),
      },
    },
  };
}

function withoutTermRole(input: {
  readonly role: ResourceRole;
  readonly termId: string;
}): BindingBundle {
  return {
    ...createFlatBinding,
    resources: {
      ...createFlatBinding.resources,
      terms: {
        ...createFlatBinding.resources.terms,
        [input.termId]: omitRole({
          role: input.role,
          roles: createFlatBinding.resources.terms[input.termId] ?? {},
        }),
      },
    },
  };
}

function withoutAffordanceRole(input: {
  readonly affordanceId: string;
  readonly role: ResourceRole;
}): BindingBundle {
  const affordance = createFlatBinding.resources.affordances[input.affordanceId];

  assert.ok(affordance);

  return {
    ...createFlatBinding,
    resources: {
      ...createFlatBinding.resources,
      affordances: {
        ...createFlatBinding.resources.affordances,
        [input.affordanceId]: {
          ...affordance,
          resources: omitRole({
            role: input.role,
            roles: affordance.resources,
          }),
        },
      },
    },
  };
}

function withoutProvideHandler(): BindingBundle {
  return {
    ...createFlatBinding,
    handlers: {
      ...createFlatBinding.handlers,
      assertion: Object.fromEntries(
        Object.entries(createFlatBinding.handlers.assertion ?? {}).filter(
          ([operationId]) => operationId !== "provide",
        ),
      ),
    },
  };
}

function withAmbiguousSavedConfirmationAffordance(): BindingBundle {
  const { savedConfirmation } = createFlatBinding.resources.affordances;

  assert.ok(savedConfirmation);

  return {
    ...createFlatBinding,
    __dispatch: {
      affordances: {
        savedConfirmation: {
          status: {
            match: {
              scope: "global",
              subject: "term",
            },
          },
        },
        savedConfirmationScoped: {
          status: {
            match: {
              scope: "section",
              subject: "kind",
            },
          },
        },
      },
    },
    resources: {
      ...createFlatBinding.resources,
      affordances: {
        ...createFlatBinding.resources.affordances,
        savedConfirmationScoped: {
          phrases: ["saved confirmation"],
          resources: {
            status: {
              selector: {
                kind: "testId",
                value: "saved-confirmation-scoped",
              },
            },
          },
        },
      },
    },
  };
}

function omitRole(input: {
  readonly role: ResourceRole;
  readonly roles: Partial<Record<ResourceRole, ResourceBundle["terms"][string][ResourceRole]>>;
}): ResourceBundle["terms"][string] {
  return Object.fromEntries(Object.entries(input.roles).filter(([role]) => role !== input.role));
}

function rewordedTargetText(artifact: ClassificationArtifact): ClassificationArtifact {
  return {
    ...artifact,
    nodes: artifact.nodes.map((node) => ({
      ...node,
      source: {
        ...node.source,
        text: reword(node.source.text),
      },
    })),
  };
}

function reword(text: string): string {
  if (/^If\b/u.test(text)) {
    return text;
  }

  return [
    {
      from: "Price Schemes",
      to: "Pricing Area",
    },
    {
      from: "Components",
      to: "Configuration Area",
    },
    {
      from: "Base Component",
      to: "Primary Unit",
    },
    {
      from: "Delivery Fee",
      to: "Charge",
    },
    {
      from: "component",
      to: "unit",
    },
  ].reduce((value, replacement) => value.replaceAll(replacement.from, replacement.to), text);
}
