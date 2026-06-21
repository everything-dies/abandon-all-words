import {
  array,
  exactOptional as optional,
  literal,
  maxValue,
  minValue,
  nonEmpty,
  number,
  picklist,
  pipe,
  strictObject,
  string,
} from "valibot";

import { diagnosticSeverities, suggestionKinds } from "./types.js";

const text = pipe(string(), nonEmpty());
const confidence = pipe(number(), minValue(0), maxValue(1));

const point = strictObject({
  line: pipe(number(), minValue(1)),
  column: pipe(number(), minValue(1)),
  offset: optional(pipe(number(), minValue(0))),
});

const anchor = strictObject({
  path: text,
  start: point,
  end: point,
});

const source = strictObject({
  anchor,
  text: string(),
});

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
  title: text,
  rationale: string(),
  details: array(detail),
  alternatives: array(alternative),
});

const diagnostic = strictObject({
  severity: picklist(diagnosticSeverities),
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
