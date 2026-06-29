#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const samples = [
  {
    input: ".lab/dps/evaluation/ground-truth/create-flat.operations.json",
    output: ".lab/dps/evaluation/skeletons/create-flat.dependencies.skeleton.json",
  },
  {
    input: ".lab/dps/evaluation/ground-truth/partial-experiment-fallback.operations.json",
    output: ".lab/dps/evaluation/skeletons/partial-experiment-fallback.dependencies.skeleton.json",
  },
];

await Promise.all(samples.map(create));

async function create(sample) {
  const truth = JSON.parse(await readFile(sample.input, "utf8"));
  const skeleton = {
    schemaVersion: "dependency-ground-truth/v0",
    adjudication: {
      by: "claude-blind-labeler",
      notes: [
        "Dependency-labeling skeleton generated from frozen operation-label units.",
        "Fill dependencies before inspecting deterministic or advisory dependency output.",
        "Direction convention: from is the dependent/consumer/guarded unit; to is the prerequisite/provider/guard/context unit.",
      ].join(" "),
    },
    edgeKinds: ["after", "requires", "waitsFor", "uses", "guards"],
    direction: {
      from: "dependent, consumer, guarded unit, or later unit",
      to: "prerequisite, provider, guard, context, or earlier unit",
    },
    units: truth.labels.map(unit),
    dependencies: [],
  };

  await mkdir(path.dirname(sample.output), { recursive: true });
  await writeFile(sample.output, `${JSON.stringify(skeleton, null, 2)}\n`);
}

function unit(label) {
  return {
    id: label.id,
    text: label.source.text,
    source: label.source,
    operationIds: label.operationIds,
  };
}
