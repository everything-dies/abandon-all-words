import type {
  ExecutionDiagnostic,
  ExecutionEffect,
  ExecutionOutcome,
  ExecutionOutcomeStatus,
  ExecutionProgram,
  ExecutionRollup,
} from "../execution/effect-program.js";

export type ReportDiagnosticOwner = "author" | "product" | "dev" | "dialect-data";

export type ReportDiagnostic = ExecutionDiagnostic & {
  owner: ReportDiagnosticOwner;
};

export type ReportEffect = ExecutionEffect;

export type ReportOutcome = {
  diagnostics: readonly ReportDiagnostic[];
  lineageId: string;
  status: ExecutionOutcomeStatus;
  traceDelta: readonly string[];
  blockedBy?: readonly string[] | undefined;
  effect?: ReportEffect | undefined;
  section?: string | undefined;
  text?: string | undefined;
};

export type ReportSpec = {
  diagnostics: Readonly<Record<ReportDiagnosticOwner, readonly ReportDiagnostic[]>>;
  outcomes: readonly ReportOutcome[];
  rollup: ExecutionRollup;
  specId: string;
};

export type Report = {
  diagnostics: Readonly<Record<ReportDiagnosticOwner, readonly ReportDiagnostic[]>>;
  rollup: ExecutionRollup;
  specs: readonly ReportSpec[];
};

export type ReportInput = {
  program: ExecutionProgram;
  specId: string;
};

const diagnosticOwners: readonly ReportDiagnosticOwner[] = [
  "author",
  "product",
  "dev",
  "dialect-data",
];

export function from(input: ReportInput): Report {
  const outcomes = input.program.outcomes.map((outcome) => outcomeFromExecution(outcome));
  const spec = {
    diagnostics: diagnosticsByOwner(outcomes.flatMap((outcome) => outcome.diagnostics)),
    outcomes,
    rollup: input.program.rollup,
    specId: input.specId,
  };

  return {
    diagnostics: spec.diagnostics,
    rollup: input.program.rollup,
    specs: [spec],
  };
}

export function run(input: ReportInput): Report {
  return from(input);
}

function outcomeFromExecution(outcome: ExecutionOutcome): ReportOutcome {
  return {
    ...(outcome.blockedBy === undefined ? {} : { blockedBy: outcome.blockedBy }),
    diagnostics: outcome.diagnostics.map(reportDiagnostic),
    ...(outcome.effect === undefined ? {} : { effect: outcome.effect }),
    lineageId: lineageId(outcome),
    ...(outcome.section === undefined ? {} : { section: outcome.section }),
    status: outcome.status,
    ...(outcome.text === undefined ? {} : { text: outcome.text }),
    traceDelta: outcome.trace,
  };
}

function lineageId(outcome: ExecutionOutcome): string {
  return [outcome.section, outcome.nodeId].filter(isPresent).join("/");
}

function reportDiagnostic(diagnostic: ExecutionDiagnostic): ReportDiagnostic {
  return {
    ...diagnostic,
    owner: reportOwner(diagnostic),
  };
}

function reportOwner(diagnostic: ExecutionDiagnostic): ReportDiagnosticOwner {
  if (isReportDiagnosticOwner(diagnostic.owner)) {
    return diagnostic.owner;
  }

  if (diagnostic.code.startsWith("config.coverage.") || diagnostic.code.includes("unknown")) {
    return "dialect-data";
  }

  if (diagnostic.code.startsWith("execution.") || diagnostic.code.startsWith("world.")) {
    return "dev";
  }

  return "author";
}

function diagnosticsByOwner(
  diagnostics: readonly ReportDiagnostic[],
): Readonly<Record<ReportDiagnosticOwner, readonly ReportDiagnostic[]>> {
  return {
    author: diagnostics.filter((diagnostic) => diagnostic.owner === "author"),
    "dialect-data": diagnostics.filter((diagnostic) => diagnostic.owner === "dialect-data"),
    dev: diagnostics.filter((diagnostic) => diagnostic.owner === "dev"),
    product: diagnostics.filter((diagnostic) => diagnostic.owner === "product"),
  };
}

function isReportDiagnosticOwner(value: string | undefined): value is ReportDiagnosticOwner {
  return diagnosticOwners.some((owner) => owner === value);
}

function isPresent(value: string | undefined): value is string {
  return value !== undefined && value.length > 0;
}
