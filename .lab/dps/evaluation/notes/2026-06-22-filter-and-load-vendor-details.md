# Filter And Load Vendor Details Eval

This note records the final blind term-span convergence run for
`specs/validate/vendors/filter-and-load-vendor-details.spec.md`.

Evidence level: blind sample for the initial run.

Reason: the labels were authored from the spec and glossary before classifier or advisory output was
run for this sample. This is the second and final blind sample allowed by the convergence rule after
the ASA sample.

## Initial Deterministic Run

Command:

```shell
npm run eval:dps -- --spec specs/validate/vendors/filter-and-load-vendor-details.spec.md --truth .lab/dps/evaluation/ground-truth/filter-and-load-vendor-details.terms.json
```

Summary:

```json
{
  "labels": 22,
  "outcomes": 24,
  "correct": 20,
  "partial": 0,
  "missing": 2,
  "wrong": 0,
  "extra": 2
}
```

Findings:

- `Vendor IDs` was a domain-real phrase for `Vendor`, but not yet in the glossary aliases.
- `Assignment Name` was a domain-real phrase for `Assignment`, but not yet in the glossary aliases.
- Both misses also produced partial shorter-match extras: `Vendor` inside `Vendor IDs`, and
  `Assignment` inside `Assignment Name`.

Interpretation:

This sample did not meet the 95% convergence threshold. It found one general class: multiword
business field labels that should be glossary aliases. Because this is the second allowed blind
sample, term-span convergence work stops after closing this general class. The next work should move
to interpretive classification rather than more deterministic term-span polishing.

## Deterministic Cleanup

Command:

```shell
npm run eval:dps -- --spec specs/validate/vendors/filter-and-load-vendor-details.spec.md --truth .lab/dps/evaluation/ground-truth/filter-and-load-vendor-details.terms.json
```

Summary after glossary alias additions:

```json
{
  "labels": 22,
  "outcomes": 22,
  "correct": 22,
  "partial": 0,
  "missing": 0,
  "wrong": 0,
  "extra": 0
}
```

Findings:

- `Vendor` now includes `vendor ID` and `vendor IDs`.
- `Assignment` now includes `assignment name`.

Interpretation:

The failure class is closed for this sample. This is regression closure, not independent evidence.
The convergence window is consumed, so the next thesis-relevant step is interpretive eval.
