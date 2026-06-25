import {
  evaluation,
  type DependencyGroundTruthArtifact,
  type DependencyPrediction,
} from "@aaw/aaw";

import assert from "node:assert/strict";
import test from "node:test";

void test("scores dependency predictions against exact directed edges", () => {
  const truth = groundTruth({
    dependencies: [
      dependency({ from: "unit-2", id: "dep-1", kind: "after", to: "unit-1" }),
      dependency({ from: "unit-3", id: "dep-2", kind: "uses", to: "unit-2" }),
    ],
  });
  const artifact = evaluation.dependencies({
    advisory: [
      prediction({ from: "unit-2", kind: "after", to: "unit-1" }),
      prediction({ from: "unit-3", kind: "requires", to: "unit-2" }),
      prediction({ from: "unit-1", kind: "after", to: "unit-3" }),
    ],
    deterministic: [
      prediction({ from: "unit-2", kind: "after", to: "unit-1" }),
      prediction({ from: "unit-3", kind: "uses", to: "unit-2" }),
    ],
    truth,
  });

  assert.deepEqual(artifact.summary.deterministic, {
    correct: 2,
    extra: 0,
    missing: 0,
    predicted: 2,
    wrong: 0,
  });
  assert.deepEqual(artifact.summary.advisory, {
    correct: 1,
    extra: 1,
    missing: 0,
    predicted: 3,
    wrong: 1,
  });
});

void test("derives deterministic workflow and form-value dependency candidates", () => {
  const truth = groundTruth({
    dependencies: [
      dependency({ from: "unit-2", id: "dep-1", kind: "after", to: "unit-1" }),
      dependency({ from: "unit-3", id: "dep-2", kind: "uses", to: "unit-4" }),
    ],
    units: [
      unit({ id: "unit-1", line: 1, operations: ["open"], text: "Open Price Schemes." }),
      unit({ id: "unit-2", line: 2, operations: ["choose"], text: "Choose Components." }),
      unit({ id: "unit-3", line: 3, operations: ["create"], text: "Create a new component." }),
      unit({ id: "unit-4", line: 4, operations: [], text: '"Sample Flat DF"' }),
      unit({ id: "unit-5", line: 5, operations: ["save"], text: "Save the component." }),
    ],
  });
  const artifact = evaluation.dependencies({ truth });

  assert.deepEqual(artifact.summary.deterministic, {
    correct: 2,
    extra: 2,
    missing: 0,
    predicted: 4,
    wrong: 0,
  });
});

function groundTruth(input: {
  readonly dependencies: DependencyGroundTruthArtifact["dependencies"];
  readonly units?: DependencyGroundTruthArtifact["units"];
}): DependencyGroundTruthArtifact {
  return {
    schemaVersion: "dependency-ground-truth/v0",
    adjudication: {
      by: "test",
    },
    edgeKinds: ["after", "requires", "waitsFor", "uses", "guards"],
    direction: {
      from: "dependent",
      to: "prerequisite",
    },
    units: input.units ?? [
      unit({ id: "unit-1", line: 1, operations: ["open"], text: "Open." }),
      unit({ id: "unit-2", line: 2, operations: ["choose"], text: "Choose." }),
      unit({ id: "unit-3", line: 3, operations: ["use"], text: "Use value." }),
    ],
    dependencies: input.dependencies,
  };
}

function dependency(input: {
  readonly from: string;
  readonly id: string;
  readonly kind: DependencyGroundTruthArtifact["edgeKinds"][number];
  readonly to: string;
}): DependencyGroundTruthArtifact["dependencies"][number] {
  return {
    id: input.id,
    from: input.from,
    to: input.to,
    kind: input.kind,
  };
}

function prediction(input: {
  readonly from: string;
  readonly kind: DependencyGroundTruthArtifact["edgeKinds"][number];
  readonly to: string;
}): DependencyPrediction {
  return {
    from: input.from,
    to: input.to,
    kind: input.kind,
  };
}

function unit(input: {
  readonly id: string;
  readonly line: number;
  readonly operations: readonly string[];
  readonly text: string;
}): DependencyGroundTruthArtifact["units"][number] {
  return {
    id: input.id,
    text: input.text,
    operationIds: input.operations,
    source: {
      text: input.text,
      anchor: {
        path: "specs/eval.md",
        start: {
          line: input.line,
          column: 1,
        },
        end: {
          line: input.line,
          column: input.text.length + 1,
        },
      },
    },
  };
}
