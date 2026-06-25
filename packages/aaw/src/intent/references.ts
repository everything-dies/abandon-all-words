import { countBy } from "ramda";

import type { DependencyEdge, IntentArtifact, IntentGroup, ValidationIssue } from "./types.js";

type Identified = {
  readonly id: string;
};

export function validate(input: IntentArtifact): readonly ValidationIssue[] {
  const groupIds = ids(input.groups);
  const intentIds = ids(input.intents);

  return [
    ...duplicates({ path: "groups", records: input.groups }),
    ...duplicates({ path: "intents", records: input.intents }),
    ...duplicates({ path: "edges", records: input.edges }),
    ...groupParentIssues({ groups: input.groups, ids: groupIds }),
    ...intentGroupIssues({ artifact: input, ids: groupIds }),
    ...edgeIntentIssues({ edges: input.edges, ids: intentIds }),
  ];
}

function ids(records: readonly Identified[]): ReadonlySet<string> {
  return new Set(records.map((record) => record.id));
}

function duplicates(input: {
  readonly path: string;
  readonly records: readonly Identified[];
}): readonly ValidationIssue[] {
  const counts = countBy((record) => record.id, input.records);

  return Object.entries(counts)
    .filter((entry) => entry[1] > 1)
    .map((entry) => ({
      path: input.path,
      message: `Duplicate id "${entry[0]}".`,
    }));
}

function groupParentIssues(input: {
  readonly groups: readonly IntentGroup[];
  readonly ids: ReadonlySet<string>;
}): readonly ValidationIssue[] {
  return input.groups.flatMap((group, index) =>
    group.parent === undefined || input.ids.has(group.parent)
      ? []
      : [
          {
            path: location({ collection: "groups", field: "parent", index }),
            message: `Unknown parent group "${group.parent}".`,
          },
        ],
  );
}

function intentGroupIssues(input: {
  readonly artifact: IntentArtifact;
  readonly ids: ReadonlySet<string>;
}): readonly ValidationIssue[] {
  return input.artifact.intents.flatMap((intent, index) =>
    intent.group === undefined || input.ids.has(intent.group)
      ? []
      : [
          {
            path: location({ collection: "intents", field: "group", index }),
            message: `Unknown group "${intent.group}".`,
          },
        ],
  );
}

function edgeIntentIssues(input: {
  readonly edges: readonly DependencyEdge[];
  readonly ids: ReadonlySet<string>;
}): readonly ValidationIssue[] {
  return input.edges.flatMap((edge, index) => [
    ...(input.ids.has(edge.from)
      ? []
      : [
          {
            path: location({ collection: "edges", field: "from", index }),
            message: `Unknown source intent "${edge.from}".`,
          },
        ]),
    ...(input.ids.has(edge.to)
      ? []
      : [
          {
            path: location({ collection: "edges", field: "to", index }),
            message: `Unknown target intent "${edge.to}".`,
          },
        ]),
  ]);
}

function location(input: {
  readonly collection: string;
  readonly index: number;
  readonly field: string;
}): string {
  return [input.collection, String(input.index), input.field].join(".");
}
