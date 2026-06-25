import type {
  VisitorEffect,
  VisitorFoldResult,
  VisitorOutcome,
  VisitorOutcomeStatus,
} from "@aaw/aaw/semantics/visitor-fold-prototype";

import type { ActionResult, ActionStep, BindingError } from "./world.js";

export type ExecutionOutcomeStatus = "ambiguous" | "blocked" | "failed" | "passed" | "skipped";

export type ExecutionDiagnostic = {
  readonly code: string;
  readonly message: string;
  readonly owner?: string | undefined;
  readonly severity?: string | undefined;
  readonly trace?: readonly string[] | undefined;
};

export type ExecutionEffect = {
  readonly description: string;
  readonly steps: readonly ActionStep[];
};

export type ExecutionOutcome = {
  readonly diagnostics: readonly ExecutionDiagnostic[];
  readonly nodeId: string;
  readonly status: ExecutionOutcomeStatus;
  readonly text?: string | undefined;
  readonly section?: string | undefined;
  readonly blockedBy?: readonly string[] | undefined;
  readonly effect?: ExecutionEffect | undefined;
  readonly trace: readonly string[];
};

export type ExecutionRollup = Record<ExecutionOutcomeStatus, number>;

export type ExecutionProgram = {
  readonly effects: readonly ExecutionEffect[];
  readonly outcomes: readonly ExecutionOutcome[];
  readonly rollup: ExecutionRollup;
};

export function executionProgramFromOutcomes(
  outcomes: readonly ExecutionOutcome[],
): ExecutionProgram {
  return {
    effects: effectsFromOutcomes(outcomes),
    outcomes,
    rollup: summarizeExecutionOutcomes(outcomes),
  };
}

export function outcomeFromActionResult(input: {
  readonly nodeId: string;
  readonly result: ActionResult;
  readonly section?: string | undefined;
  readonly text?: string | undefined;
}): ExecutionOutcome {
  const status = input.result.status ?? "passed";
  const effect = status === "passed" ? effectFromActionResult(input.result) : undefined;

  return {
    diagnostics: [],
    ...(effect === undefined ? {} : { effect }),
    nodeId: input.nodeId,
    status,
    ...(input.section === undefined ? {} : { section: input.section }),
    ...(input.text === undefined ? {} : { text: input.text }),
    trace: traceFromActionResult(input.result),
  };
}

export function failedOutcome(input: {
  readonly error: BindingError;
  readonly nodeId: string;
  readonly section?: string | undefined;
  readonly text?: string | undefined;
}): ExecutionOutcome {
  return {
    diagnostics: [diagnosticFromBindingError(input.error)],
    nodeId: input.nodeId,
    status: "failed",
    ...(input.section === undefined ? {} : { section: input.section }),
    ...(input.text === undefined ? {} : { text: input.text }),
    trace: input.error.trace,
  };
}

export function blockedOutcome(input: {
  readonly blockedBy: readonly string[];
  readonly nodeId: string;
  readonly section?: string | undefined;
  readonly text?: string | undefined;
}): ExecutionOutcome {
  const message = `Blocked by unresolved dependency: ${input.blockedBy.join(", ")}.`;

  return {
    blockedBy: input.blockedBy,
    diagnostics: [
      {
        code: "execution.dependency.blocked",
        message,
        severity: "error",
      },
    ],
    nodeId: input.nodeId,
    status: "blocked",
    ...(input.section === undefined ? {} : { section: input.section }),
    ...(input.text === undefined ? {} : { text: input.text }),
    trace: [`engine: ${message}`],
  };
}

export function effectsFromOutcomes(
  outcomes: readonly ExecutionOutcome[],
): readonly ExecutionEffect[] {
  return outcomes.flatMap((outcome) => (outcome.effect === undefined ? [] : [outcome.effect]));
}

export function summarizeExecutionOutcomes(outcomes: readonly ExecutionOutcome[]): ExecutionRollup {
  return outcomes.reduce<ExecutionRollup>(
    (summary, outcome) => ({
      ...summary,
      [outcome.status]: summary[outcome.status] + 1,
    }),
    {
      ambiguous: 0,
      blocked: 0,
      failed: 0,
      passed: 0,
      skipped: 0,
    },
  );
}

// Slice 2 keeps visitor lowering and sentence execution as separate passes.
// This adapter gives both paths the same outcome/effect-program shape until the AST fold and
// sibling-forward sentence fold are unified.
export function executionProgramFromVisitorFold(result: VisitorFoldResult): ExecutionProgram {
  return executionProgramFromOutcomes(result.outcomes.map(outcomeFromVisitorOutcome));
}

function outcomeFromVisitorOutcome(outcome: VisitorOutcome): ExecutionOutcome {
  const status = visitorStatus(outcome.status);

  return {
    diagnostics: outcome.diagnostics.map((diagnostic) => ({
      code: diagnostic.code,
      message: diagnostic.message,
      owner: diagnostic.owner,
      severity: diagnostic.severity,
    })),
    ...(outcome.effect === undefined || status !== "passed"
      ? {}
      : { effect: effectFromVisitorEffect(outcome.effect) }),
    nodeId: outcome.nodeId,
    status,
    trace: outcome.trace.map((entry) => `${entry.visitorId}: ${entry.matched} (${entry.reason})`),
  };
}

function visitorStatus(status: VisitorOutcomeStatus): ExecutionOutcomeStatus {
  switch (status) {
    case "ambiguous":
    case "blocked":
    case "failed":
    case "passed":
      return status;
    case "skipped-incoherent":
      return "skipped";
  }
}

function effectFromActionResult(result: ActionResult): ExecutionEffect {
  return {
    description: result.description,
    steps: result.steps ?? [
      {
        description: result.description,
        kind: "action",
        order: 1,
        trace: result.trace,
      },
    ],
  };
}

function traceFromActionResult(result: ActionResult): readonly string[] {
  return result.steps === undefined
    ? result.trace
    : result.steps.flatMap((step) => step.trace ?? [`${step.kind}: ${step.description}`]);
}

function effectFromVisitorEffect(effect: VisitorEffect): ExecutionEffect {
  switch (effect.kind) {
    case "Assertion":
      return {
        description: `${effect.interaction} ${effect.resource.abstractHandle}`,
        steps: [
          {
            description: `${effect.interaction} ${effect.resource.abstractHandle}`,
            kind: "action",
            order: 1,
          },
        ],
      };
    case "PlaywrightAction":
      return {
        description: `${effect.interaction} ${effect.resource.abstractHandle}`,
        steps: [
          {
            description: `${effect.interaction} ${effect.resource.abstractHandle}`,
            kind: "action",
            order: 1,
          },
        ],
      };
  }
}

function diagnosticFromBindingError(error: BindingError): ExecutionDiagnostic {
  return {
    code: error.code,
    message: error.message,
    severity: "error",
    trace: error.trace,
  };
}
