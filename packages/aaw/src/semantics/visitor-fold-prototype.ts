import type { ClassifiedNode, ClassifiedSpan } from "@aaw/aaw/classification/types";
import type { InteractionKind, ResourceRole } from "@aaw/aaw/execution/binding";
import type { OperationId } from "@aaw/aaw/operations/types";
import type { SourceAnchor } from "@aaw/markdown/surface/types";

import { dispatch, type DispatchCandidate, type DispatchDecision } from "./dispatch-prototype.js";

export type VisitorOutcomeStatus =
  | "ambiguous"
  | "blocked"
  | "failed"
  | "passed"
  | "skipped-incoherent";

export type VisitorDiagnosticOwner = "author" | "dev" | "dialect/data" | "product";

export type VisitorDiagnostic = {
  readonly code: string;
  readonly message: string;
  readonly owner: VisitorDiagnosticOwner;
  readonly severity: "error" | "info" | "warning";
  readonly anchor?: SourceAnchor;
};

export type VisitorEffect =
  | {
      readonly kind: "Assertion";
      readonly interaction: Extract<InteractionKind, "assertText">;
      readonly resource: VisitorResource;
      readonly text: string;
    }
  | {
      readonly kind: "PlaywrightAction";
      readonly interaction: Exclude<InteractionKind, "assertText">;
      readonly resource: VisitorResource;
      readonly value?: string;
    };

export type VisitorResource = {
  readonly abstractHandle: string;
  readonly role: ResourceRole;
  readonly termId: string;
};

export type VisitorFoldResult = {
  readonly effects: readonly VisitorEffect[];
  readonly outcomes: readonly VisitorOutcome[];
  readonly rollup: VisitorRollup;
};

export type VisitorOutcome = {
  readonly diagnostics: readonly VisitorDiagnostic[];
  readonly effect?: VisitorEffect;
  readonly nodeId: string;
  readonly status: VisitorOutcomeStatus;
  readonly trace: readonly VisitorTraceEntry[];
};

export type VisitorRollup = Record<VisitorOutcomeStatus, number>;

export type VisitorTraceEntry = {
  readonly contextAfter: VisitorContext;
  readonly contextBefore: VisitorContext;
  readonly contribution?: ContextContribution;
  readonly decision?: DispatchDecision;
  readonly diagnostics: readonly VisitorDiagnostic[];
  readonly matched: "matched" | "rejected" | "skipped";
  readonly node: {
    readonly id: string;
    readonly kind: VisitorNode["kind"];
    readonly particle: string;
    readonly path: readonly string[];
  };
  readonly reason: string;
  readonly synthesized?: unknown;
  readonly visitorId: string;
  readonly visitorRole: Visitor["role"];
};

export type VisitorNode = {
  readonly anchor: SourceAnchor;
  readonly headingPath: readonly string[];
  readonly id: string;
  readonly kind: "classified" | "synthetic" | "tree";
  readonly operations: readonly ClassifiedOperationView[];
  readonly role?: string;
  readonly terms: readonly ClassifiedTermView[];
  readonly text: string;
};

export type ClassifiedOperationView = {
  readonly operationId: OperationId;
  readonly text: string;
};

export type ClassifiedTermView = {
  readonly termId: string;
  readonly text: string;
};

export type VisitorContext = {
  readonly diagnostics: readonly VisitorDiagnostic[];
  readonly facts: readonly string[];
  readonly lineage: readonly string[];
  readonly operation?: VisitorOperationIntent;
  readonly references: readonly string[];
  readonly role?: string;
  readonly scope: {
    readonly constraints: readonly string[];
  };
  readonly world: {
    readonly handle: string;
  };
};

export type VisitorOperationIntent = {
  readonly family: "action" | "assertion";
  readonly interaction: InteractionKind;
  readonly operationId: OperationId;
  readonly role: ResourceRole;
  readonly text?: string;
};

export type ContextField = keyof ContextContribution;

export type MergePolicy = "append" | "intersect-narrow" | "replaceByDescent" | "transform-narrow";

export type MergePolicies = Partial<Record<ContextField, MergePolicy>>;

export type ContextContribution = {
  readonly diagnostics?: readonly VisitorDiagnostic[];
  readonly facts?: readonly string[];
  readonly operation?: VisitorOperationIntent;
  readonly references?: readonly string[];
  readonly role?: string;
  readonly scope?: {
    readonly constraints: readonly string[];
  };
  readonly world?: {
    readonly handle: string;
  };
};

export type Visitor =
  | {
      readonly id: string;
      readonly kind: "coherence";
      readonly role: "coherence";
      readonly visit: (input: VisitorVisitInput) => CoherenceVisit;
    }
  | {
      readonly id: string;
      readonly kind: "accumulator";
      readonly role: "accumulator";
      readonly visit: (input: VisitorVisitInput) => AccumulatorVisit;
    }
  | {
      readonly id: string;
      readonly kind: "resolver";
      readonly role: "resolver";
      readonly visit: (input: VisitorVisitInput) => ResolverVisit;
    };

export type VisitorVisitInput = {
  readonly context: VisitorContext;
  readonly node: VisitorNode;
};

export type AccumulatorVisit =
  | {
      readonly contribution: ContextContribution;
      readonly matched: true;
      readonly reason: string;
      readonly synthesized?: unknown;
    }
  | {
      readonly matched: false;
      readonly reason: string;
    };

export type CoherenceVisit =
  | {
      readonly diagnostics: readonly VisitorDiagnostic[];
      readonly matched: true;
      readonly reason: string;
      readonly status: "skipped-incoherent";
    }
  | {
      readonly matched: false;
      readonly reason: string;
    };

export type ResolverVisit =
  | {
      readonly candidate: ResolverCandidate;
      readonly matched: true;
      readonly reason: string;
      readonly synthesized?: unknown;
    }
  | {
      readonly matched: false;
      readonly reason: string;
    };

export type ResolverCandidate = {
  readonly dispatch: DispatchCandidate;
  readonly resource: VisitorResource;
};

export type VisitorFoldInput = {
  readonly mergePolicies: MergePolicies;
  readonly nodes: readonly VisitorNode[];
  readonly visitors: readonly Visitor[];
};

export type VisitorTreeNode = {
  readonly children: readonly VisitorTreeNode[];
  readonly node: VisitorNode;
};

export function visitorNodeFromClassification(input: {
  readonly node: ClassifiedNode;
  readonly spans: readonly ClassifiedSpan[];
}): VisitorNode {
  return {
    anchor: input.node.source.anchor,
    headingPath: input.node.headingPath,
    id: input.node.id,
    kind: "classified",
    operations: input.spans
      .filter((span) => span.kind === "operation")
      .flatMap((span) =>
        span.candidates.map((candidate) => ({
          operationId: candidate.operationId,
          text: span.text,
        })),
      ),
    terms: input.spans
      .filter((span) => span.kind === "term")
      .flatMap((span) =>
        span.candidates.map((candidate) => ({
          termId: candidate.termId,
          text: span.text,
        })),
      ),
    ...(input.node.role === undefined ? {} : { role: input.node.role }),
    text: input.node.source.text,
  };
}

export function foldVisitors(input: VisitorFoldInput): VisitorFoldResult {
  const outcomes = input.nodes.map((node) =>
    visitNode({
      inheritedContext: initialContext(node),
      mergePolicies: input.mergePolicies,
      node,
      visitors: input.visitors,
    }),
  );

  return resultFromOutcomes(outcomes);
}

export function foldVisitorTree(input: {
  readonly mergePolicies: MergePolicies;
  readonly root: VisitorTreeNode;
  readonly visitors: readonly Visitor[];
}): VisitorFoldResult {
  return resultFromOutcomes(
    visitTreeNode({
      inheritedContext: {
        ...initialContext(input.root.node),
        lineage: [],
      },
      mergePolicies: input.mergePolicies,
      tree: input.root,
      visitors: input.visitors,
    }).outcomes,
  );
}

function resultFromOutcomes(outcomes: readonly VisitorOutcome[]): VisitorFoldResult {
  return {
    effects: outcomes.flatMap((outcome) => (outcome.effect === undefined ? [] : [outcome.effect])),
    outcomes,
    rollup: summarizeOutcomes(outcomes),
  };
}

function visitTreeNode(input: {
  readonly inheritedContext: VisitorContext;
  readonly mergePolicies: MergePolicies;
  readonly tree: VisitorTreeNode;
  readonly visitors: readonly Visitor[];
}): {
  readonly context: VisitorContext;
  readonly outcomes: readonly VisitorOutcome[];
} {
  const visited = visitNodeWithContext({
    allowPassThrough: input.tree.children.length > 0,
    inheritedContext: {
      ...input.inheritedContext,
      lineage: [...input.inheritedContext.lineage, input.tree.node.id],
    },
    mergePolicies: input.mergePolicies,
    node: input.tree.node,
    visitors: input.visitors,
  });
  const childResults = input.tree.children.map((child) =>
    visitTreeNode({
      inheritedContext: visited.context,
      mergePolicies: input.mergePolicies,
      tree: child,
      visitors: input.visitors,
    }),
  );

  return {
    context: visited.context,
    outcomes: [...visited.outcomes, ...childResults.flatMap((childResult) => childResult.outcomes)],
  };
}

export function summarizeOutcomes(outcomes: readonly VisitorOutcome[]): VisitorRollup {
  return outcomes.reduce<VisitorRollup>(
    (summary, outcome) => ({
      ...summary,
      [outcome.status]: summary[outcome.status] + 1,
    }),
    {
      ambiguous: 0,
      blocked: 0,
      failed: 0,
      passed: 0,
      "skipped-incoherent": 0,
    },
  );
}

function visitNode(input: {
  readonly inheritedContext: VisitorContext;
  readonly mergePolicies: MergePolicies;
  readonly node: VisitorNode;
  readonly visitors: readonly Visitor[];
}): VisitorOutcome {
  return (
    visitNodeWithContext({
      ...input,
      allowPassThrough: false,
    }).outcomes[0] ?? {
      diagnostics: [],
      nodeId: input.node.id,
      status: "failed",
      trace: [],
    }
  );
}

function visitNodeWithContext(input: {
  readonly allowPassThrough: boolean;
  readonly inheritedContext: VisitorContext;
  readonly mergePolicies: MergePolicies;
  readonly node: VisitorNode;
  readonly visitors: readonly Visitor[];
}): {
  readonly context: VisitorContext;
  readonly outcomes: readonly VisitorOutcome[];
} {
  const accumulated = accumulateContext(input);

  if (accumulated.outcome !== undefined) {
    return {
      context: accumulated.context,
      outcomes: [accumulated.outcome],
    };
  }

  const coherent = checkCoherence({
    context: accumulated.context,
    diagnostics: accumulated.diagnostics,
    node: input.node,
    trace: accumulated.trace,
    visitors: input.visitors,
  });

  if (coherent.outcome !== undefined) {
    return {
      context: coherent.context,
      outcomes: [coherent.outcome],
    };
  }

  const resolved = collectResolverCandidates({
    context: coherent.context,
    node: input.node,
    trace: coherent.trace,
    visitors: input.visitors,
  });
  const { context } = resolved;
  const resolverCandidates = resolved.candidates;
  const { diagnostics } = coherent;
  const { trace } = resolved;

  if (
    input.allowPassThrough &&
    resolverCandidates.length === 0 &&
    context.operation === undefined &&
    diagnostics.length === 0
  ) {
    return {
      context,
      outcomes: [
        {
          diagnostics: [],
          nodeId: input.node.id,
          status: "passed",
          trace,
        },
      ],
    };
  }

  const decision = dispatch({
    candidates: resolverCandidates.map((candidate) => candidate.dispatch),
  });
  const selected = resolverCandidates.find(
    (candidate) => candidate.dispatch.id === decision.selected,
  );
  const decisionDiagnostics = decision.diagnostics.map((diagnostic) => ({
    code: diagnostic.code,
    message: diagnostic.message,
    owner: "dev" as const,
    severity: "warning" as const,
    anchor: input.node.anchor,
  }));
  const diagnosticsWithDecision = [...diagnostics, ...decisionDiagnostics];

  const decisionTrace = traceEntry({
    contextAfter: context,
    contextBefore: context,
    decision,
    diagnostics: decisionDiagnostics,
    matched: decision.status === "selected" ? "matched" : "rejected",
    node: input.node,
    reason:
      decision.status === "selected"
        ? `selected ${decision.selected ?? "unknown resolver"}`
        : `dispatch ${decision.status}`,
    synthesized: selected?.resource,
    visitor: {
      id: "visitor-fold.dispatch",
      kind: "resolver",
      role: "resolver",
      visit: () => ({
        matched: false,
        reason: "trace-only dispatch participant",
      }),
    },
  });
  const traceWithDecision = [...trace, decisionTrace];

  if (decision.status === "ambiguous") {
    return {
      context,
      outcomes: [
        {
          diagnostics: diagnosticsWithDecision,
          nodeId: input.node.id,
          status: "ambiguous",
          trace: traceWithDecision,
        },
      ],
    };
  }

  if (selected === undefined || context.operation === undefined) {
    const diagnostic = {
      code: "visitor.effect.no_effect",
      message: "The visitor fold did not synthesize an executable effect.",
      owner: "dev" as const,
      severity: "error" as const,
      anchor: input.node.anchor,
    };

    return {
      context,
      outcomes: [
        {
          diagnostics: [...diagnosticsWithDecision, diagnostic],
          nodeId: input.node.id,
          status: "failed",
          trace: [
            ...traceWithDecision,
            traceEntry({
              contextAfter: context,
              contextBefore: context,
              diagnostics: [diagnostic],
              matched: "rejected",
              node: input.node,
              reason: diagnostic.message,
              visitor: {
                id: "visitor-fold.effect",
                kind: "resolver",
                role: "resolver",
                visit: () => ({
                  matched: false,
                  reason: "trace-only effect participant",
                }),
              },
            }),
          ],
        },
      ],
    };
  }

  const effect = effectFor({
    operation: context.operation,
    resource: selected.resource,
  });

  return {
    context,
    outcomes: [
      {
        diagnostics: diagnosticsWithDecision,
        effect,
        nodeId: input.node.id,
        status: "passed",
        trace: [
          ...traceWithDecision,
          traceEntry({
            contextAfter: context,
            contextBefore: context,
            matched: "matched",
            node: input.node,
            reason: "synthesized effect from selected resource and operation intent",
            synthesized: effect,
            visitor: {
              id: "visitor-fold.effect",
              kind: "resolver",
              role: "resolver",
              visit: () => ({
                matched: false,
                reason: "trace-only effect participant",
              }),
            },
          }),
        ],
      },
    ],
  };
}

type AccumulatedState = {
  readonly context: VisitorContext;
  readonly diagnostics: readonly VisitorDiagnostic[];
  readonly outcome?: VisitorOutcome;
  readonly trace: readonly VisitorTraceEntry[];
};

function accumulateContext(input: {
  readonly inheritedContext: VisitorContext;
  readonly mergePolicies: MergePolicies;
  readonly node: VisitorNode;
  readonly visitors: readonly Visitor[];
}): AccumulatedState {
  return input.visitors
    .filter(
      (visitor): visitor is Extract<Visitor, { readonly role: "accumulator" }> =>
        visitor.role === "accumulator",
    )
    .reduce<AccumulatedState>(
      (state, visitor) =>
        state.outcome === undefined
          ? visitAccumulator({
              mergePolicies: input.mergePolicies,
              node: input.node,
              state,
              visitor,
            })
          : state,
      {
        context: input.inheritedContext,
        diagnostics: [],
        trace: [],
      },
    );
}

function visitAccumulator(input: {
  readonly mergePolicies: MergePolicies;
  readonly node: VisitorNode;
  readonly state: AccumulatedState;
  readonly visitor: Extract<Visitor, { readonly role: "accumulator" }>;
}): AccumulatedState {
  const before = input.state.context;
  const result = input.visitor.visit({
    context: input.state.context,
    node: input.node,
  });

  if (!result.matched) {
    return {
      ...input.state,
      trace: [
        ...input.state.trace,
        traceEntry({
          contextAfter: input.state.context,
          contextBefore: before,
          matched: "skipped",
          node: input.node,
          reason: result.reason,
          visitor: input.visitor,
        }),
      ],
    };
  }

  const merged = applyContribution({
    context: input.state.context,
    contribution: result.contribution,
    mergePolicies: input.mergePolicies,
  });

  if (!merged.ok) {
    const diagnostic = {
      code: "visitor.context.merge_policy_missing",
      message: merged.message,
      owner: "dev" as const,
      severity: "error" as const,
      anchor: input.node.anchor,
    };
    const trace = [
      ...input.state.trace,
      traceEntry({
        contextAfter: input.state.context,
        contextBefore: before,
        diagnostics: [diagnostic],
        matched: "rejected",
        node: input.node,
        reason: merged.message,
        synthesized: result.synthesized,
        visitor: input.visitor,
        contribution: result.contribution,
      }),
    ];
    const diagnostics = [...input.state.diagnostics, diagnostic];

    return {
      ...input.state,
      diagnostics,
      outcome: {
        diagnostics,
        nodeId: input.node.id,
        status: "failed",
        trace,
      },
      trace,
    };
  }

  return {
    ...input.state,
    context: merged.context,
    trace: [
      ...input.state.trace,
      traceEntry({
        contextAfter: merged.context,
        contextBefore: before,
        contribution: result.contribution,
        matched: "matched",
        node: input.node,
        reason: result.reason,
        synthesized: result.synthesized,
        visitor: input.visitor,
      }),
    ],
  };
}

type CoherenceState = {
  readonly context: VisitorContext;
  readonly diagnostics: readonly VisitorDiagnostic[];
  readonly outcome?: VisitorOutcome;
  readonly trace: readonly VisitorTraceEntry[];
};

function checkCoherence(input: {
  readonly context: VisitorContext;
  readonly diagnostics: readonly VisitorDiagnostic[];
  readonly node: VisitorNode;
  readonly trace: readonly VisitorTraceEntry[];
  readonly visitors: readonly Visitor[];
}): CoherenceState {
  return input.visitors
    .filter(
      (visitor): visitor is Extract<Visitor, { readonly role: "coherence" }> =>
        visitor.role === "coherence",
    )
    .reduce<CoherenceState>(
      (state, visitor) =>
        state.outcome === undefined
          ? visitCoherence({
              node: input.node,
              state,
              visitor,
            })
          : state,
      {
        context: input.context,
        diagnostics: input.diagnostics,
        trace: input.trace,
      },
    );
}

function visitCoherence(input: {
  readonly node: VisitorNode;
  readonly state: CoherenceState;
  readonly visitor: Extract<Visitor, { readonly role: "coherence" }>;
}): CoherenceState {
  const before = input.state.context;
  const result = input.visitor.visit({
    context: input.state.context,
    node: input.node,
  });

  if (!result.matched) {
    return {
      ...input.state,
      trace: [
        ...input.state.trace,
        traceEntry({
          contextAfter: input.state.context,
          contextBefore: before,
          matched: "skipped",
          node: input.node,
          reason: result.reason,
          visitor: input.visitor,
        }),
      ],
    };
  }

  const diagnostics = [...input.state.diagnostics, ...result.diagnostics];
  const trace = [
    ...input.state.trace,
    traceEntry({
      contextAfter: input.state.context,
      contextBefore: before,
      diagnostics: result.diagnostics,
      matched: "rejected",
      node: input.node,
      reason: result.reason,
      visitor: input.visitor,
    }),
  ];

  return {
    ...input.state,
    diagnostics,
    outcome: {
      diagnostics,
      nodeId: input.node.id,
      status: result.status,
      trace,
    },
    trace,
  };
}

type ResolverState = {
  readonly candidates: readonly ResolverCandidate[];
  readonly context: VisitorContext;
  readonly trace: readonly VisitorTraceEntry[];
};

function collectResolverCandidates(input: {
  readonly context: VisitorContext;
  readonly node: VisitorNode;
  readonly trace: readonly VisitorTraceEntry[];
  readonly visitors: readonly Visitor[];
}): ResolverState {
  return input.visitors
    .filter(
      (visitor): visitor is Extract<Visitor, { readonly role: "resolver" }> =>
        visitor.role === "resolver",
    )
    .reduce<ResolverState>(
      (state, visitor) =>
        visitResolver({
          node: input.node,
          state,
          visitor,
        }),
      {
        candidates: [],
        context: input.context,
        trace: input.trace,
      },
    );
}

function visitResolver(input: {
  readonly node: VisitorNode;
  readonly state: ResolverState;
  readonly visitor: Extract<Visitor, { readonly role: "resolver" }>;
}): ResolverState {
  const before = input.state.context;
  const result = input.visitor.visit({
    context: input.state.context,
    node: input.node,
  });

  return !result.matched
    ? {
        ...input.state,
        trace: [
          ...input.state.trace,
          traceEntry({
            contextAfter: input.state.context,
            contextBefore: before,
            matched: "rejected",
            node: input.node,
            reason: result.reason,
            visitor: input.visitor,
          }),
        ],
      }
    : {
        ...input.state,
        candidates: [...input.state.candidates, result.candidate],
        trace: [
          ...input.state.trace,
          traceEntry({
            contextAfter: input.state.context,
            contextBefore: before,
            matched: "matched",
            node: input.node,
            reason: result.reason,
            synthesized: result.synthesized ?? result.candidate.resource,
            visitor: input.visitor,
          }),
        ],
      };
}

function effectFor(input: {
  readonly operation: VisitorOperationIntent;
  readonly resource: VisitorResource;
}): VisitorEffect {
  if (input.operation.interaction === "assertText") {
    return {
      kind: "Assertion",
      interaction: input.operation.interaction,
      resource: input.resource,
      text: input.operation.text ?? "",
    };
  }

  return {
    kind: "PlaywrightAction",
    interaction: input.operation.interaction,
    resource: input.resource,
    ...(input.operation.text === undefined ? {} : { value: input.operation.text }),
  };
}

type MergeResult =
  | {
      readonly context: VisitorContext;
      readonly ok: true;
    }
  | {
      readonly message: string;
      readonly ok: false;
    };

function applyContribution(input: {
  readonly context: VisitorContext;
  readonly contribution: ContextContribution;
  readonly mergePolicies: MergePolicies;
}): MergeResult {
  const fields = Object.keys(input.contribution) as readonly ContextField[];
  const fieldWithoutPolicy = fields.find((field) => input.mergePolicies[field] === undefined);

  if (fieldWithoutPolicy !== undefined) {
    return {
      message: `Context field "${fieldWithoutPolicy}" cannot be mutated without a declared merge policy.`,
      ok: false,
    };
  }

  return {
    context: fields.reduce((context, field) => {
      const policy = input.mergePolicies[field];

      if (policy === undefined) {
        return context;
      }

      return mergeField({
        context,
        contribution: input.contribution,
        field,
        policy,
      });
    }, input.context),
    ok: true,
  };
}

function mergeField(input: {
  readonly context: VisitorContext;
  readonly contribution: ContextContribution;
  readonly field: ContextField;
  readonly policy: MergePolicy;
}): VisitorContext {
  switch (input.field) {
    case "diagnostics":
      assertPolicy({ field: input.field, policy: input.policy, expected: "append" });
      return {
        ...input.context,
        diagnostics: [...input.context.diagnostics, ...(input.contribution.diagnostics ?? [])],
      };
    case "facts":
      assertPolicy({ field: input.field, policy: input.policy, expected: "append" });
      return {
        ...input.context,
        facts: [...input.context.facts, ...(input.contribution.facts ?? [])],
      };
    case "operation":
      assertPolicy({
        field: input.field,
        policy: input.policy,
        expected: "replaceByDescent",
      });
      return {
        ...input.context,
        ...(input.contribution.operation === undefined
          ? {}
          : { operation: input.contribution.operation }),
      };
    case "references":
      assertPolicy({ field: input.field, policy: input.policy, expected: "append" });
      return {
        ...input.context,
        references: [...input.context.references, ...(input.contribution.references ?? [])],
      };
    case "role":
      assertPolicy({
        field: input.field,
        policy: input.policy,
        expected: "replaceByDescent",
      });
      return {
        ...input.context,
        ...(input.contribution.role === undefined ? {} : { role: input.contribution.role }),
      };
    case "scope":
      assertPolicy({
        field: input.field,
        policy: input.policy,
        expected: "intersect-narrow",
      });
      return {
        ...input.context,
        scope: {
          constraints: [
            ...input.context.scope.constraints,
            ...(input.contribution.scope?.constraints ?? []),
          ],
        },
      };
    case "world":
      assertPolicy({
        field: input.field,
        policy: input.policy,
        expected: "transform-narrow",
      });
      return {
        ...input.context,
        world: {
          handle:
            input.contribution.world === undefined
              ? input.context.world.handle
              : `${input.context.world.handle}/${input.contribution.world.handle}`,
        },
      };
  }
}

function assertPolicy(input: {
  readonly expected: MergePolicy;
  readonly field: ContextField;
  readonly policy: MergePolicy;
}): void {
  if (input.policy !== input.expected) {
    throw new Error(
      `Context field "${input.field}" requires merge policy "${input.expected}", got "${input.policy}".`,
    );
  }
}

function traceEntry(input: {
  readonly contextAfter: VisitorContext;
  readonly contextBefore: VisitorContext;
  readonly contribution?: ContextContribution | undefined;
  readonly decision?: DispatchDecision | undefined;
  readonly diagnostics?: readonly VisitorDiagnostic[] | undefined;
  readonly matched: VisitorTraceEntry["matched"];
  readonly node: VisitorNode;
  readonly reason: string;
  readonly synthesized?: unknown;
  readonly visitor: Visitor;
}): VisitorTraceEntry {
  return {
    contextAfter: input.contextAfter,
    contextBefore: input.contextBefore,
    ...(input.contribution === undefined ? {} : { contribution: input.contribution }),
    ...(input.decision === undefined ? {} : { decision: input.decision }),
    diagnostics: input.diagnostics ?? [],
    matched: input.matched,
    node: {
      id: input.node.id,
      kind: input.node.kind,
      particle: particleFor(input.visitor),
      path: [input.node.id, input.visitor.id],
    },
    reason: input.reason,
    ...(input.synthesized === undefined ? {} : { synthesized: input.synthesized }),
    visitorId: input.visitor.id,
    visitorRole: input.visitor.role,
  };
}

function initialContext(node: VisitorNode): VisitorContext {
  return {
    diagnostics: [],
    facts: [],
    lineage: [node.id],
    references: [],
    scope: {
      constraints: [],
    },
    world: {
      handle: "document",
    },
  };
}

function particleFor(visitor: Visitor): string {
  switch (visitor.role) {
    case "accumulator":
      return visitor.kind;
    case "coherence":
      return visitor.kind;
    case "resolver":
      return visitor.kind;
  }
}
