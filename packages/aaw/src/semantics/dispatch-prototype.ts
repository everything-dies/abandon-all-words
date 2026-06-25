export type DispatchLayer = "consumer" | "default";

export type DispatchStatus = "ambiguous" | "no-match" | "selected";

export type DispatchDiagnosticCode =
  | "dispatch.ambiguous"
  | "dispatch.default_used"
  | "dispatch.no_match"
  | "dispatch.override_used"
  | "dispatch.shadowed";

export type AxisComparison = "equal" | "greater" | "incomparable" | "less";

export type OperationSpecificity = "exact" | "group" | "family" | "any";

export type SubjectSpecificity = "exact-subject" | "term" | "facet" | "kind" | "any";

export type RoleSpecificity = "exact-role" | "role-family" | "any";

export type ScopeSpecificity = "node" | "section" | "document" | "project" | "global";

export type GuardSpecificity =
  | {
      readonly level: "any";
    }
  | {
      readonly level: "value-presence";
    }
  | {
      readonly level: "predicate-kind";
      readonly predicate: "subject" | "value";
    }
  | {
      readonly level: "exact-predicate";
      readonly predicate: "subject" | "value";
      readonly value: string;
    };

export type DispatchSpecificity = {
  readonly guard: GuardSpecificity;
  readonly operation: OperationSpecificity;
  readonly role: RoleSpecificity;
  readonly scope: ScopeSpecificity;
  readonly subject: SubjectSpecificity;
};

export type DispatchCandidate = {
  /**
   * Prototype-only static-analysis marker. Current-dispatch dominance is reported in explain.rejected;
   * dispatch.shadowed is reserved for candidates known to be unreachable across the declaration set.
   */
  readonly alwaysShadowedBy?: string;
  readonly declarationId: string;
  readonly id: string;
  readonly layer: DispatchLayer;
  readonly match: DispatchSpecificity;
  readonly matches?: boolean;
  readonly moduleId: string;
  readonly priority?: number;
  readonly sourceOrder: number;
};

export type DispatchDiagnostic = {
  readonly candidateIds: readonly string[];
  readonly code: DispatchDiagnosticCode;
  readonly message: string;
  readonly specificity?: Record<string, DispatchSpecificity>;
};

export type DispatchRejection = {
  readonly id: string;
  readonly reason: string;
};

export type DispatchExplain = {
  readonly ambiguous: readonly string[];
  readonly rejected: readonly DispatchRejection[];
  readonly selected?: string;
  readonly selectedReason?: string;
  readonly specificity: Record<string, DispatchSpecificity>;
};

export type DispatchDecision = {
  readonly diagnostics: readonly DispatchDiagnostic[];
  readonly explain: DispatchExplain;
  readonly selected?: string;
  readonly status: DispatchStatus;
};

export type DispatchSummary = {
  readonly ambiguous: number;
  readonly ambiguityRate: string;
  readonly noMatch: number;
  readonly overrideUsed: number;
  readonly selected: number;
  readonly total: number;
};

const operationOrder = ["any", "family", "group", "exact"] as const;
const subjectOrder = ["any", "kind", "facet", "term", "exact-subject"] as const;
const roleOrder = ["any", "role-family", "exact-role"] as const;
const scopeOrder = ["global", "project", "document", "section", "node"] as const;

export function dispatch(input: {
  readonly candidates: readonly DispatchCandidate[];
}): DispatchDecision {
  const matching = input.candidates.filter((candidate) => candidate.matches !== false);
  const activeLayer = matching.some((candidate) => candidate.layer === "consumer")
    ? "consumer"
    : "default";
  const active = matching.filter((candidate) => candidate.layer === activeLayer);
  const inactive = matching.filter((candidate) => candidate.layer !== activeLayer);
  const inactiveRejections = inactive.map((candidate) => ({
    id: candidate.id,
    reason: "lower layer: consumer candidate matched",
  }));

  if (active.length === 0) {
    return {
      diagnostics: [
        {
          candidateIds: [],
          code: "dispatch.no_match",
          message: "No dispatch candidate matched.",
        },
      ],
      explain: {
        ambiguous: [],
        rejected: [],
        specificity: specificityById(matching),
      },
      status: "no-match",
    };
  }

  const nonDominated = active.filter(
    (candidate) =>
      !active.some((other) => other.id !== candidate.id && dominates(other, candidate)),
  );
  const dominated = active.filter((candidate) =>
    active.some((other) => other.id !== candidate.id && dominates(other, candidate)),
  );
  const dominatedRejections = dominated.map((candidate) => ({
    id: candidate.id,
    reason: `dominated by ${dominator({ candidate, candidates: active })?.id ?? "another candidate"}`,
  }));
  const baseDiagnostics = shadowedDiagnostics({
    candidates: dominated,
    dominators: active,
  });
  const [singleNonDominated] = nonDominated;
  const selected =
    nonDominated.length === 1 && singleNonDominated !== undefined
      ? {
          candidate: singleNonDominated,
          reason: "dominates every other matching candidate",
          diagnostics: [],
        }
      : (sourceOrderSelection(nonDominated) ?? prioritySelection(nonDominated));

  return selected === undefined
    ? ambiguousDecision({
        diagnostics: baseDiagnostics,
        explainSpecificity: specificityById(active),
        inactiveRejections,
        nonDominated,
        rejected: dominatedRejections,
      })
    : selectedDecision({
        candidate: selected.candidate,
        diagnostics: [...baseDiagnostics, ...selected.diagnostics],
        explainSpecificity: specificityById(active),
        inactiveRejections,
        reason: selected.reason,
        rejected: dominatedRejections,
      });
}

export function summarize(decisions: readonly DispatchDecision[]): DispatchSummary {
  const ambiguous = decisions.filter((decision) => decision.status === "ambiguous").length;
  const total = decisions.length;

  return {
    ambiguous,
    ambiguityRate: `${String(ambiguous)}/${String(total)}`,
    noMatch: decisions.filter((decision) => decision.status === "no-match").length,
    overrideUsed: decisions.filter((decision) =>
      decision.diagnostics.some((diagnostic) => diagnostic.code === "dispatch.override_used"),
    ).length,
    selected: decisions.filter((decision) => decision.status === "selected").length,
    total,
  };
}

function selectedDecision(input: {
  readonly candidate: DispatchCandidate;
  readonly diagnostics: readonly DispatchDiagnostic[];
  readonly explainSpecificity: Record<string, DispatchSpecificity>;
  readonly inactiveRejections: readonly DispatchRejection[];
  readonly reason: string;
  readonly rejected: readonly DispatchRejection[];
}): DispatchDecision {
  const defaultDiagnostic =
    input.candidate.layer === "default"
      ? [
          {
            candidateIds: [input.candidate.id],
            code: "dispatch.default_used" as const,
            message: `Default candidate "${input.candidate.id}" selected.`,
          },
        ]
      : [];

  return {
    diagnostics: [...input.diagnostics, ...defaultDiagnostic],
    explain: {
      ambiguous: [],
      rejected: [...input.rejected, ...input.inactiveRejections],
      selected: input.candidate.id,
      selectedReason: input.reason,
      specificity: input.explainSpecificity,
    },
    selected: input.candidate.id,
    status: "selected",
  };
}

function ambiguousDecision(input: {
  readonly diagnostics: readonly DispatchDiagnostic[];
  readonly explainSpecificity: Record<string, DispatchSpecificity>;
  readonly inactiveRejections: readonly DispatchRejection[];
  readonly nonDominated: readonly DispatchCandidate[];
  readonly rejected: readonly DispatchRejection[];
}): DispatchDecision {
  const candidateIds = input.nonDominated.map((candidate) => candidate.id);

  return {
    diagnostics: [
      ...input.diagnostics,
      {
        candidateIds,
        code: "dispatch.ambiguous",
        message: `Multiple non-dominated dispatch candidates matched: ${candidateIds.join(", ")}.`,
        specificity: specificityById(input.nonDominated),
      },
    ],
    explain: {
      ambiguous: candidateIds,
      rejected: [...input.rejected, ...input.inactiveRejections],
      specificity: input.explainSpecificity,
    },
    status: "ambiguous",
  };
}

function shadowedDiagnostics(input: {
  readonly candidates: readonly DispatchCandidate[];
  readonly dominators: readonly DispatchCandidate[];
}): readonly DispatchDiagnostic[] {
  return input.candidates.flatMap((candidate) => {
    const shadowedBy = candidate.alwaysShadowedBy;
    if (shadowedBy === undefined) {
      return [];
    }

    const shadowingCandidate = input.dominators.find(
      (dominatorCandidate) => dominatorCandidate.id === shadowedBy,
    );

    return shadowingCandidate !== undefined && dominates(shadowingCandidate, candidate)
      ? [
          {
            candidateIds: [candidate.id],
            code: "dispatch.shadowed" as const,
            message: `Candidate "${candidate.id}" is statically shadowed by "${shadowedBy}".`,
            specificity: {
              [candidate.id]: candidate.match,
            },
          },
        ]
      : [];
  });
}

function sourceOrderSelection(candidates: readonly DispatchCandidate[]):
  | {
      readonly candidate: DispatchCandidate;
      readonly diagnostics: readonly DispatchDiagnostic[];
      readonly reason: string;
    }
  | undefined {
  const [first] = candidates;
  const sameSpecificity =
    first !== undefined &&
    candidates.every((candidate) => sameVector({ left: first, right: candidate }));
  const sameDeclaration =
    first !== undefined &&
    candidates.every(
      (candidate) =>
        candidate.declarationId === first.declarationId && candidate.moduleId === first.moduleId,
    );

  return sameSpecificity && sameDeclaration
    ? {
        candidate: sortBySourceOrder(candidates)[0] ?? first,
        diagnostics: [],
        reason: "selected by source order within one declaration list",
      }
    : undefined;
}

function prioritySelection(candidates: readonly DispatchCandidate[]):
  | {
      readonly candidate: DispatchCandidate;
      readonly diagnostics: readonly DispatchDiagnostic[];
      readonly reason: string;
    }
  | undefined {
  const prioritized = candidates.filter((candidate) => candidate.priority !== undefined);
  const highestPriority = Math.max(...prioritized.map((candidate) => candidate.priority ?? 0));
  const selected = candidates.filter((candidate) => candidate.priority === highestPriority);
  const [candidate] = selected;

  return prioritized.length > 0 && selected.length === 1 && candidate !== undefined
    ? {
        candidate,
        diagnostics: [
          {
            candidateIds: [candidate.id],
            code: "dispatch.override_used",
            message: `Candidate "${candidate.id}" selected by explicit priority override.`,
          },
        ],
        reason: "selected by explicit priority override",
      }
    : undefined;
}

function dominates(left: DispatchCandidate, right: DispatchCandidate): boolean {
  const comparisons = [
    compareOrdered({
      left: left.match.operation,
      order: operationOrder,
      right: right.match.operation,
    }),
    compareOrdered({
      left: left.match.subject,
      order: subjectOrder,
      right: right.match.subject,
    }),
    compareOrdered({
      left: left.match.role,
      order: roleOrder,
      right: right.match.role,
    }),
    compareOrdered({
      left: left.match.scope,
      order: scopeOrder,
      right: right.match.scope,
    }),
    compareGuard({
      left: left.match.guard,
      right: right.match.guard,
    }),
  ];

  return (
    comparisons.every((comparison) => comparison === "equal" || comparison === "greater") &&
    comparisons.some((comparison) => comparison === "greater")
  );
}

function compareOrdered<T extends string>(input: {
  readonly left: T;
  readonly order: readonly T[];
  readonly right: T;
}): AxisComparison {
  const leftRank = input.order.indexOf(input.left);
  const rightRank = input.order.indexOf(input.right);

  return leftRank === rightRank ? "equal" : leftRank > rightRank ? "greater" : "less";
}

function compareGuard(input: {
  readonly left: GuardSpecificity;
  readonly right: GuardSpecificity;
}): AxisComparison {
  return sameGuard(input)
    ? "equal"
    : guardImplies({ left: input.left, right: input.right })
      ? "greater"
      : guardImplies({ left: input.right, right: input.left })
        ? "less"
        : "incomparable";
}

function guardImplies(input: {
  readonly left: GuardSpecificity;
  readonly right: GuardSpecificity;
}): boolean {
  return input.right.level === "any"
    ? input.left.level !== "any"
    : input.left.level === "exact-predicate" &&
        input.right.level === "predicate-kind" &&
        input.left.predicate === input.right.predicate
      ? true
      : input.left.level === "exact-predicate" &&
          input.right.level === "value-presence" &&
          input.left.predicate === "value"
        ? true
        : input.left.level === "predicate-kind" &&
          input.right.level === "value-presence" &&
          input.left.predicate === "value";
}

function sameGuard(input: {
  readonly left: GuardSpecificity;
  readonly right: GuardSpecificity;
}): boolean {
  if (input.left.level !== input.right.level) {
    return false;
  }

  switch (input.left.level) {
    case "any":
    case "value-presence":
      return true;
    case "predicate-kind":
      return (
        input.right.level === "predicate-kind" && input.left.predicate === input.right.predicate
      );
    case "exact-predicate":
      return (
        input.right.level === "exact-predicate" &&
        input.left.predicate === input.right.predicate &&
        input.left.value === input.right.value
      );
  }
}

function sameVector(input: {
  readonly left: DispatchCandidate;
  readonly right: DispatchCandidate;
}): boolean {
  return (
    input.left.match.operation === input.right.match.operation &&
    input.left.match.role === input.right.match.role &&
    input.left.match.scope === input.right.match.scope &&
    input.left.match.subject === input.right.match.subject &&
    sameGuard({
      left: input.left.match.guard,
      right: input.right.match.guard,
    })
  );
}

function sortBySourceOrder(candidates: readonly DispatchCandidate[]): readonly DispatchCandidate[] {
  return [...candidates].sort((left, right) => left.sourceOrder - right.sourceOrder);
}

function dominator(input: {
  readonly candidate: DispatchCandidate;
  readonly candidates: readonly DispatchCandidate[];
}): DispatchCandidate | undefined {
  return input.candidates.find(
    (candidate) => candidate.id !== input.candidate.id && dominates(candidate, input.candidate),
  );
}

function specificityById(
  candidates: readonly DispatchCandidate[],
): Record<string, DispatchSpecificity> {
  return Object.fromEntries(candidates.map((candidate) => [candidate.id, candidate.match]));
}
