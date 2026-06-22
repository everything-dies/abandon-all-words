import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { createFlatBinding, termIds } from "../../.lab/dps/bindings/create-flat.js";
import { createFlat, fromClassification } from "../../src/execution/spike.js";
import { classification, runner, tree } from "../../src/index.js";

import type { SpikeAction } from "../../src/execution/spike.js";
import type { BindingBundle, ResourceBundle, ResourceRole } from "../../src/execution/binding.js";
import type { ClassificationArtifact, SourceDocument } from "../../src/index.js";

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
    ],
  );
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

function fillAction(action: SpikeAction): action is Extract<SpikeAction, { kind: "fill" }> {
  return action.kind === "fill";
}

function assertTextAction(
  action: SpikeAction,
): action is Extract<SpikeAction, { kind: "assertText" }> {
  return action.kind === "assertText";
}

function firstClick(
  actions: SpikeAction[] | undefined,
): Extract<SpikeAction, { kind: "click" }> | undefined {
  return (actions ?? []).find(clickAction);
}

function clickAction(action: SpikeAction): action is Extract<SpikeAction, { kind: "click" }> {
  return action.kind === "click";
}

function lastAssertText(
  actions: SpikeAction[] | undefined,
): Extract<SpikeAction, { kind: "assertText" }> | undefined {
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

function withoutTermRole(input: { role: ResourceRole; termId: string }): BindingBundle {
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

function withoutAffordanceRole(input: { affordanceId: string; role: ResourceRole }): BindingBundle {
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

function omitRole(input: {
  role: ResourceRole;
  roles: Partial<Record<ResourceRole, ResourceBundle["terms"][string][ResourceRole]>>;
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
