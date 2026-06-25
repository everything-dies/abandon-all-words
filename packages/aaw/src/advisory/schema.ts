import {
  array,
  literal,
  maxValue,
  minValue,
  number,
  optional,
  picklist,
  pipe,
  strictObject,
  string,
} from "valibot";

import { nonEmptyString, severity, source } from "@aaw/core/schema/primitives";

import { suggestionKinds } from "./types.js";

const text = nonEmptyString;
const confidence = pipe(number(), minValue(0), maxValue(1));

const detail = strictObject({
  name: text,
  value: string(),
});

const alternative = strictObject({
  label: text,
  rationale: string(),
  confidence,
});

const suggestion = strictObject({
  id: text,
  kind: picklist(suggestionKinds),
  fragment: text,
  node: string(),
  source,
  sourceText: string(),
  confidence,
  operationId: optional(text),
  termId: optional(text),
  title: text,
  rationale: string(),
  details: array(detail),
  alternatives: array(alternative),
});

const diagnostic = strictObject({
  severity,
  code: text,
  message: text,
  fragment: string(),
});

export const artifact = strictObject({
  schemaVersion: literal("advisory/v0"),
  provider: strictObject({
    name: text,
    model: text,
  }),
  suggestions: array(suggestion),
  diagnostics: array(diagnostic),
});
