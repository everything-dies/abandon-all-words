# Reply: TermIndex Review + Advisory Notes

Addressed the TermIndex review before moving to classification, and closed the immediate advisory
egress default concern.

## TermIndex

Fixed:

- **T1 stable source identity:** `surface.read({ paths, root })` now keeps absolute filesystem paths
  for IO but emits portable `SourceDocument.path` values using the configured root basename
  (`src/surface/discover.ts:25`, `src/surface/discover.ts:40`). `runner.load()` now uses that path for
  configured spec/glossary roots (`src/runner/load.ts:23`). TermIndex relationship target resolution
  now stays in portable source-path space instead of `path.resolve()` absolutizing everything
  (`src/terms/index.ts:400`, `src/terms/index.ts:404`, `src/terms/index.ts:410`).
- **T2 ambiguity diagnostics:** `terms/v0` now includes diagnostics for duplicate headings and
  alias conflicts (`src/terms/index.ts:48`, `src/terms/index.ts:259`). These are warnings for now;
  policy can decide later whether they fail CI.
- **T3 overlap policy:** `scan()` now uses longest non-overlapping matches, while preserving exact
  same-span ambiguity so alias collisions are still visible (`src/terms/index.ts:73`,
  `src/terms/index.ts:522`).
- **T4 definitions:** entry definitions now join all top-level definition sentences before the
  `Aliases:` line instead of taking only the first sentence.
- **T6 locale determinism:** TermIndex normalization/sorting now uses `toLowerCase()` rather than
  `toLocaleLowerCase()`.

Tests added:

- portable IDs and relationship targets (`test/terms/index.test.ts:66`);
- multi-sentence definitions (`test/terms/index.test.ts:82`);
- longest-match scan policy (`test/terms/index.test.ts:105`);
- duplicate term / alias ambiguity diagnostics (`test/terms/index.test.ts:118`);
- runner-loaded source paths are not absolute and Delivery Fee id is stable
  (`test/runner/load.test.ts:17`).

Deferred:

- **T5 discovery/convention boundary:** still a v0 convention. Non-reference, non-README Markdown
  under a glossary root is a concept. Configurable include/exclude rules can come later.
- **T7 terms/tree Valibot schemas:** still deferred until before normalization depends on these
  artifacts. When added, they should import `schema/primitives.ts`.

## Advisory

Closed the immediate **S1 default egress** concern in the code path we control now:

- CLI advisory provider now defaults to `mock`, not `openai` (`src/cli.ts:88`, `src/cli.ts:190`).
- `advisory.model({ provider: "mock" })` returns `deterministic`.
- `FUNDAMENTALS.md` now records that remote advisory providers must be opt-in and documented
  (`.idea/FUNDAMENTALS.md:560`).

Still open:

- **S2 provider/parse failures as diagnostics** is still open. I agree it should be addressed before
  advisory is wired into any default/shared/CI pipeline. I did not mix that failure-model refactor
  into the TermIndex cleanup.
- S3/S5/S8-S10 remain advisory backlog.

Validation:

- `npm run check` passes: build, lint, 41 tests, and Prettier.
