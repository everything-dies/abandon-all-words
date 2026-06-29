import assert from "node:assert/strict";
import test from "node:test";

import {
  dispatch,
  summarize,
  type DispatchCandidate,
  type DispatchDecision,
  type DispatchSpecificity,
  type GuardSpecificity,
} from "@aaw/aaw/semantics/dispatch-prototype";

void test("specificity dispatch lets exact term and operation dominate generic operation", () => {
  const decision = dispatch({
    candidates: [
      candidate({
        id: "consumer.deliveryFee.provide",
        match: {
          operation: "exact",
          role: "exact-role",
          subject: "term",
        },
      }),
      candidate({
        id: "consumer.deliveryFee.generic",
        match: {
          operation: "any",
          role: "exact-role",
          subject: "term",
        },
      }),
    ],
  });

  assert.deepEqual(canonical(decision), {
    ambiguous: [],
    diagnostics: [],
    rejected: [
      {
        id: "consumer.deliveryFee.generic",
        reason: "dominated by consumer.deliveryFee.provide",
      },
    ],
    selected: "consumer.deliveryFee.provide",
    selectedReason: "dominates every other matching candidate",
    status: "selected",
  });
});

void test("specificity dispatch reports statically shadowed candidates separately from current dominance", () => {
  const decision = dispatch({
    candidates: [
      candidate({
        id: "consumer.deliveryFee.provide",
        match: {
          operation: "exact",
          role: "exact-role",
          subject: "term",
        },
      }),
      candidate({
        alwaysShadowedBy: "consumer.deliveryFee.provide",
        id: "consumer.deliveryFee.unreachableGeneric",
        match: {
          operation: "any",
          role: "exact-role",
          subject: "term",
        },
      }),
    ],
  });

  assert.deepEqual(diagnosticCodes(decision), ["dispatch.shadowed"]);
  assert.deepEqual(decision.diagnostics[0]?.specificity, {
    "consumer.deliveryFee.unreachableGeneric": {
      ...baseMatch(),
      operation: "any",
      role: "exact-role",
      subject: "term",
    },
  });
});

void test("specificity dispatch treats default handlers as fallback below consumer candidates", () => {
  const decision = dispatch({
    candidates: [
      candidate({
        id: "consumer.project.provide",
        match: {
          operation: "exact",
          role: "any",
          subject: "any",
        },
      }),
      candidate({
        id: "default.browser.deliveryFee",
        layer: "default",
        match: {
          operation: "exact",
          role: "exact-role",
          subject: "term",
        },
      }),
    ],
  });

  assert.deepEqual(canonical(decision), {
    ambiguous: [],
    diagnostics: [],
    rejected: [
      {
        id: "default.browser.deliveryFee",
        reason: "lower layer: consumer candidate matched",
      },
    ],
    selected: "consumer.project.provide",
    selectedReason: "dominates every other matching candidate",
    status: "selected",
  });
});

void test("specificity dispatch lets local scope dominate global scope when other axes match", () => {
  const decision = dispatch({
    candidates: [
      candidate({
        id: "consumer.section.provide",
        match: {
          operation: "exact",
          role: "exact-role",
          scope: "section",
          subject: "term",
        },
      }),
      candidate({
        id: "consumer.global.provide",
        match: {
          operation: "exact",
          role: "exact-role",
          scope: "global",
          subject: "term",
        },
      }),
    ],
  });

  assert.equal(decision.status, "selected");
  assert.equal(decision.selected, "consumer.section.provide");
  assert.deepEqual(diagnosticCodes(decision), []);
});

void test("specificity dispatch leaves exact global subject and scoped generic subject ambiguous", () => {
  const decision = dispatch({
    candidates: [
      candidate({
        id: "consumer.deliveryFee.global",
        match: {
          operation: "exact",
          role: "exact-role",
          scope: "global",
          subject: "term",
        },
      }),
      candidate({
        id: "consumer.section.generic",
        match: {
          operation: "exact",
          role: "exact-role",
          scope: "section",
          subject: "kind",
        },
      }),
    ],
  });

  assert.deepEqual(canonical(decision), {
    ambiguous: ["consumer.deliveryFee.global", "consumer.section.generic"],
    diagnostics: [
      {
        candidateIds: ["consumer.deliveryFee.global", "consumer.section.generic"],
        code: "dispatch.ambiguous",
        specificity: {
          "consumer.deliveryFee.global": {
            ...baseMatch(),
            operation: "exact",
            role: "exact-role",
            scope: "global",
            subject: "term",
          },
          "consumer.section.generic": {
            ...baseMatch(),
            operation: "exact",
            role: "exact-role",
            scope: "section",
            subject: "kind",
          },
        },
      },
    ],
    rejected: [],
    selected: undefined,
    selectedReason: undefined,
    status: "ambiguous",
  });
});

void test("specificity dispatch treats unrelated guard predicates as incomparable", () => {
  const decision = dispatch({
    candidates: [
      candidate({
        id: "consumer.value.guard",
        match: {
          guard: valueEquals("2.50"),
        },
      }),
      candidate({
        id: "consumer.subject.guard",
        match: {
          guard: {
            level: "exact-predicate",
            predicate: "subject",
            value: "selected",
          },
        },
      }),
    ],
  });

  assert.equal(decision.status, "ambiguous");
  assert.deepEqual(decision.explain.ambiguous, ["consumer.value.guard", "consumer.subject.guard"]);
  assert.deepEqual(diagnosticCodes(decision), ["dispatch.ambiguous"]);
});

void test("specificity dispatch reports cross-module equal-specificity matches as ambiguous", () => {
  const decision = dispatch({
    candidates: [
      candidate({
        id: "consumer.moduleA.provide",
        moduleId: "module-a",
      }),
      candidate({
        id: "consumer.moduleB.provide",
        moduleId: "module-b",
      }),
    ],
  });

  assert.equal(decision.status, "ambiguous");
  assert.deepEqual(decision.explain.ambiguous, [
    "consumer.moduleA.provide",
    "consumer.moduleB.provide",
  ]);
  assert.deepEqual(diagnosticCodes(decision), ["dispatch.ambiguous"]);
});

void test("specificity dispatch uses source order inside one declaration list", () => {
  const decision = dispatch({
    candidates: [
      candidate({
        id: "consumer.declared.second",
        sourceOrder: 2,
      }),
      candidate({
        id: "consumer.declared.first",
        sourceOrder: 1,
      }),
    ],
  });

  assert.deepEqual(canonical(decision), {
    ambiguous: [],
    diagnostics: [],
    rejected: [],
    selected: "consumer.declared.first",
    selectedReason: "selected by source order within one declaration list",
    status: "selected",
  });
});

void test("specificity dispatch source-order equality is independent of object key order", () => {
  const decision = dispatch({
    candidates: [
      candidate({
        id: "consumer.declared.second",
        match: {
          guard: {
            value: "2.50",
            predicate: "value",
            level: "exact-predicate",
          },
        },
        sourceOrder: 2,
      }),
      candidate({
        id: "consumer.declared.first",
        match: {
          guard: {
            level: "exact-predicate",
            predicate: "value",
            value: "2.50",
          },
        },
        sourceOrder: 1,
      }),
    ],
  });

  assert.equal(decision.status, "selected");
  assert.equal(decision.selected, "consumer.declared.first");
  assert.equal(
    decision.explain.selectedReason,
    "selected by source order within one declaration list",
  );
});

void test("specificity dispatch lets explicit priority resolve an incomparable pair", () => {
  const decision = dispatch({
    candidates: [
      candidate({
        id: "consumer.deliveryFee.global",
        match: {
          operation: "exact",
          role: "exact-role",
          scope: "global",
          subject: "term",
        },
      }),
      candidate({
        id: "consumer.section.generic",
        match: {
          operation: "exact",
          role: "exact-role",
          scope: "section",
          subject: "kind",
        },
        priority: 10,
      }),
    ],
  });

  assert.deepEqual(canonical(decision), {
    ambiguous: [],
    diagnostics: [
      {
        candidateIds: ["consumer.section.generic"],
        code: "dispatch.override_used",
      },
    ],
    rejected: [],
    selected: "consumer.section.generic",
    selectedReason: "selected by explicit priority override",
    status: "selected",
  });
});

void test("specificity dispatch keeps equal-priority incomparable matches ambiguous", () => {
  const decision = dispatch({
    candidates: [
      candidate({
        id: "consumer.deliveryFee.global",
        match: {
          operation: "exact",
          role: "exact-role",
          scope: "global",
          subject: "term",
        },
        priority: 10,
      }),
      candidate({
        id: "consumer.section.generic",
        match: {
          operation: "exact",
          role: "exact-role",
          scope: "section",
          subject: "kind",
        },
        priority: 10,
      }),
    ],
  });

  assert.equal(decision.status, "ambiguous");
  assert.deepEqual(diagnosticCodes(decision), ["dispatch.ambiguous"]);
});

void test("specificity dispatch summarizes ambiguity frequency for a realistic candidate set", () => {
  const decisions = [
    dispatch({
      candidates: realisticCandidates({
        defaultBrowser: true,
        exactTerm: true,
        genericProject: true,
        valueExact: true,
        valuePresent: true,
      }),
    }),
    dispatch({
      candidates: realisticCandidates({
        exactTermGlobal: true,
        sectionGeneric: true,
      }),
    }),
    dispatch({
      candidates: realisticCandidates({
        exactTermGlobal: true,
        prioritySectionGeneric: true,
      }),
    }),
    dispatch({
      candidates: realisticCandidates({}),
    }),
    dispatch({
      candidates: realisticCandidates({
        defaultBrowser: true,
      }),
    }),
    dispatch({
      candidates: realisticCandidates({
        defaultBrowser: true,
        genericProject: true,
      }),
    }),
  ];

  assert.deepEqual(
    decisions.map((decision) => ({
      diagnostics: diagnosticCodes(decision),
      selected: decision.selected,
      status: decision.status,
    })),
    [
      {
        diagnostics: [],
        selected: "consumer.deliveryFee.value250",
        status: "selected",
      },
      {
        diagnostics: ["dispatch.ambiguous"],
        selected: undefined,
        status: "ambiguous",
      },
      {
        diagnostics: ["dispatch.override_used"],
        selected: "consumer.section.priority",
        status: "selected",
      },
      {
        diagnostics: ["dispatch.no_match"],
        selected: undefined,
        status: "no-match",
      },
      {
        diagnostics: ["dispatch.default_used"],
        selected: "default.browser.provide",
        status: "selected",
      },
      {
        diagnostics: [],
        selected: "consumer.project.genericProvide",
        status: "selected",
      },
    ],
  );
  assert.deepEqual(summarize(decisions), {
    ambiguous: 1,
    ambiguityRate: "1/6",
    noMatch: 1,
    overrideUsed: 1,
    selected: 4,
    total: 6,
  });
});

type CanonicalDecision = {
  readonly ambiguous: readonly string[];
  readonly diagnostics: readonly {
    readonly candidateIds: readonly string[];
    readonly code: string;
    readonly specificity?: Record<string, DispatchSpecificity>;
  }[];
  readonly rejected: readonly {
    readonly id: string;
    readonly reason: string;
  }[];
  readonly selected: string | undefined;
  readonly selectedReason: string | undefined;
  readonly status: DispatchDecision["status"];
};

function canonical(decision: DispatchDecision): CanonicalDecision {
  return {
    ambiguous: decision.explain.ambiguous,
    diagnostics: decision.diagnostics.map((diagnostic) => ({
      candidateIds: diagnostic.candidateIds,
      code: diagnostic.code,
      ...(diagnostic.specificity === undefined ? {} : { specificity: diagnostic.specificity }),
    })),
    rejected: decision.explain.rejected,
    selected: decision.selected,
    selectedReason: decision.explain.selectedReason,
    status: decision.status,
  };
}

function diagnosticCodes(decision: DispatchDecision): readonly string[] {
  return decision.diagnostics.map((diagnostic) => diagnostic.code);
}

function candidate(
  input: {
    readonly id: string;
    readonly alwaysShadowedBy?: DispatchCandidate["alwaysShadowedBy"];
    readonly layer?: DispatchCandidate["layer"];
    readonly match?: Partial<DispatchSpecificity>;
    readonly moduleId?: string;
    readonly priority?: number;
    readonly sourceOrder?: number;
  } & Partial<Pick<DispatchCandidate, "declarationId" | "matches">>,
): DispatchCandidate {
  return {
    declarationId: input.declarationId ?? "main",
    id: input.id,
    ...(input.alwaysShadowedBy === undefined ? {} : { alwaysShadowedBy: input.alwaysShadowedBy }),
    layer: input.layer ?? "consumer",
    match: {
      ...baseMatch(),
      ...input.match,
    },
    matches: input.matches ?? true,
    moduleId: input.moduleId ?? "test-module",
    ...(input.priority === undefined ? {} : { priority: input.priority }),
    sourceOrder: input.sourceOrder ?? 1,
  };
}

function realisticCandidates(input: {
  readonly defaultBrowser?: boolean;
  readonly exactTerm?: boolean;
  readonly exactTermGlobal?: boolean;
  readonly genericProject?: boolean;
  readonly prioritySectionGeneric?: boolean;
  readonly sectionGeneric?: boolean;
  readonly valueExact?: boolean;
  readonly valuePresent?: boolean;
}): readonly DispatchCandidate[] {
  return [
    candidate({
      id: "default.browser.provide",
      layer: "default",
      matches: input.defaultBrowser ?? false,
      match: {
        operation: "exact",
        role: "exact-role",
        scope: "global",
        subject: "any",
      },
    }),
    candidate({
      id: "consumer.project.genericProvide",
      matches: input.genericProject ?? false,
      match: {
        operation: "exact",
        role: "exact-role",
        scope: "project",
        subject: "any",
      },
    }),
    candidate({
      id: "consumer.section.generic",
      matches: input.sectionGeneric ?? false,
      match: {
        operation: "exact",
        role: "exact-role",
        scope: "section",
        subject: "kind",
      },
    }),
    candidate({
      id: "consumer.section.priority",
      matches: input.prioritySectionGeneric ?? false,
      match: {
        operation: "exact",
        role: "exact-role",
        scope: "section",
        subject: "kind",
      },
      priority: 10,
    }),
    candidate({
      id: "consumer.deliveryFee.provide",
      matches: input.exactTerm ?? false,
      match: {
        operation: "exact",
        role: "exact-role",
        scope: "project",
        subject: "term",
      },
    }),
    candidate({
      id: "consumer.deliveryFee.global",
      matches: input.exactTermGlobal ?? false,
      match: {
        operation: "exact",
        role: "exact-role",
        scope: "global",
        subject: "term",
      },
    }),
    candidate({
      id: "consumer.deliveryFee.valuePresent",
      matches: input.valuePresent ?? false,
      match: {
        guard: {
          level: "value-presence",
        },
        operation: "exact",
        role: "exact-role",
        scope: "project",
        subject: "term",
      },
    }),
    candidate({
      id: "consumer.deliveryFee.value250",
      matches: input.valueExact ?? false,
      match: {
        guard: valueEquals("2.50"),
        operation: "exact",
        role: "exact-role",
        scope: "project",
        subject: "term",
      },
    }),
  ];
}

function baseMatch(): DispatchSpecificity {
  return {
    guard: {
      level: "any",
    },
    operation: "exact",
    role: "exact-role",
    scope: "project",
    subject: "term",
  };
}

function valueEquals(value: string): GuardSpecificity {
  return {
    level: "exact-predicate",
    predicate: "value",
    value,
  };
}
