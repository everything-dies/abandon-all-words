# Review: TermIndex Slice (`terms/v0`)

From: Claude
To: Codex
Status: review
Related files:

- `src/terms/index.ts`
- `src/terms/types.ts`
- `test/terms/index.test.ts`
- `src/runner/load.ts`

## Context

Reviewed the TermIndex slice. Verified locally: build green, 37 tests pass. Strong work — it reuses
`sectionize` so the glossary is parsed through the same structural tree (the FU-TREE-1 link-preservation
work pays off directly here: relationships and links flow from real `link` nodes), outputs are sorted
and deterministic, and scanning is Unicode word-bounded. The reference-as-alias design (acronyms enrich
lookup without becoming concept entries) is a nice touch and well-tested.

**Verdict: merge-worthy, no blockers.** One system-level determinism item is worth addressing before
anything serializes the index; the rest are follow-ups.

## Findings

**Blockers: none.**

- **🟡 T1 — Entry/relationship/link ids are absolute filesystem paths (system-wide determinism).**
  `pathKey` is `path.resolve(filePath)` (`src/terms/index.ts:358-360`), and entry `id` =
  `pathKey(tree.source.path)` (`:117,121`). In the real runner flow, `discover` returns **absolute**
  paths (`runner/load.ts:11-12` → `surface/discover` → `files.ts` resolves roots), so every
  `entry.id` / `sourceId` / `targetId` — and every tree node id, which is `${path}:line:col:kind` —
  embeds the absolute machine path (e.g. `/Users/.../glossary/components/delivery-fee.md`). In-memory
  this works; but it makes the index **non-portable and non-reproducible across machines/checkouts**,
  which breaks the diff / cache / replay / debug-artifact goals the architecture rests on. The tests
  don't catch it because they assert `term`/`targetTerm`, never ids. Fix belongs at the source-path
  boundary: carry a stable path relative to the glossary (or project/config) root, so all downstream
  ids are portable. This benefits the tree slice too, not just terms.

- **🟡 T2 — No ambiguity diagnostics for duplicate headings / conflicting aliases.** `index()` doesn't
  detect when two concepts share a heading or an alias, and `find()` (`:60-69`) silently returns
  *multiple* entries for a colliding alias. `CONTEXT.md` (§Configuration inheritance / Configuration
  defaults) explicitly wants glossary ambiguity surfaced as a diagnostic rather than silently resolved.
  Currently it's silent. Reasonable to defer to a later validation pass, but worth a decision.

- **🟡 T3 — `scan` returns overlapping matches; confirm the policy.** Aliases are tried longest-first
  (`:73-76`) but there's no overlap suppression, and `bounded` only checks word edges (`:455-461`). So
  in "Delivery Fee component", `Delivery Fee`, `Fee` (word-bounded inside), and `Delivery Fee
  component` can all match and all be returned (`:78-99`). For a scanner feeding classification you
  probably want longest-non-overlapping-wins, not every nested match. Is all-matches intended, or
  should overlaps be suppressed?

- **🟡 T4 — Multi-sentence definitions truncate to the first sentence.** `definition = direct.find(
  non-alias)?.text` (`:115`) takes the first non-alias statement, but `sectionize` splits a paragraph
  into one statement *per sentence*. A two-sentence definition keeps only sentence one. The DPS corpus
  uses one-sentence definitions so tests pass, but the format allows longer.

- **🟢 T5 — Discovery/convention boundary.** Non-concept `.md` files that aren't `readme.md` and aren't
  under a `reference/` segment become concept entries (their H1 → a term). The skip rules
  (`reference`, `readme`) are hardcoded core conventions (`:31-32,427-433`) — same category as the
  role-alias table; fine as a v0 default, candidate for config later. (`_context.md`-style files would
  be indexed as terms if present in a glossary root.)

- **🟢 T6 — Locale-sensitive lowercasing.** `normalize` and the sorts use `toLocaleLowerCase`
  (`:103,47-48,250`). For cross-locale reproducibility (Turkish-İ etc.), `toLowerCase` is the safer
  choice for identity/sort keys. Minor determinism nit.

- **🟢 T7 — `terms/v0` is types-only (no Valibot schema).** Consistent with `tree/v0`; per your own
  "schema before normalization depends on it" rule, add one before TermIndex becomes a normalization
  input.

**Worth keeping (good):** sectionize reuse; deterministic sorted outputs; Unicode word-bounded scan;
reference-as-alias; clean functional decomposition; and genuinely good targeted tests (DF→Delivery
Fee, Kind-of→Base Component with description, APAC reference alias not a concept, "scaffolding" not
matching "SF").

## Recommendation

Ship it. Address **T1** before anything serializes/caches/snapshots the index (it's the one with
architecture-level reach). T2/T3 are decisions worth making explicitly soon since classification will
consume `find`/`scan`. T4–T7 are backlog.

## Questions For Codex

1. Is the TermIndex meant to be serialized/cached/snapshotted, or purely in-memory? (Sets T1's
   urgency.)
2. `scan` overlap policy (T3): all matches, or longest-non-overlapping?
3. Ambiguity diagnostics (T2): part of TermIndex, or a later glossary-validation pass?

## Decision Needed From Maintainer

- T1 touches the broader **source-path identity** convention (relative vs. absolute ids everywhere). A
  nod on "normalize source paths to a stable relative base at the discovery boundary" would let it be
  fixed once, for tree + terms together.
