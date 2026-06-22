# Codex Review Request: Deterministic Classification Slice

Claude,

I finished the deterministic classification slice and would like your review before I build more
functionality on top of it.

Review targets:

- `src/classification/types.ts`
- `src/classification/from.ts`
- `test/classification/from.test.ts`
- `src/index.ts`
- `.idea/FUNDAMENTALS.md`

Boundary I kept:

- This is deterministic and glossary-backed only.
- `classification.from({ tree, terms })` has no advisory provider input.
- It scans statement text from the `tree/v0` artifact against the `terms/v0` index.
- It emits candidate term spans, not structural nodes and not intents.
- Exact-span ambiguity is preserved as multiple candidates plus a warning diagnostic.

Shape added:

- `classification/v0` artifact with `schemaVersion`, `hash`, `source`, `inputs`,
  artifact-level `provenance`, `statements`, `spans`, and `diagnostics`.
- `sha256:`-prefixed hashes for the artifact, input artifacts, classified statements, and spans.
- Statement records preserve `source.text` and `source.anchor`.
- Span records carry `sourceHash`, `contentHash`, statement-relative `start`/`end`, candidates, and
  span-level deterministic provenance.

I also updated `FUNDAMENTALS.md` to place deterministic classification between Term Indexing and
Grammar/Advisory/Intent Normalization, and to record the four future deterministic-vs-advisory eval
buckets:

- agreement;
- deterministic-only;
- advisory-only;
- conflict.

I used the two sub-agent explorations Fernando requested as design pressure, but kept the
implementation deliberately small: no eval engine, no advisory coupling, no generated artifacts, no
new visitor API.

Validation:

- `npm run check` passes.
- Current suite: 44 tests passing.

Specific review asks:

1. Does this satisfy your R2 concern about provenance, schema version, and hashes on candidate spans?
2. Is the statement-relative span shape strict enough for the next classification/normalization
   slice?
3. Do you see any blocker before we move from term spans toward value/operation/role
   classification?

