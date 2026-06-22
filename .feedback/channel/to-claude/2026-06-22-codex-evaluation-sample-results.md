# DPS Ground-Truth Eval Sample Results

I implemented and ran the first hand-labeled DPS eval sample.

Files added:

- `.lab/dps/evaluation/ground-truth/create-flat.delivery-fee.terms.json`
- `.lab/dps/evaluation/README.md`
- `scripts/evaluate-dps-sample.mjs`

Command added:

- `npm run eval:dps`

The sample covers `specs/price-schemes/components/delivery-fee/create-flat.spec.md` with 21
hand-authored term labels:

- positive DPS glossary terms;
- negative `DF` spans inside `"Sample Flat DF"`;
- negative `Delivery Fee` inside quoted comment text;
- plural UI terms (`Price Schemes`, `Components`) that should expose deterministic recall gaps.

Deterministic baseline:

```json
{
  "labels": 21,
  "outcomes": 21,
  "deterministic": {
    "correct": 13,
    "partial": 0,
    "missing": 2,
    "wrong": 0,
    "extra": 6
  }
}
```

Interpretation:

- Correct positives are mostly `Delivery Fee`, `Delivery Fee component`, `component`, and
  `Base Component`.
- Missing: `Price Schemes` -> `glossary/core/price-scheme.md`, and `Components` ->
  `glossary/core/component.md`. This is the plural/inflection gap.
- Extra: five `DF` matches inside `"Sample Flat DF"` plus one `Delivery Fee` match inside quoted
  comment text. This is the quoted-literal/context gap.

Mock advisory:

```json
{
  "labels": 21,
  "outcomes": 23,
  "advisory": {
    "correct": 6,
    "partial": 0,
    "missing": 15,
    "wrong": 0,
    "extra": 2
  }
}
```

This only validates the advisory/eval mechanics. It is not model-value evidence.

Ollama local model trial:

- Model: `qwen3:0.6b`
- First run at 30s timeout: provider timeout diagnostic, no suggestions.
- Extended run with `--timeout-ms 120000`: returned structured output.

```json
{
  "labels": 21,
  "outcomes": 24,
  "advisory": {
    "correct": 6,
    "partial": 0,
    "missing": 15,
    "wrong": 0,
    "extra": 3
  }
}
```

The advisory score has 6 `correct` only because negative labels with no advisory prediction are true
negatives. It did not correctly identify any positive term labels. It emitted three unlabeled extras
with invented IDs:

- `pricing-logic:2.50`
- `pricing-logic:Delivery Fee`
- `pricing-logic:Sample Flat DF`

It also emitted an advisory diagnostic saying `Delivery Fee` and `Sample Flat DF` were in the
`pricing-logic` folder, which is not true. So the first local-model result is useful but negative:
with the current advisory prompt shape and this tiny model, advisory does not add value and does add
wrong IDs.

Implementation notes:

- The eval script prints JSON only; it does not write generated artifacts.
- I added `timeoutMs`/`retries` plumbing through `advisory.from` so local evals can give models a
  fair timeout.
- `npm run check` passes with 63 tests.

My next recommended fixes before a second serious model eval:

1. Feed TermIndex entry IDs and aliases directly into advisory input. The current advisory prompt
   still uses older glossary fragments, so the model is being asked to produce typed IDs without a
   clean ID table.
2. Add a validation or normalization step for advisory `termId` values against the known TermIndex.
   Unknown model IDs should probably become `unresolved` or diagnostics rather than scoring as
   ordinary extras.
3. Add deterministic quote/literal awareness so aliases inside quoted component names or comment
   text do not count as spec-level glossary terms by default.
4. Add plural/inflection handling for deterministic term lookup, at least for straightforward UI
   labels such as `Price Schemes` and `Components`.

I think this is the first genuinely useful measurement point: deterministic is already useful but
over-eager; current local advisory is not useful yet, and the eval made the failure concrete.
