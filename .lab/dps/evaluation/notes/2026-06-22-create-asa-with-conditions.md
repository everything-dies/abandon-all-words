# Create ASA With Conditions Eval

This note records the second DPS ground-truth eval run for
`specs/assignments/automatic-assignments/create-asa-with-conditions.spec.md`.

Evidence level: fresh labeled sample for the initial run.

Reason: the labels were authored from the spec and glossary before classifier or advisory output was
run for this sample. The post-fix result below should be treated as regression closure for the
failure classes found by the initial run, not as independent generalization evidence.

## Initial Deterministic Run

Command:

```shell
npm run eval:dps -- --spec specs/assignments/automatic-assignments/create-asa-with-conditions.spec.md --truth .lab/dps/evaluation/ground-truth/create-asa-with-conditions.terms.json
```

Summary:

```json
{
  "labels": 43,
  "correct": 39,
  "partial": 0,
  "missing": 3,
  "wrong": 0,
  "extra": 1
}
```

Findings:

- The three missing positives were all in the scenario title, because classification did not scan
  title headings yet.
- The extra was `"restaurants"` resolving to `Vendor` through the `restaurant` alias even though the
  quoted value was a vertical value, not a vendor term assertion.

Interpretation:

The first deterministic fixes generalized to most of this fresh sample. The new findings were a
classification-surface gap and a quote/literal proxy edge.

## Deterministic Cleanup

Command:

```shell
npm run eval:dps -- --spec specs/assignments/automatic-assignments/create-asa-with-conditions.spec.md --truth .lab/dps/evaluation/ground-truth/create-asa-with-conditions.terms.json
```

Summary after scenario-title classification, stricter exact-quoted value handling, and one glossary
alias addition:

```json
{
  "labels": 43,
  "correct": 43,
  "partial": 0,
  "missing": 0,
  "wrong": 0,
  "extra": 0
}
```

Findings:

- Scenario titles now contribute source-anchored term spans.
- Exact quoted glossary labels still classify when they look like UI or term labels.
- Lower-case exact quoted values such as `"restaurants"` no longer classify as glossary terms.
- `time conditions` now resolves through the human-maintained `time condition` alias on
  `Time Recurrence`.

Interpretation:

The sample exposed two more deterministic failure classes and one glossary vocabulary gap. All are
closed for this sample, but the next independent sample should probe whether top-level title
classification and exact-quoted value filtering generalize without adding false positives.
