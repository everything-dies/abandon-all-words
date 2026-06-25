import { groupBy, sortBy, uniqBy } from "lodash-es";

import type { SourceReference } from "@aaw/core/source/types";

export const dependencyKinds = ["after", "requires", "waitsFor", "uses", "guards"] as const;

export type DependencyKind = (typeof dependencyKinds)[number];

export type DependencyUnit = {
  id: string;
  text: string;
  source: SourceReference;
  operationIds: string[];
};

export type DependencyLabel = {
  id: string;
  from: string;
  to: string;
  kind: DependencyKind;
  note?: string;
};

export type DependencyGroundTruthArtifact = {
  schemaVersion: "dependency-ground-truth/v0";
  adjudication: {
    by: string;
    notes?: string;
  };
  edgeKinds: DependencyKind[];
  direction: {
    from: string;
    to: string;
  };
  units: DependencyUnit[];
  dependencies: DependencyLabel[];
};

export type DependencyPrediction = {
  from: string;
  to: string;
  kind: DependencyKind;
  reason?: string;
};

export type DependencyEvaluationInput = {
  advisory?: DependencyPrediction[];
  deterministic?: DependencyPrediction[];
  truth: DependencyGroundTruthArtifact;
};

export type DependencyEvaluationArtifact = {
  schemaVersion: "dependency-evaluation/v0";
  inputs: {
    truth: {
      schemaVersion: "dependency-ground-truth/v0";
      adjudication: DependencyGroundTruthArtifact["adjudication"];
    };
  };
  summary: {
    advisory?: DependencyScore;
    deterministic: DependencyScore;
    expected: number;
  };
  outcomes: DependencyOutcome[];
};

export type DependencyScore = {
  correct: number;
  extra: number;
  missing: number;
  predicted: number;
  wrong: number;
};

export type DependencyOutcome = {
  id: string;
  expected?: DependencyLabel;
  prediction?: DependencyPrediction;
  source: "advisory" | "deterministic";
  status: "correct" | "extra" | "missing" | "wrong";
};

type UnitInput = {
  truth: DependencyGroundTruthArtifact;
};

type ScoreInput = {
  expected: DependencyLabel[];
  predictions: DependencyPrediction[];
  source: DependencyOutcome["source"];
};

const workflowOperations = ["appear", "choose", "create", "open", "save", "write"];
const tableValueOperations = ["check"];

export function from(input: DependencyEvaluationInput): DependencyEvaluationArtifact {
  const deterministic = input.deterministic ?? deterministicDependencies({ truth: input.truth });
  const deterministicOutcomes = outcomes({
    expected: input.truth.dependencies,
    predictions: deterministic,
    source: "deterministic",
  });
  const advisoryOutcomes =
    input.advisory === undefined
      ? []
      : outcomes({
          expected: input.truth.dependencies,
          predictions: input.advisory,
          source: "advisory",
        });

  return {
    schemaVersion: "dependency-evaluation/v0",
    inputs: {
      truth: {
        schemaVersion: input.truth.schemaVersion,
        adjudication: input.truth.adjudication,
      },
    },
    summary: {
      expected: input.truth.dependencies.length,
      deterministic: score(deterministicOutcomes),
      ...(input.advisory === undefined ? {} : { advisory: score(advisoryOutcomes) }),
    },
    outcomes: [...deterministicOutcomes, ...advisoryOutcomes],
  };
}

export function deterministicDependencies(input: UnitInput): DependencyPrediction[] {
  const units = sorted(input.truth.units);

  return unique([
    ...workflowSequence(units),
    ...formValueUses(units),
    ...createPreconditions(units),
    ...assertionAfterSave(units),
    ...tableRowDataflow(units),
    ...resultDataflow(units),
  ]);
}

function outcomes(input: ScoreInput): DependencyOutcome[] {
  const expected = input.expected;
  const predictions = unique(input.predictions);
  const exact = new Set(expected.map(edgeKey));
  const pair = new Set(expected.map(pairKey));
  const expectedOutcomes = expected.map((edge) => {
    const exactPrediction = predictions.find((prediction) => edgeKey(prediction) === edgeKey(edge));
    const wrongPrediction = predictions.find(
      (prediction) => pairKey(prediction) === pairKey(edge) && prediction.kind !== edge.kind,
    );

    return exactPrediction === undefined
      ? ({
          id: `${input.source}:${edge.id}`,
          expected: edge,
          ...(wrongPrediction === undefined ? {} : { prediction: wrongPrediction }),
          source: input.source,
          status: wrongPrediction === undefined ? "missing" : "wrong",
        } satisfies DependencyOutcome)
      : ({
          id: `${input.source}:${edge.id}`,
          expected: edge,
          prediction: exactPrediction,
          source: input.source,
          status: "correct",
        } satisfies DependencyOutcome);
  });
  const extraOutcomes = predictions
    .filter((prediction) => !exact.has(edgeKey(prediction)) && !pair.has(pairKey(prediction)))
    .map((prediction, index) => ({
      id: `${input.source}:extra-${String(index + 1)}`,
      prediction,
      source: input.source,
      status: "extra" as const,
    }));

  return [...expectedOutcomes, ...extraOutcomes];
}

function score(outcomes: DependencyOutcome[]): DependencyScore {
  const grouped = groupBy(outcomes, (outcome) => outcome.status);

  return {
    correct: grouped["correct"]?.length ?? 0,
    extra: grouped["extra"]?.length ?? 0,
    missing: grouped["missing"]?.length ?? 0,
    predicted: outcomes.filter((outcome) => outcome.prediction !== undefined).length,
    wrong: grouped["wrong"]?.length ?? 0,
  };
}

function workflowSequence(units: DependencyUnit[]): DependencyPrediction[] {
  const start = units.find((unit) => hasOperation(unit, "open"));

  if (start === undefined) {
    return [];
  }

  const actionable = units.filter(
    (unit) =>
      line(unit) >= line(start) &&
      workflowOperations.some((operation) => hasOperation(unit, operation)) &&
      !hasOperation(unit, "contain") &&
      !sameLineTableCell({ unit, units }),
  );

  return actionable.slice(1).flatMap((unit, index) => {
    const previous = actionable[index];

    return previous === undefined
      ? []
      : [
          edge({
            from: unit,
            kind: /^after\b/iu.test(unit.text) ? "waitsFor" : "after",
            reason: "workflow sequence",
            to: previous,
          }),
        ];
  });
}

function formValueUses(units: DependencyUnit[]): DependencyPrediction[] {
  const create = units.find(
    (unit) =>
      hasOperation(unit, "create") &&
      /^create a new\b/iu.test(unit.text) &&
      units.some((candidate) => line(candidate) > line(unit) && hasOperation(candidate, "save")),
  );

  if (create === undefined) {
    return [];
  }

  const save = units.find((unit) => line(unit) > line(create) && hasOperation(unit, "save"));
  const end = save === undefined ? Number.POSITIVE_INFINITY : line(save);

  return units
    .filter(
      (unit) =>
        line(unit) > line(create) &&
        line(unit) < end &&
        (quoted(unit) ||
          numeric(unit) ||
          tableValueOperations.some((operation) => hasOperation(unit, operation))),
    )
    .map((unit) =>
      edge({
        from: create,
        kind: "uses",
        reason: "form value consumption",
        to: unit,
      }),
    );
}

function createPreconditions(units: DependencyUnit[]): DependencyPrediction[] {
  const create = units.find((unit) => hasOperation(unit, "create") && quoted(unit));
  const missing = units.find((unit) => /\bno\b/iu.test(unit.text) && hasOperation(unit, "exist"));
  const save = units.find((unit) => /^save\b/iu.test(unit.text) && hasOperation(unit, "save"));
  const success = units.find((unit) => hasOperation(unit, "succeed") && hasOperation(unit, "save"));

  return [
    ...(create === undefined || missing === undefined
      ? []
      : [
          edge({
            from: create,
            kind: "requires",
            reason: "create requires non-existing target",
            to: missing,
          }),
        ]),
    ...(save === undefined || success === undefined
      ? []
      : [
          edge({
            from: save,
            kind: "requires",
            reason: "save expected to succeed",
            to: success,
          }),
        ]),
  ];
}

function assertionAfterSave(units: DependencyUnit[]): DependencyPrediction[] {
  const save = units.find((unit) => /^save the component\b/iu.test(unit.text));

  if (save === undefined) {
    return [];
  }

  return units
    .filter(
      (unit) =>
        unit.id !== save.id &&
        (hasOperation(unit, "confirm") ||
          (hasOperation(unit, "contain") && /table|list/iu.test(unit.text))),
    )
    .map((unit) =>
      edge({
        from: unit,
        kind: "after",
        reason: "assertion after save",
        to: save,
      }),
    );
}

function tableRowDataflow(units: DependencyUnit[]): DependencyPrediction[] {
  const byLine = groupBy(units, (unit) => String(line(unit)));

  return Object.values(byLine).flatMap((lineUnits) =>
    lineUnits.flatMap((unit) => {
      const previous = lineUnits.filter((candidate) => before({ candidate, unit }));
      const empty = previous.find((candidate) => hasOperation(candidate, "be-empty"));
      const provider = previous.find((candidate) => hasOperation(candidate, "provide"));

      return [
        ...(hasOperation(unit, "use") && empty !== undefined
          ? [
              edge({
                from: unit,
                kind: "requires",
                reason: "row use requires empty slot",
                to: empty,
              }),
            ]
          : []),
        ...(hasOperation(unit, "use") && provider !== undefined
          ? [
              edge({
                from: unit,
                kind: "uses",
                reason: "row use consumes provider",
                to: provider,
              }),
            ]
          : []),
      ];
    }),
  );
}

function resultDataflow(units: DependencyUnit[]): DependencyPrediction[] {
  return units.flatMap((unit) => {
    const key = componentKey(unit);
    const previous = units.filter(
      (candidate) =>
        key !== undefined && line(candidate) < line(unit) && componentKey(candidate) === key,
    );
    const empty = previous.find((candidate) => hasOperation(candidate, "be-empty"));
    const provider = previous.find((candidate) => hasOperation(candidate, "provide"));
    const zero = previous.find(
      (candidate) => hasOperation(candidate, "use") && /zero component/iu.test(candidate.text),
    );

    return [
      ...(hasOperation(unit, "fill") && empty !== undefined
        ? [
            edge({
              from: unit,
              kind: "requires",
              reason: "result fill requires empty slot",
              to: empty,
            }),
          ]
        : []),
      ...(hasOperation(unit, "fill") && provider !== undefined
        ? [
            edge({
              from: unit,
              kind: "uses",
              reason: "result fill consumes provider",
              to: provider,
            }),
          ]
        : []),
      ...((hasOperation(unit, "remain") || hasOperation(unit, "preserve")) && zero !== undefined
        ? [
            edge({
              from: unit,
              kind: "requires",
              reason: "zero result depends on zero component row",
              to: zero,
            }),
          ]
        : []),
      ...(/not filled/iu.test(unit.text) && zero !== undefined
        ? [
            edge({
              from: unit,
              kind: "requires",
              reason: "not-filled result depends on zero component row",
              to: zero,
            }),
          ]
        : []),
    ];
  });
}

function edge(input: {
  from: DependencyUnit;
  kind: DependencyKind;
  reason: string;
  to: DependencyUnit;
}): DependencyPrediction {
  return {
    from: input.from.id,
    to: input.to.id,
    kind: input.kind,
    reason: input.reason,
  };
}

function componentKey(unit: DependencyUnit): string | undefined {
  const text = unit.text.toLocaleLowerCase();

  if (text.includes("delivery fee")) {
    return "delivery-fee";
  }

  if (text.includes("fleet delay")) {
    return "fleet-delay-fee";
  }

  if (text.includes("priority fee")) {
    return "priority-fee";
  }

  return undefined;
}

function sameLineTableCell(input: { unit: DependencyUnit; units: DependencyUnit[] }): boolean {
  return input.units.filter((unit) => line(unit) === line(input.unit)).length > 2;
}

function quoted(unit: DependencyUnit): boolean {
  return /^".*"$/u.test(unit.text) || /"[^"]+"/u.test(unit.text);
}

function numeric(unit: DependencyUnit): boolean {
  return /\d/u.test(unit.text);
}

function hasOperation(unit: DependencyUnit, operation: string): boolean {
  return unit.operationIds.includes(operation);
}

function before(input: { candidate: DependencyUnit; unit: DependencyUnit }): boolean {
  return (
    line(input.candidate) < line(input.unit) ||
    (line(input.candidate) === line(input.unit) &&
      input.candidate.source.anchor.start.column < input.unit.source.anchor.start.column)
  );
}

function line(unit: DependencyUnit): number {
  return unit.source.anchor.start.line;
}

function sorted(units: DependencyUnit[]): DependencyUnit[] {
  return sortBy(units, [
    (unit) => unit.source.anchor.start.line,
    (unit) => unit.source.anchor.start.column,
    (unit) => unit.id,
  ]);
}

function unique(predictions: DependencyPrediction[]): DependencyPrediction[] {
  return uniqBy(
    sortBy(predictions, [
      (prediction) => prediction.from,
      (prediction) => prediction.to,
      (prediction) => prediction.kind,
    ]),
    edgeKey,
  );
}

function edgeKey(edge: { from: string; kind: string; to: string }): string {
  return [edge.from, edge.kind, edge.to].join(":");
}

function pairKey(edge: { from: string; to: string }): string {
  return [edge.from, edge.to].join(":");
}
