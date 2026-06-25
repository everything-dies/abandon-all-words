import { compact, countBy } from "lodash-es";

import type { DependencyEdge, IntentArtifact, IntentGroup, ValidationIssue } from "./types.js";

type Identified = {
  id: string;
};

export function validate(input: IntentArtifact): ValidationIssue[] {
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

function ids(records: Identified[]): Set<string> {
  return new Set(records.map((record) => record.id));
}

function duplicates(input: { path: string; records: Identified[] }): ValidationIssue[] {
  const counts = countBy(input.records, (record) => record.id);

  return Object.entries(counts)
    .filter((entry) => entry[1] > 1)
    .map((entry) => ({
      path: input.path,
      message: `Duplicate id "${entry[0]}".`,
    }));
}

function groupParentIssues(input: { groups: IntentGroup[]; ids: Set<string> }): ValidationIssue[] {
  return compact(
    input.groups.map((group, index) =>
      group.parent === undefined || input.ids.has(group.parent)
        ? undefined
        : {
            path: location({ collection: "groups", field: "parent", index }),
            message: `Unknown parent group "${group.parent}".`,
          },
    ),
  );
}

function intentGroupIssues(input: {
  artifact: IntentArtifact;
  ids: Set<string>;
}): ValidationIssue[] {
  return compact(
    input.artifact.intents.map((intent, index) =>
      intent.group === undefined || input.ids.has(intent.group)
        ? undefined
        : {
            path: location({ collection: "intents", field: "group", index }),
            message: `Unknown group "${intent.group}".`,
          },
    ),
  );
}

function edgeIntentIssues(input: { edges: DependencyEdge[]; ids: Set<string> }): ValidationIssue[] {
  return input.edges.flatMap((edge, index) =>
    compact([
      input.ids.has(edge.from)
        ? undefined
        : {
            path: location({ collection: "edges", field: "from", index }),
            message: `Unknown source intent "${edge.from}".`,
          },
      input.ids.has(edge.to)
        ? undefined
        : {
            path: location({ collection: "edges", field: "to", index }),
            message: `Unknown target intent "${edge.to}".`,
          },
    ]),
  );
}

function location(input: { collection: string; index: number; field: string }): string {
  return [input.collection, String(input.index), input.field].join(".");
}
