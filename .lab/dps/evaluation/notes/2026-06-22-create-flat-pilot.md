# Create Flat Delivery Fee Pilot Eval

This note records the first DPS ground-truth eval run for
`specs/price-schemes/components/delivery-fee/create-flat.spec.md`.

Evidence level: pilot.

Reason: the labels were hand-authored from the spec and glossary, but classifier output had been
inspected before the ground-truth file was finalized. The numbers are useful for finding failure
classes and validating the eval apparatus, but they should not be treated as an audit-grade
deterministic-vs-advisory comparison.

## Deterministic Baseline

Command:

```shell
npm run eval:dps
```

Summary:

```json
{
  "labels": 21,
  "correct": 13,
  "partial": 0,
  "missing": 2,
  "wrong": 0,
  "extra": 6
}
```

Findings:

- Correct positives are mostly `Delivery Fee`, `Delivery Fee component`, `component`, and
  `Base Component`.
- Missing positives are plural UI labels: `Price Schemes` and `Components`.
- Extras are quoted-literal cases: `DF` inside `"Sample Flat DF"` and `Delivery Fee` inside quoted
  comment text.

Interpretation:

Deterministic classification is already useful but over-eager. The first deterministic fixes should
be quote/literal awareness and simple plural/inflection handling.

## Deterministic Cleanup

Command:

```shell
npm run eval:dps
```

Summary after quote/literal filtering, simple plural matching, and scenario-title classification:

```json
{
  "labels": 22,
  "correct": 22,
  "partial": 0,
  "missing": 0,
  "wrong": 0,
  "extra": 0
}
```

Findings:

- `Price Schemes` now resolves to `Price Scheme`.
- `Components` now resolves to `Component`.
- `DF` inside `"Sample Flat DF"` no longer counts as a glossary term.
- `Delivery Fee` inside quoted comment text no longer counts as a glossary term.
- The scenario title now contributes the `Delivery Fee component` term span.

Interpretation:

The pilot exposed two useful deterministic failure classes, and both are now closed for this sample.
This is still pilot evidence, not audit-grade evidence, because the labels were not authored blind.

## Mock Advisory

Command:

```shell
npm run eval:dps -- --provider mock
```

Summary:

```json
{
  "labels": 21,
  "outcomes": 23,
  "correct": 6,
  "partial": 0,
  "missing": 15,
  "wrong": 0,
  "extra": 2
}
```

Interpretation:

This validates advisory/eval mechanics only. It is not model-value evidence.

## Local Ollama Advisory

Command:

```shell
npm run eval:dps -- --provider ollama --model qwen3:0.6b --timeout-ms 120000
```

Summary:

```json
{
  "labels": 21,
  "outcomes": 24,
  "correct": 6,
  "partial": 0,
  "missing": 15,
  "wrong": 0,
  "extra": 3
}
```

Findings:

- The first local run with the default 30s timeout produced a provider timeout diagnostic.
- With a 120s timeout, `qwen3:0.6b` returned structured output.
- It did not identify any positive glossary term IDs correctly.
- It produced invented IDs such as `pricing-logic:2.50`, `pricing-logic:Delivery Fee`, and
  `pricing-logic:Sample Flat DF`.

Interpretation:

This model and prompt shape do not add term-span value yet. The next advisory eval should feed a
clear Term Index ID table into advisory input and validate model-produced IDs against the known Term
Index before scoring.
