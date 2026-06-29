import { array, exactOptional as optional, literal, picklist, strictObject, string } from "valibot";

import { dataRecord, nonEmptyString, severity, source } from "@aaw/core/schema/primitives";

import { edgeKinds, groupKinds, kinds, statuses } from "./types.js";

const dataRecords = array(dataRecord);

const diagnostic = strictObject({
  severity,
  code: nonEmptyString,
  message: nonEmptyString,
  source: optional(source),
  meta: optional(dataRecord),
});

const group = strictObject({
  id: nonEmptyString,
  kind: picklist(groupKinds),
  source,
  title: optional(string()),
  parent: optional(nonEmptyString),
  role: optional(string()),
  meta: optional(dataRecord),
  policy: optional(dataRecord),
  guards: optional(dataRecords),
  diagnostics: optional(array(diagnostic)),
});

const canonical = strictObject({
  id: nonEmptyString,
  kind: picklist(kinds),
  status: picklist(statuses),
  source,
  payload: dataRecord,
  group: optional(nonEmptyString),
  summary: optional(string()),
  meta: optional(dataRecord),
  policy: optional(dataRecord),
  guards: optional(dataRecords),
  provenance: optional(dataRecord),
  diagnostics: optional(array(diagnostic)),
});

const edge = strictObject({
  id: nonEmptyString,
  kind: picklist(edgeKinds),
  source,
  from: nonEmptyString,
  to: nonEmptyString,
  meta: optional(dataRecord),
  provenance: optional(dataRecord),
  diagnostics: optional(array(diagnostic)),
});

export const artifact = strictObject({
  schemaVersion: literal("intent/v0"),
  groups: array(group),
  intents: array(canonical),
  edges: array(edge),
  diagnostics: array(diagnostic),
});
