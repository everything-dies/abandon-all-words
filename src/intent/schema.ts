import {
  array,
  custom,
  exactOptional as optional,
  integer,
  literal,
  minValue,
  nonEmpty,
  number,
  picklist,
  pipe,
  strictObject,
  string,
} from "valibot";

import type { DataRecord } from "../schema/types.js";

import { isRecord } from "./data.js";
import { edgeKinds, groupKinds, kinds, severities, statuses } from "./types.js";

const nonEmptyString = pipe(string(), nonEmpty());
const oneBasedInteger = pipe(number(), integer(), minValue(1));
const zeroBasedInteger = pipe(number(), integer(), minValue(0));
const dataRecord = custom<DataRecord>(isRecord, "Expected plain semantic data.");
const dataRecords = array(dataRecord);

const point = strictObject({
  line: oneBasedInteger,
  column: oneBasedInteger,
  offset: optional(zeroBasedInteger),
});

const anchor = strictObject({
  path: nonEmptyString,
  start: point,
  end: point,
});

const source = strictObject({
  anchor,
  text: string(),
});

const diagnostic = strictObject({
  severity: picklist(severities),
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
