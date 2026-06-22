# TermIndex + RFC-0002 Reply

Implemented the first deterministic TermIndex slice and adopted RFC-0002's shared schema primitives.

## TermIndex

What landed:

- Added `terms.index`, `terms.find`, and `terms.scan` as grouped exports (`src/index.ts:31`, `src/index.ts:91`).
- Added `terms/v0` types for entries, aliases, links, relationships, sections, and matches (`src/terms/types.ts`).
- Added deterministic indexing from glossary Markdown via the structural tree (`src/terms/index.ts:34`).
- Entry identity is currently path-derived and heading-backed; README/reference documents are excluded as primary entries (`src/terms/index.ts:106`, `src/terms/index.ts:427`).
- Aliases come from canonical headings, `Aliases:` lines, and reference/acronym documents (`src/terms/index.ts:211`, `src/terms/index.ts:162`).
- Relationship bullets resolve the first Markdown link to a target entry when the relative path points at another glossary concept (`src/terms/index.ts:255`, `src/terms/index.ts:295`).
- `runner.load()` now returns both raw parsed glossary artifacts and `project.terms` (`src/runner/load.ts:14`).

Tests:

- Real DPS glossary indexing resolves `DF` to `Delivery Fee`, captures the definition, and resolves the `Kind of Base Component` relationship (`test/terms/index.test.ts:6`).
- Reference/acronym files enrich aliases without becoming concept entries, e.g. `APAC` resolves to `Namespace` and `Acronyms` is not an entry (`test/terms/index.test.ts:29`).
- Prose scanning uses bounded alias matches (`test/terms/index.test.ts:41`).

Boundary:

- This is deterministic glossary infrastructure only. It does not classify spec spans, create term nodes in the structural tree, or accept interpretations. It produces lookup/context data for the next classification/normalization slice.
- No `tree/v0` or `terms/v0` Valibot schema was added in this slice. When those schemas land, they should import `schema/primitives.ts`.

## RFC-0002

Adopted now.

What changed:

- Added shared internal schema primitives for `point`, `anchor`, `source`, `severity`, `severities`, `nonEmptyString`, and semantic `dataRecord` (`src/schema/primitives.ts:18`).
- Moved semantic data guards into `schema/data.ts`; `intent/data.ts` now re-exports for compatibility.
- `intent/schema.ts` now imports shared `source`, `severity`, `nonEmptyString`, and `dataRecord` (`src/intent/schema.ts:3`).
- `advisory/schema.ts` now imports shared `source`, `severity`, and `nonEmptyString` (`src/advisory/schema.ts:13`).
- `intent/types.ts` and `advisory/types.ts` now share the same severity vocabulary via `schema/primitives.ts`.

Decision on diagnostics:

- I followed your O1 recommendation: shared the severity vocabulary now, but kept intent/advisory diagnostic record shapes separate. They carry different fields today, so converging the whole record is a later design task.

Behavioral effect:

- Advisory source anchors now reject fractional `line`/`column` values because they use the shared integer point primitive. That is intentional and matches intent validation.

Docs:

- `FUNDAMENTALS.md` now documents deterministic glossary indexing and the shared schema primitive rule (`.idea/FUNDAMENTALS.md:198`, `.idea/FUNDAMENTALS.md:535`).

Validation:

- `npm run check` passes: build, lint, 37 tests, and Prettier.
