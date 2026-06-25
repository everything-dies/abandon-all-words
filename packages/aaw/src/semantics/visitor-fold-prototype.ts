import type { ClassifiedNode, ClassifiedSpan } from "../classification/types.js";
import type { InteractionKind, ResourceRole } from "../execution/binding.js";
import type { OperationId } from "../operations/types.js";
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
  code: string;
  message: string;
  owner: VisitorDiagnosticOwner;
  severity: "error" | "info" | "warning";
  anchor?: SourceAnchor;
};

export type VisitorEffect =
  | {
      kind: "Assertion";
      interaction: Extract<InteractionKind, "assertText">;
      resource: VisitorResource;
      text: string;
    }
  | {
      kind: "PlaywrightAction";
      interaction: Exclude<InteractionKind, "assertText">;
      resource: VisitorResource;
      value?: string;
    };

export type VisitorResource = {
  abstractHandle: string;
  role: ResourceRole;
  termId: string;
};

export type VisitorFoldResult = {
  effects: VisitorEffect[];
  outcomes: VisitorOutcome[];
  rollup: VisitorRollup;
};

export type VisitorOutcome = {
  diagnostics: VisitorDiagnostic[];
  effect?: VisitorEffect;
  nodeId: string;
  status: VisitorOutcomeStatus;
  trace: VisitorTraceEntry[];
};

export type VisitorRollup = Record<VisitorOutcomeStatus, number>;

export type VisitorTraceEntry = {
  contextAfter: VisitorContext;
  contextBefore: VisitorContext;
  contribution?: ContextContribution;
  decision?: DispatchDecision;
  diagnostics: VisitorDiagnostic[];
  matched: "matched" | "rejected" | "skipped";
  node: {
    id: string;
    kind: VisitorNode["kind"];
    particle: string;
    path: string[];
  };
  reason: string;
  synthesized?: unknown;
  visitorId: string;
  visitorRole: Visitor["role"];
};

export type VisitorNode = {
  anchor: SourceAnchor;
  headingPath: string[];
  id: string;
  kind: "classified" | "synthetic" | "tree";
  operations: ClassifiedOperationView[];
  role?: string;
  terms: ClassifiedTermView[];
  text: string;
};

export type ClassifiedOperationView = {
  operationId: OperationId;
  text: string;
};

export type ClassifiedTermView = {
  termId: string;
  text: string;
};

export type VisitorContext = {
  diagnostics: VisitorDiagnostic[];
  facts: string[];
  lineage: string[];
  operation?: VisitorOperationIntent;
  references: string[];
  role?: string;
  scope: {
    constraints: string[];
  };
  world: {
    handle: string;
  };
};

export type VisitorOperationIntent = {
  family: "action" | "assertion";
  interaction: InteractionKind;
  operationId: OperationId;
  role: ResourceRole;
  text?: string;
};

export type ContextField = keyof ContextContribution;

export type MergePolicy = "append" | "intersect-narrow" | "replaceByDescent" | "transform-narrow";

export type MergePolicies = Partial<Record<ContextField, MergePolicy>>;

export type ContextContribution = {
  diagnostics?: VisitorDiagnostic[];
  facts?: string[];
  operation?: VisitorOperationIntent;
  references?: string[];
  role?: string;
  scope?: {
    constraints: string[];
  };
  world?: {
    handle: string;
  };
};

export type Visitor =
  | {
      id: string;
      kind: "coherence";
      role: "coherence";
      visit: (input: VisitorVisitInput) => CoherenceVisit;
    }
  | {
      id: string;
      kind: "accumulator";
      role: "accumulator";
      visit: (input: VisitorVisitInput) => AccumulatorVisit;
    }
  | {
      id: string;
      kind: "resolver";
      role: "resolver";
      visit: (input: VisitorVisitInput) => ResolverVisit;
    };

export type VisitorVisitInput = {
  context: VisitorContext;
  node: VisitorNode;
};

export type AccumulatorVisit =
  | {
      contribution: ContextContribution;
      matched: true;
      reason: string;
      synthesized?: unknown;
    }
  | {
      matched: false;
      reason: string;
    };

export type CoherenceVisit =
  | {
      diagnostics: VisitorDiagnostic[];
      matched: true;
      reason: string;
      status: "skipped-incoherent";
    }
  | {
      matched: false;
      reason: string;
    };

export type ResolverVisit =
  | {
      candidate: ResolverCandidate;
      matched: true;
      reason: string;
      synthesized?: unknown;
    }
  | {
      matched: false;
      reason: string;
    };

export type ResolverCandidate = {
  dispatch: DispatchCandidate;
  resource: VisitorResource;
};

export type VisitorFoldInput = {
  mergePolicies: MergePolicies;
  nodes: VisitorNode[];
  visitors: Visitor[];
};

export type VisitorTreeNode = {
  children: VisitorTreeNode[];
  node: VisitorNode;
};

export function visitorNodeFromClassification(input: {
  node: ClassifiedNode;
  spans: ClassifiedSpan[];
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
  mergePolicies: MergePolicies;
  root: VisitorTreeNode;
  visitors: Visitor[];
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

function resultFromOutcomes(outcomes: VisitorOutcome[]): VisitorFoldResult {
  return {
    effects: outcomes.flatMap((outcome) => (outcome.effect === undefined ? [] : [outcome.effect])),
    outcomes,
    rollup: summarizeOutcomes(outcomes),
  };
}

function visitTreeNode(input: {
  inheritedContext: VisitorContext;
  mergePolicies: MergePolicies;
  tree: VisitorTreeNode;
  visitors: Visitor[];
}): {
  context: VisitorContext;
  outcomes: VisitorOutcome[];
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

export function summarizeOutcomes(outcomes: VisitorOutcome[]): VisitorRollup {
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
  inheritedContext: VisitorContext;
  mergePolicies: MergePolicies;
  node: VisitorNode;
  visitors: Visitor[];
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
  allowPassThrough: boolean;
  inheritedContext: VisitorContext;
  mergePolicies: MergePolicies;
  node: VisitorNode;
  visitors: Visitor[];
}): {
  context: VisitorContext;
  outcomes: VisitorOutcome[];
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
  const context = resolved.context;
  const resolverCandidates = resolved.candidates;
  const diagnostics = coherent.diagnostics;
  const trace = resolved.trace;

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
  diagnostics.push(...decisionDiagnostics);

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
          diagnostics,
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
          diagnostics: [...diagnostics, diagnostic],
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
        diagnostics,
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
  context: VisitorContext;
  diagnostics: VisitorDiagnostic[];
  outcome?: VisitorOutcome;
  trace: VisitorTraceEntry[];
};

function accumulateContext(input: {
  inheritedContext: VisitorContext;
  mergePolicies: MergePolicies;
  node: VisitorNode;
  visitors: Visitor[];
}): AccumulatedState {
  return input.visitors
    .filter(
      (visitor): visitor is Extract<Visitor, { role: "accumulator" }> =>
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
  mergePolicies: MergePolicies;
  node: VisitorNode;
  state: AccumulatedState;
  visitor: Extract<Visitor, { role: "accumulator" }>;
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
  context: VisitorContext;
  diagnostics: VisitorDiagnostic[];
  outcome?: VisitorOutcome;
  trace: VisitorTraceEntry[];
};

function checkCoherence(input: {
  context: VisitorContext;
  diagnostics: VisitorDiagnostic[];
  node: VisitorNode;
  trace: VisitorTraceEntry[];
  visitors: Visitor[];
}): CoherenceState {
  return input.visitors
    .filter(
      (visitor): visitor is Extract<Visitor, { role: "coherence" }> => visitor.role === "coherence",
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
  node: VisitorNode;
  state: CoherenceState;
  visitor: Extract<Visitor, { role: "coherence" }>;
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
  candidates: ResolverCandidate[];
  context: VisitorContext;
  trace: VisitorTraceEntry[];
};

function collectResolverCandidates(input: {
  context: VisitorContext;
  node: VisitorNode;
  trace: VisitorTraceEntry[];
  visitors: Visitor[];
}): ResolverState {
  return input.visitors
    .filter(
      (visitor): visitor is Extract<Visitor, { role: "resolver" }> => visitor.role === "resolver",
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
  node: VisitorNode;
  state: ResolverState;
  visitor: Extract<Visitor, { role: "resolver" }>;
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
  operation: VisitorOperationIntent;
  resource: VisitorResource;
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
      context: VisitorContext;
      ok: true;
    }
  | {
      message: string;
      ok: false;
    };

function applyContribution(input: {
  context: VisitorContext;
  contribution: ContextContribution;
  mergePolicies: MergePolicies;
}): MergeResult {
  const fields = Object.keys(input.contribution) as ContextField[];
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
  context: VisitorContext;
  contribution: ContextContribution;
  field: ContextField;
  policy: MergePolicy;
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
  expected: MergePolicy;
  field: ContextField;
  policy: MergePolicy;
}): void {
  if (input.policy !== input.expected) {
    throw new Error(
      `Context field "${input.field}" requires merge policy "${input.expected}", got "${input.policy}".`,
    );
  }
}

function traceEntry(input: {
  contextAfter: VisitorContext;
  contextBefore: VisitorContext;
  contribution?: ContextContribution | undefined;
  decision?: DispatchDecision | undefined;
  diagnostics?: VisitorDiagnostic[] | undefined;
  matched: VisitorTraceEntry["matched"];
  node: VisitorNode;
  reason: string;
  synthesized?: unknown;
  visitor: Visitor;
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
