import { groupBy, sortBy, sumBy, uniq } from "lodash-es";

import type { AdvisoryDiagnostic, AdvisorySuggestion } from "../advisory/types.js";
import type { ClassifiedSpan } from "../classification/types.js";
import { vocabulary as operationVocabulary } from "../operations/vocabulary.js";
import type { SourceReference } from "@aaw/core/source/types";

import type {
  EvaluationAgreement,
  EvaluationArtifact,
  EvaluationDiagnostic,
  EvaluationInput,
  EvaluationOutcome,
  EvaluationPrediction,
  EvaluationScore,
  EvaluationStatus,
  GroundTruthLabel,
} from "./types.js";

type PredictionKind = GroundTruthLabel["kind"];

type PredictionSource = {
  kind: PredictionKind;
  source: SourceReference;
  values: string[];
  unresolved: number;
};

type UnlabeledSource = {
  kind: PredictionKind;
  source: SourceReference;
};

const agreements: EvaluationAgreement[] = [
  "agreement",
  "deterministic-only",
  "advisory-only",
  "conflict",
];

const statuses: EvaluationStatus[] = ["correct", "partial", "missing", "wrong", "extra"];
const operationPartialGroups: ReadonlyMap<string, string> = new Map(
  operationVocabulary.map((operation) => [operation.id, operation.partialGroup]),
);

export function from(input: EvaluationInput): EvaluationArtifact {
  const advisory = advisorySources(input.advisory?.suggestions ?? []);
  const deterministic = deterministicSources(input.classification.spans);
  const outcomes = [
    ...input.truth.labels.map((label) =>
      outcome({
        advisory,
        deterministic,
        label,
      }),
    ),
    ...unlabeledOutcomes({
      advisory,
      deterministic,
      labels: input.truth.labels,
    }),
  ];

  return {
    schemaVersion: "evaluation/v0",
    source: input.classification.source,
    inputs: {
      classification: {
        schemaVersion: input.classification.schemaVersion,
        hash: input.classification.hash,
      },
      truth: {
        schemaVersion: input.truth.schemaVersion,
        adjudication: input.truth.adjudication,
      },
      ...(input.advisory === undefined
        ? {}
        : {
            advisory: {
              schemaVersion: input.advisory.schemaVersion,
              provider: input.advisory.provider,
            },
          }),
    },
    summary: {
      labels: input.truth.labels.length,
      outcomes: outcomes.length,
      agreement: agreementSummary(outcomes),
      deterministic: score(outcomes.map((item) => item.deterministic)),
      ...(input.advisory === undefined
        ? {}
        : { advisory: score(outcomes.flatMap((item) => item.advisory ?? [])) }),
    },
    outcomes,
    diagnostics: diagnostics(input.advisory?.diagnostics ?? []),
  };
}

function outcome(input: {
  advisory: PredictionSource[];
  deterministic: PredictionSource[];
  label: GroundTruthLabel;
}): EvaluationOutcome {
  const expected = expectedValues(input.label);
  const deterministic = sourcePrediction({
    expected,
    kind: input.label.kind,
    source: input.label.source,
    sources: input.deterministic,
  });
  const advisory = sourcePrediction({
    expected,
    kind: input.label.kind,
    source: input.label.source,
    sources: input.advisory,
  });

  return {
    id: `${input.label.id}:evaluation`,
    kind: "labeled",
    labelId: input.label.id,
    labelKind: input.label.kind,
    source: input.label.source,
    expectedOperationIds: input.label.kind === "operation" ? expected : [],
    expectedTermIds: input.label.kind === "term" ? expected : [],
    deterministic,
    advisory,
    agreement: agreement({ advisory, deterministic }),
  };
}

function unlabeledOutcomes(input: {
  advisory: PredictionSource[];
  deterministic: PredictionSource[];
  labels: GroundTruthLabel[];
}): EvaluationOutcome[] {
  const activeKinds = activeLabelKinds({
    labels: input.labels,
    sources: [...input.deterministic, ...input.advisory],
  });
  const sources: UnlabeledSource[] = sortBy(
    Object.values(
      groupBy(
        [...input.deterministic, ...input.advisory].filter(
          (source) =>
            activeKinds.includes(source.kind) &&
            !labeledSource({
              labels: input.labels,
              source,
            }),
        ),
        predictionKey,
      ),
    ).map((group) => {
      const first = group[0];

      if (first === undefined) {
        throw new Error("Expected at least one prediction source.");
      }

      return {
        kind: first.kind,
        source: first.source,
      };
    }),
    [(source) => source.kind, (source) => sourceKey(source.source)],
  );

  return sources.map((item, index) =>
    unlabeledOutcome({
      advisory: input.advisory,
      deterministic: input.deterministic,
      index,
      kind: item.kind,
      source: item.source,
    }),
  );
}

function unlabeledOutcome(input: {
  advisory: PredictionSource[];
  deterministic: PredictionSource[];
  index: number;
  source: SourceReference;
  kind: PredictionKind;
}): EvaluationOutcome {
  const expected: string[] = [];
  const deterministic = sourcePrediction({
    expected,
    kind: input.kind,
    source: input.source,
    sources: input.deterministic,
    unlabeled: true,
  });
  const advisory = sourcePrediction({
    expected,
    kind: input.kind,
    source: input.source,
    sources: input.advisory,
    unlabeled: true,
  });

  return {
    id: `unlabeled-${String(input.index + 1)}:evaluation`,
    kind: "unlabeled",
    labelKind: input.kind,
    source: input.source,
    expectedOperationIds: [],
    expectedTermIds: [],
    deterministic,
    advisory,
    agreement: agreement({ advisory, deterministic }),
  };
}

function deterministicSources(spans: ClassifiedSpan[]): PredictionSource[] {
  return Object.values(
    groupBy(
      spans.map((span) =>
        span.kind === "term"
          ? {
              kind: "term" as const,
              source: span.source,
              values: span.candidates.map((candidate) => candidate.termId),
              unresolved: 0,
            }
          : {
              kind: "operation" as const,
              source: span.source,
              values: span.candidates.map((candidate) => candidate.operationId),
              unresolved: 0,
            },
      ),
      predictionKey,
    ),
  ).map(combineSources);
}

function advisorySources(suggestions: AdvisorySuggestion[]): PredictionSource[] {
  return Object.values(groupBy(suggestions.flatMap(advisorySource), predictionKey)).map(
    combineSources,
  );
}

function advisorySource(suggestion: AdvisorySuggestion): PredictionSource[] {
  return suggestion.kind === "term" || suggestion.kind === "operation"
    ? [
        {
          kind: suggestion.kind,
          source: suggestion.source,
          values: suggestionValues(suggestion),
          unresolved: unresolved(suggestion),
        },
      ]
    : [];
}

function combineSources(sources: PredictionSource[]): PredictionSource {
  const first = sources[0];

  if (first === undefined) {
    throw new Error("Expected at least one prediction source.");
  }

  return {
    kind: first.kind,
    source: first.source,
    values: ids(sources.flatMap((source) => source.values)),
    unresolved: sumBy(sources, (source) => source.unresolved),
  };
}

function sourcePrediction(input: {
  expected: string[];
  kind: PredictionKind;
  source: SourceReference;
  sources: PredictionSource[];
  unlabeled?: boolean;
}): EvaluationPrediction {
  const sources = input.sources.filter(
    (source) =>
      source.kind === input.kind &&
      sourceMatchesLabel({
        kind: input.kind,
        label: input.source,
        prediction: source.source,
      }),
  );

  return prediction({
    expected: input.expected,
    kind: input.kind,
    unlabeled: input.unlabeled ?? false,
    values: sources.flatMap((source) => source.values),
    unresolved: sumBy(sources, (source) => source.unresolved),
  });
}

function suggestionValues(suggestion: AdvisorySuggestion): string[] {
  if (suggestion.kind === "operation") {
    return suggestion.operationId === undefined ? [] : [suggestion.operationId];
  }

  return suggestion.termId === undefined ? [] : [suggestion.termId];
}

function unresolved(suggestion: AdvisorySuggestion): number {
  if (suggestion.kind === "operation") {
    return suggestion.operationId === undefined ? 1 : 0;
  }

  return suggestion.termId === undefined ? 1 : 0;
}

function prediction(input: {
  expected: string[];
  kind: PredictionKind;
  unlabeled: boolean;
  values: string[];
  unresolved: number;
}): EvaluationPrediction {
  const values = ids(input.values);
  const expected = ids(input.expected);
  const correct = intersection({ left: values, right: expected });
  const missing = difference({ left: expected, right: values });
  const extra = difference({ left: values, right: expected });
  const partial = partialValues({
    expected,
    kind: input.kind,
    values,
  });

  return {
    operationIds: input.kind === "operation" ? values : [],
    termIds: input.kind === "term" ? values : [],
    correctOperationIds: input.kind === "operation" ? correct : [],
    correctTermIds: input.kind === "term" ? correct : [],
    missingOperationIds: input.kind === "operation" ? missing : [],
    missingTermIds: input.kind === "term" ? missing : [],
    extraOperationIds: input.kind === "operation" ? extra : [],
    extraTermIds: input.kind === "term" ? extra : [],
    partialOperationIds: input.kind === "operation" ? partial : [],
    status: status({
      correct,
      expected,
      extra,
      missing,
      partial,
      unlabeled: input.unlabeled,
      values,
      unresolved: input.unresolved,
    }),
    unresolved: input.unresolved,
  };
}

function status(input: {
  correct: string[];
  expected: string[];
  extra: string[];
  missing: string[];
  partial: string[];
  unlabeled: boolean;
  values: string[];
  unresolved: number;
}): EvaluationStatus {
  const hasPrediction = input.values.length > 0 || input.unresolved > 0;

  if (input.unlabeled && input.expected.length === 0 && !hasPrediction) {
    return "missing";
  }

  if (input.expected.length === 0 && hasPrediction) {
    return "extra";
  }

  if (!hasPrediction && input.expected.length > 0) {
    return "missing";
  }

  if (input.missing.length === 0 && input.extra.length === 0 && input.unresolved === 0) {
    return "correct";
  }

  return input.correct.length > 0 || input.partial.length > 0 ? "partial" : "wrong";
}

function agreement(input: {
  advisory: EvaluationPrediction;
  deterministic: EvaluationPrediction;
}): EvaluationAgreement {
  const advisoryPresent = present(input.advisory);
  const deterministicPresent = present(input.deterministic);

  if (!advisoryPresent && !deterministicPresent) {
    return "agreement";
  }

  if (
    advisoryPresent &&
    deterministicPresent &&
    input.advisory.unresolved === 0 &&
    input.deterministic.unresolved === 0 &&
    sameSet(predictedValues(input.advisory), predictedValues(input.deterministic))
  ) {
    return "agreement";
  }

  if (deterministicPresent && !advisoryPresent) {
    return "deterministic-only";
  }

  if (advisoryPresent && !deterministicPresent) {
    return "advisory-only";
  }

  return "conflict";
}

function present(prediction: EvaluationPrediction): boolean {
  return predictedValues(prediction).length > 0 || prediction.unresolved > 0;
}

function predictedValues(prediction: EvaluationPrediction): string[] {
  return [...prediction.operationIds, ...prediction.termIds];
}

function agreementSummary(outcomes: EvaluationOutcome[]): Record<EvaluationAgreement, number> {
  const grouped = groupBy(outcomes, (outcome) => outcome.agreement);

  return Object.fromEntries(
    agreements.map((bucket) => [bucket, grouped[bucket]?.length ?? 0]),
  ) as Record<EvaluationAgreement, number>;
}

function score(predictions: EvaluationPrediction[]): EvaluationScore {
  const grouped = groupBy(predictions, (prediction) => prediction.status);

  return Object.fromEntries(
    statuses.map((status) => [status, grouped[status]?.length ?? 0]),
  ) as EvaluationScore;
}

function diagnostics(items: AdvisoryDiagnostic[]): EvaluationDiagnostic[] {
  return items.map((item, index) => ({
    id: `advisory-diagnostic-${String(index + 1)}`,
    code: `evaluation.advisory.${item.code}`,
    message: item.message,
  }));
}

function sameSource(left: SourceReference, right: SourceReference): boolean {
  return left.text === right.text && anchorKey(left) === anchorKey(right);
}

function sourceMatchesLabel(input: {
  kind: PredictionKind;
  label: SourceReference;
  prediction: SourceReference;
}): boolean {
  return input.kind === "operation"
    ? containsSource({
        container: input.label,
        source: input.prediction,
      })
    : sameSource(input.prediction, input.label);
}

function labeledSource(input: { labels: GroundTruthLabel[]; source: PredictionSource }): boolean {
  return input.labels.some(
    (label) =>
      label.kind === input.source.kind &&
      sourceMatchesLabel({
        kind: label.kind,
        label: label.source,
        prediction: input.source.source,
      }),
  );
}

function containsSource(input: { container: SourceReference; source: SourceReference }): boolean {
  return (
    input.container.anchor.path === input.source.anchor.path &&
    comparePoint(input.source.anchor.start, input.container.anchor.start) >= 0 &&
    comparePoint(input.source.anchor.end, input.container.anchor.end) <= 0
  );
}

function comparePoint(
  left: SourceReference["anchor"]["start"],
  right: SourceReference["anchor"]["start"],
): number {
  return left.line === right.line ? left.column - right.column : left.line - right.line;
}

function sourceKey(value: SourceReference): string {
  return `${anchorKey(value)}:${value.text}`;
}

function predictionKey(value: { kind: PredictionKind; source: SourceReference }): string {
  return `${value.kind}:${sourceKey(value.source)}`;
}

function expectedValues(label: GroundTruthLabel): string[] {
  return label.kind === "term" ? ids(label.termIds) : ids(label.operationIds);
}

function partialValues(input: {
  expected: string[];
  kind: PredictionKind;
  values: string[];
}): string[] {
  if (input.kind !== "operation") {
    return [];
  }

  const exact = intersection({ left: input.values, right: input.expected });
  const expectedGroups = ids(
    input.expected.flatMap((value) => {
      const group = operationPartialGroups.get(value);

      return group === undefined ? [] : [group];
    }),
  );

  return ids(
    difference({ left: input.values, right: exact }).filter((value) => {
      const group = operationPartialGroups.get(value);

      return group === undefined ? false : expectedGroups.includes(group);
    }),
  );
}

function activeLabelKinds(input: {
  labels: GroundTruthLabel[];
  sources: PredictionSource[];
}): PredictionKind[] {
  const kinds = ids(input.labels.map((label) => label.kind)) as PredictionKind[];

  return kinds.length > 0
    ? kinds
    : (ids(input.sources.map((source) => source.kind)) as PredictionKind[]);
}

function anchorKey(value: SourceReference): string {
  return [
    value.anchor.path,
    String(value.anchor.start.line),
    String(value.anchor.start.column),
    String(value.anchor.end.line),
    String(value.anchor.end.column),
  ].join(":");
}

function sameSet(left: string[], right: string[]): boolean {
  return left.length === right.length && difference({ left, right }).length === 0;
}

function intersection(input: { left: string[]; right: string[] }): string[] {
  return input.left.filter((item) => input.right.includes(item));
}

function difference(input: { left: string[]; right: string[] }): string[] {
  return input.left.filter((item) => !input.right.includes(item));
}

function ids(values: string[]): string[] {
  return sortBy(uniq(values));
}
