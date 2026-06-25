import { resolveAffordance, resolveHandler, type BindingBundle } from "@aaw/aaw/execution/binding";
import type { DispatchSpecificity } from "@aaw/aaw/semantics/dispatch-prototype";

import assert from "node:assert/strict";
import test from "node:test";

void test("binding dispatch lets consumer handlers suppress default browser handlers", () => {
  const result = resolveHandler({
    binding: binding({
      handlers: {
        action: {
          open: {
            interaction: "click",
            roles: ["navigation"],
          },
        },
      },
    }),
    family: "action",
    operationId: "open",
  });

  assert.equal(result.value?.interaction, "click");
  assert.equal(result.decision.selected, "consumer.handler.action.open");
  assert.deepEqual(
    result.decision.explain.rejected.map((entry) => entry.id),
    ["default.handler.action.open"],
  );
  assert.deepEqual(
    result.decision.diagnostics.map((diagnostic) => diagnostic.code),
    [],
  );
});

void test("binding dispatch selects default handlers only when no consumer handler matches", () => {
  const result = resolveHandler({
    binding: binding(),
    family: "action",
    operationId: "open",
  });

  assert.equal(result.value?.interaction, "click");
  assert.equal(result.decision.selected, "default.handler.action.open");
  assert.deepEqual(
    result.decision.diagnostics.map((diagnostic) => diagnostic.code),
    ["dispatch.default_used"],
  );
});

void test("binding dispatch reports real affordance ambiguity instead of first matching", () => {
  const result = resolveAffordance({
    binding: ambiguousAffordanceBinding(),
    operationId: "appear",
    role: "status",
    text: "A saved confirmation appears.",
  });

  assert.equal(result.value, undefined);
  assert.equal(result.decision.status, "ambiguous");
  assert.deepEqual(result.decision.explain.ambiguous, [
    "consumer.affordance.savedConfirmation.status",
    "consumer.affordance.sectionConfirmation.status",
  ]);
  assert.deepEqual(result.decision.diagnostics[0]?.specificity, {
    "consumer.affordance.savedConfirmation.status": specificity({
      scope: "global",
      subject: "term",
    }),
    "consumer.affordance.sectionConfirmation.status": specificity({
      scope: "section",
      subject: "kind",
    }),
  });
});

void test("binding dispatch lets explicit priority resolve an affordance ambiguity", () => {
  const result = resolveAffordance({
    binding: ambiguousAffordanceBinding({
      sectionPriority: 10,
    }),
    operationId: "appear",
    role: "status",
    text: "A saved confirmation appears.",
  });

  assert.equal(result.value?.selector, '[data-testid="section-confirmation"]');
  assert.equal(result.decision.selected, "consumer.affordance.sectionConfirmation.status");
  assert.deepEqual(
    result.decision.diagnostics.map((diagnostic) => diagnostic.code),
    ["dispatch.override_used"],
  );
  assert.equal(result.decision.explain.selectedReason, "selected by explicit priority override");
});

function binding(input?: Partial<Pick<BindingBundle, "__dispatch" | "handlers">>): BindingBundle {
  return {
    handlers: input?.handlers ?? {},
    resources: {
      affordances: {},
      terms: {},
    },
    ...(input?.__dispatch === undefined ? {} : { __dispatch: input.__dispatch }),
  };
}

function ambiguousAffordanceBinding(input?: {
  readonly sectionPriority?: number | undefined;
}): BindingBundle {
  return {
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
        sectionConfirmation: {
          status: {
            match: {
              scope: "section",
              subject: "kind",
            },
            ...(input?.sectionPriority === undefined ? {} : { priority: input.sectionPriority }),
          },
        },
      },
    },
    handlers: {},
    resources: {
      affordances: {
        savedConfirmation: affordance({ selector: "saved-confirmation" }),
        sectionConfirmation: affordance({ selector: "section-confirmation" }),
      },
      terms: {},
    },
  };
}

function affordance(input: {
  readonly selector: string;
}): BindingBundle["resources"]["affordances"][string] {
  return {
    phrases: ["saved confirmation"],
    resources: {
      status: {
        selector: {
          kind: "testId",
          value: input.selector,
        },
      },
    },
  };
}

function specificity(input: Pick<DispatchSpecificity, "scope" | "subject">): DispatchSpecificity {
  return {
    guard: {
      level: "any",
    },
    operation: "exact",
    role: "exact-role",
    scope: input.scope,
    subject: input.subject,
  };
}
