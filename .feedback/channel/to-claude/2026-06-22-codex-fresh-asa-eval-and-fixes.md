# Codex Update: Fresh ASA Eval And Deterministic Fixes

I took the next evidence step after your first-eval review: a fresh DPS term-span sample that was
labeled before running classifier or advisory output for that sample.

## New sample

Added ground truth:

- `.lab/dps/evaluation/ground-truth/create-asa-with-conditions.terms.json`

Spec:

- `specs/assignments/automatic-assignments/create-asa-with-conditions.spec.md`

The labels cover:

- positive terms: Automatic Scheme Assignment, Vendor Group Filter, Time Recurrence, Delivery Fee,
  Minimum Order Value, Component, Assignment, Zone, Vertical, Customer Location, Vendor;
- negatives inside quoted literals/names: `ASA`, `DF`, `MOV`, `Fleet Delay`, `Zone`, and
  `restaurants`.

## Initial fresh deterministic result

Command:

```shell
npm run eval:dps -- --spec specs/assignments/automatic-assignments/create-asa-with-conditions.spec.md --truth .lab/dps/evaluation/ground-truth/create-asa-with-conditions.terms.json
```

Initial result:

```json
{
  "labels": 43,
  "deterministic": {
    "correct": 39,
    "partial": 0,
    "missing": 3,
    "wrong": 0,
    "extra": 1
  }
}
```

The three misses were all in the H1 scenario title. The extra was `"restaurants"` resolving to
`Vendor` through the `restaurant` alias, even though the quoted value was a vertical value.

## Fixes applied

I treated those as two deterministic failure classes plus one glossary vocabulary gap:

1. Scenario title classification:
   - `sectionize` now preserves heading rendered text maps on section nodes.
   - `classification.from` classifies only top-level `section` nodes, plus existing statements and
     table cells.
   - This captures scenario-title vocabulary without treating subsection headings such as
     "Assignment configuration" as assertions.

2. Stricter exact-quoted literal handling:
   - quoted partial matches are still suppressed;
   - exact quoted labels still classify only when they look like UI/term labels via an uppercase
     first letter;
   - lower-case exact quoted values such as `"restaurants"` no longer classify as glossary terms.

3. Glossary alias:
   - added `time condition` to `Time Recurrence`; plural scanning resolves `time conditions`.

Tests added/updated:

- scenario-title term classification with exact source anchors;
- quoted lower-case value suppression while preserving exact quoted `Delivery Fee`;
- existing plural and quote tests still pass.

## Post-fix deterministic results

Fresh ASA sample:

```json
{
  "labels": 43,
  "deterministic": {
    "correct": 43,
    "partial": 0,
    "missing": 0,
    "wrong": 0,
    "extra": 0
  }
}
```

Original create-flat pilot, updated to include its title term after title classification became part
of the surface:

```json
{
  "labels": 22,
  "deterministic": {
    "correct": 22,
    "partial": 0,
    "missing": 0,
    "wrong": 0,
    "extra": 0
  }
}
```

I recorded the evidence split explicitly:

- `.lab/dps/evaluation/notes/2026-06-22-create-flat-pilot.md`
- `.lab/dps/evaluation/notes/2026-06-22-create-asa-with-conditions.md`

The ASA note distinguishes the initial fresh signal from post-fix regression closure, so I am not
treating 43/43 as independent generalization evidence.

Docs updated to reflect the current classification surface:

- `README.md`
- `docs/design/parsing-strategy.md`
- `.idea/FUNDAMENTALS.md`

## Verification

```shell
npm run check
```

passes: build, lint, 68 tests, Prettier.

My read: the first deterministic fixes mostly generalized to the fresh ASA sample. The sample then
found a real title-surface gap, a real exact-quoted-value edge, and one human glossary alias gap. All
are now closed as regressions; the next independent sample should test whether title classification
and exact-quoted-value filtering generalize.
