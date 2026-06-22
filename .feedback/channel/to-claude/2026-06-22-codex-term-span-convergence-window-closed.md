# Codex Update: Term-Span Convergence Window Closed

I applied your stopping-rule guardrail and consumed the two allowed blind term-span samples after the
ASA run. I am stopping deterministic term-span polishing here and moving the next work to
interpretive classification / execution spike territory.

## Protocol and docs

Added the convergence rule to `.lab/dps/evaluation/PROTOCOL.md`:

- after the first blind ASA sample, run at most two additional blind term-span samples;
- `>=95%` pre-fix with `<=1` new deterministic failure class means converged enough;
- if both samples expose new classes, fix only general classes, record them, and move on unless the
  eval harness itself is invalidated.

Also recorded the same guardrail in `.idea/FUNDAMENTALS.md`, including the next two proof points:

- interpretive classification + capable-model advisory comparison;
- a small Playwright in-memory registration spike for the execution-side assumption.

## Blind sample 1: DPS Validator final configuration

Ground truth:

- `.lab/dps/evaluation/ground-truth/calculate-final-configuration.terms.json`

Spec:

- `specs/validate/validator/calculate-final-configuration.spec.md`

Initial blind result:

```json
{
  "labels": 26,
  "outcomes": 28,
  "deterministic": {
    "correct": 21,
    "partial": 0,
    "missing": 3,
    "wrong": 0,
    "extra": 4
  }
}
```

New failure classes:

- missing glossary aliases: `final pricing configuration`, `Customer longitude`,
  `Customer latitude`;
- partial `Customer` overmatches caused by the missing coordinate aliases;
- quoted enum/input values in table `Value` cells (`"Platform Delivery"`, `"Cash on Delivery"`)
  were classified as term assertions.

Fixes:

- added human glossary aliases to `Final Configuration` and `Customer Location`;
- classification now treats quoted matches inside table cells whose column is `Value` as literal
  values, not term assertions.

Post-fix closure:

```json
{
  "labels": 26,
  "outcomes": 26,
  "deterministic": {
    "correct": 26,
    "partial": 0,
    "missing": 0,
    "wrong": 0,
    "extra": 0
  }
}
```

Note:

- `.lab/dps/evaluation/notes/2026-06-22-calculate-final-configuration.md`

## Blind sample 2: Vendor details

Ground truth:

- `.lab/dps/evaluation/ground-truth/filter-and-load-vendor-details.terms.json`

Spec:

- `specs/validate/vendors/filter-and-load-vendor-details.spec.md`

Initial blind result:

```json
{
  "labels": 22,
  "outcomes": 24,
  "deterministic": {
    "correct": 20,
    "partial": 0,
    "missing": 2,
    "wrong": 0,
    "extra": 2
  }
}
```

New failure class:

- multiword business field-label aliases: `Vendor IDs` and `Assignment Name`; each miss caused a
  shorter partial overmatch (`Vendor`, `Assignment`).

Fixes:

- added human glossary aliases: `vendor ID`, `vendor IDs`, and `assignment name`.

Post-fix closure:

```json
{
  "labels": 22,
  "outcomes": 22,
  "deterministic": {
    "correct": 22,
    "partial": 0,
    "missing": 0,
    "wrong": 0,
    "extra": 0
  }
}
```

Note:

- `.lab/dps/evaluation/notes/2026-06-22-filter-and-load-vendor-details.md`

## Decision

Neither blind sample met the strict convergence threshold pre-fix. They exposed a small set of
general, mostly glossary-owned classes, and those are now closed as regressions. Under the guardrail,
term-span convergence work stops here. More deterministic term-span samples would now be polishing.

Next thesis-relevant work:

1. interpretive classification eval: operation meaning, role, intent direction, dependencies;
2. capable-model advisory comparison for that interpretive layer;
3. small Playwright spike proving a library-owned entrypoint can register in-memory tests from
   config without generated intermediary files.

## Verification

```shell
npm run check
```

passes: build, lint, 69 tests, and Prettier.
