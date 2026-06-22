# Calculate Final Configuration Eval

This note records the third DPS ground-truth eval run for
`specs/validate/validator/calculate-final-configuration.spec.md`.

Evidence level: blind sample for the initial run.

Reason: the labels were authored from the spec and glossary before classifier or advisory output was
run for this sample. The post-fix result below should be treated as regression closure for the
failure classes found by the initial run, not as independent generalization evidence.

## Initial Deterministic Run

Command:

```shell
npm run eval:dps -- --spec specs/validate/validator/calculate-final-configuration.spec.md --truth .lab/dps/evaluation/ground-truth/calculate-final-configuration.terms.json
```

Summary:

```json
{
  "labels": 26,
  "outcomes": 28,
  "correct": 21,
  "partial": 0,
  "missing": 3,
  "wrong": 0,
  "extra": 4
}
```

Findings:

- `final pricing configuration` was a domain-real phrase for `Final Configuration`, but not yet in
  the glossary aliases.
- `Customer longitude` and `Customer latitude` were domain-real phrases for `Customer Location`, but
  not yet in the glossary aliases.
- The missing customer coordinate aliases also allowed partial `Customer` matches to appear as
  unlabeled extras.
- Quoted enum/input values in table `Value` cells, such as `"Platform Delivery"` and
  `"Cash on Delivery"`, were classified as term assertions even though this sample treats them as
  value semantics for a later layer.

Interpretation:

This sample did not meet the convergence rule. It found multiple general failure classes, so one
more blind term-span sample remains before moving on under the protocol.

## Deterministic Cleanup

Command:

```shell
npm run eval:dps -- --spec specs/validate/validator/calculate-final-configuration.spec.md --truth .lab/dps/evaluation/ground-truth/calculate-final-configuration.terms.json
```

Summary after glossary alias additions and quoted `Value` cell filtering:

```json
{
  "labels": 26,
  "outcomes": 26,
  "correct": 26,
  "partial": 0,
  "missing": 0,
  "wrong": 0,
  "extra": 0
}
```

Findings:

- `Final Configuration` now includes the alias `final pricing configuration`.
- `Customer Location` now includes `customer longitude` and `customer latitude`.
- Quoted matches inside table cells whose column is `Value` are treated as literal values, not term
  assertions.

Interpretation:

The failure classes are closed for this sample. The convergence decision must still use the next
blind sample's pre-fix score, not this post-fix result.
