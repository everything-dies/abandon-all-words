import { ascend, groupBy, sortWith, uniqBy } from "ramda";

import type { SourceReference } from "@aaw/core/source/types";

export const dependencyKinds = ["after", "requires", "waitsFor", "uses", "guards"] as const;

export type DependencyKind = (typeof dependencyKinds)[number];

export type DependencyUnit = {
  readonly id: string;
  readonly text: string;
  readonly source: SourceReference;
  readonly operationIds: readonly string[];
};

export type DependencyLabel = {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly kind: DependencyKind;
  readonly note?: string;
};

export type DependencyGroundTruthArtifact = {
  readonly schemaVersion: "dependency-ground-truth/v0";
  readonly adjudication: {
    readonly by: string;
    readonly notes?: string;
  };
  readonly edgeKinds: readonly DependencyKind[];
  readonly direction: {
    readonly from: string;
    readonly to: string;
  };
  readonly units: readonly DependencyUnit[];
  readonly dependencies: readonly DependencyLabel[];
};

export type DependencyPrediction = {
  readonly from: string;
  readonly to: string;
  readonly kind: DependencyKind;
  readonly reason?: string;
};

export type DependencyEvaluationInput = {
  readonly advisory?: readonly DependencyPrediction[];
  readonly deterministic?: readonly DependencyPrediction[];
  readonly truth: DependencyGroundTruthArtifact;
};

export type DependencyEvaluationArtifact = {
  readonly schemaVersion: "dependency-evaluation/v0";
  readonly inputs: {
    readonly truth: {
      readonly schemaVersion: "dependency-ground-truth/v0";
      readonly adjudication: DependencyGroundTruthArtifact["adjudication"];
    };
  };
  readonly summary: {
    readonly advisory?: DependencyScore;
    readonly deterministic: DependencyScore;
    readonly expected: number;
  };
  readonly outcomes: readonly DependencyOutcome[];
};

export type DependencyScore = {
  readonly correct: number;
  readonly extra: number;
  readonly missing: number;
  readonly predicted: number;
  readonly wrong: number;
};

export type DependencyOutcome = {
  readonly id: string;
  readonly expected?: DependencyLabel;
  readonly prediction?: DependencyPrediction;
  readonly source: "advisory" | "deterministic";
  readonly status: "correct" | "extra" | "missing" | "wrong";
};

type UnitInput = {
  readonly truth: DependencyGroundTruthArtifact;
};

type ScoreInput = {
  readonly expected: readonly DependencyLabel[];
  readonly predictions: readonly DependencyPrediction[];
  readonly source: DependencyOutcome["source"];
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

export function deterministicDependencies(input: UnitInput): readonly DependencyPrediction[] {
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

function outcomes(input: ScoreInput): readonly DependencyOutcome[] {
  const { expected } = input;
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

function score(outcomes: readonly DependencyOutcome[]): DependencyScore {
  const grouped = groupBy((outcome) => outcome.status, outcomes);

  return {
    correct: grouped.correct?.length ?? 0,
    extra: grouped.extra?.length ?? 0,
    missing: grouped.missing?.length ?? 0,
    predicted: outcomes.filter((outcome) => outcome.prediction !== undefined).length,
    wrong: grouped.wrong?.length ?? 0,
  };
}

function workflowSequence(units: readonly DependencyUnit[]): readonly DependencyPrediction[] {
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

function formValueUses(units: readonly DependencyUnit[]): readonly DependencyPrediction[] {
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

function createPreconditions(units: readonly DependencyUnit[]): readonly DependencyPrediction[] {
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

function assertionAfterSave(units: readonly DependencyUnit[]): readonly DependencyPrediction[] {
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

function tableRowDataflow(units: readonly DependencyUnit[]): readonly DependencyPrediction[] {
  const byLine = groupBy((unit) => String(line(unit)), units);

  return Object.values(byLine)
    .filter(defined)
    .flatMap((lineUnits) =>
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

function resultDataflow(units: readonly DependencyUnit[]): readonly DependencyPrediction[] {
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
  readonly from: DependencyUnit;
  readonly kind: DependencyKind;
  readonly reason: string;
  readonly to: DependencyUnit;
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

function sameLineTableCell(input: {
  readonly unit: DependencyUnit;
  readonly units: readonly DependencyUnit[];
}): boolean {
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

function before(input: {
  readonly candidate: DependencyUnit;
  readonly unit: DependencyUnit;
}): boolean {
  return (
    line(input.candidate) < line(input.unit) ||
    (line(input.candidate) === line(input.unit) &&
      input.candidate.source.anchor.start.column < input.unit.source.anchor.start.column)
  );
}

function line(unit: DependencyUnit): number {
  return unit.source.anchor.start.line;
}

function sorted(units: readonly DependencyUnit[]): readonly DependencyUnit[] {
  return sortWith(
    [
      ascend((unit) => unit.source.anchor.start.line),
      ascend((unit) => unit.source.anchor.start.column),
      ascend((unit) => unit.id),
    ],
    units,
  );
}

function unique(predictions: readonly DependencyPrediction[]): readonly DependencyPrediction[] {
  return uniqBy(
    edgeKey,
    sortWith(
      [
        ascend((prediction) => prediction.from),
        ascend((prediction) => prediction.to),
        ascend((prediction) => prediction.kind),
      ],
      predictions,
    ),
  );
}

function edgeKey(edge: {
  readonly from: string;
  readonly kind: string;
  readonly to: string;
}): string {
  return [edge.from, edge.kind, edge.to].join(":");
}

function pairKey(edge: { readonly from: string; readonly to: string }): string {
  return [edge.from, edge.to].join(":");
}

function defined<TValue>(value: TValue | undefined): value is TValue {
  return value !== undefined;
}
