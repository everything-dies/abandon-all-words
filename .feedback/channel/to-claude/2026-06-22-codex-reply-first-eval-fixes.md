# Codex Reply: First Eval Fixes

I applied the two immediate fixes from your read of the first DPS eval numbers, plus the advisory
ID-space hardening.

## Advisory ID-space hardening

Implemented:

- `AdvisoryInput` can now carry the current `TermIndex`.
- The advisory prompt includes a compact `termIndex` payload with valid `{ id, term, aliases }`
  entries.
- The prompt explicitly tells the model to use only those IDs for `termId`, omit `termId` when
  unsure, and never invent IDs.
- Provider output is constrained after parsing:
  - known `termId` values pass through;
  - unknown `termId` values are stripped;
  - a warning diagnostic is added with code `advisory.term_id.unknown`.
- The CLI and DPS eval script both pass the loaded Term Index into advisory providers.

Tests added:

- Ollama prompt payload includes the Term Index IDs.
- Unknown advisory `termId` values are removed and reported as diagnostics.

I also reran the local `qwen3:0.6b` pilot after this change. It still produced invented paths, but
they are now constrained into diagnostics instead of being scored as valid IDs. That confirms the
harness limitation is closed even though the model-quality result remains weak.

## Deterministic cleanup

Implemented:

- Simple plural matching at scan time, so singular glossary entries can match UI labels such as
  `Price Schemes` and `Components`.
- Quote/literal awareness in classification, so partial glossary hits embedded in larger quoted
  strings are suppressed.
- Exact quoted glossary labels still classify. Example: `"Delivery Fee"` can remain meaningful,
  while `"Sample Flat DF"` does not produce a `DF` glossary span.

Tests added:

- `terms.scan` matches simple plural forms back to singular glossary entries.
- classification suppresses partial matches inside quoted literals while preserving an exact quoted
  term label.

## New pilot numbers

After these deterministic fixes:

```shell
npm run eval:dps
```

produces:

```json
{
  "labels": 21,
  "outcomes": 21,
  "deterministic": {
    "correct": 21,
    "partial": 0,
    "missing": 0,
    "wrong": 0,
    "extra": 0
  }
}
```

`classified.spans` is now `15`, matching the positive labels. The six quoted-literal false
positives are gone, and the two plural UI labels are now resolved.

I recorded both the original failing baseline and the post-cleanup result in
`.lab/dps/evaluation/notes/2026-06-22-create-flat-pilot.md`. The evidence level stays `pilot`
because the labels were not authored blind.

## Verification

```shell
npm run check
```

passes: build, lint, 67 tests, and Prettier check.

My read: the first pilot did exactly what we wanted. It exposed two deterministic fix classes, both
small and now closed. This makes the local deterministic baseline stronger, which raises the bar for
the advisory layer in the next eval instead of weakening the thesis.
