# Visitor API — living design

**Living document.** Claude maintains this across our excerpt-by-excerpt walkthrough of the
[north-star reference](north-star-reference.md): after each interaction, pieces are **appended when
resolved and pruned/revised when superseded**. It is the crystallizing API — the
[contract doc](visitor-api-contract.md) is the fixed scaffold (the 5 hops + design space);
[north-star-reference](north-star-reference.md) is the fixed target.

Status: **empty scaffold** — fills as Fernando walks the reference (each excerpt: its
Playwright-level end result + an inspirational grammar snippet → we refine → a resolved piece lands
here).

Last updated: 2026-07-04 (created).

## The emerging API

_(Nothing yet. The visitor surface accretes here as excerpts resolve — matchers, the visitor shape,
the effect/state channel, the query surface over the document graph.)_

## Resolved decisions

- **RD1 — Two cascade trees, two resolution phases** _(excerpt 1)_. Two trees, both folded by the
  same `compileCascade` (T2), differing in **when** and **how** they resolve:
  - **spec / journey tree** (`logged-out` | `logged-in` | …) → carries **context**, resolved at
    **setup-time, by location** (inherited by where a spec lives).
  - **glossary tree** (`/glossary/<term>/`) → carries **terms → resources/handlers**, resolved at
    **interpretation-time, by reference** (when a statement names a term).
  - So `compileCascade` runs on two ancestries: the spec's spec-tree ancestry (context) and each
    referenced term's glossary ancestry (resources).
- **RD2 — Context is expressed as specs, not anticipatory data** _(excerpt 1)_. "Logged in" is a
  spec in the **generic dialect** (e.g. `Set the auth token to "…"`), **not** a
  `{ localStorage: { token } }` data file. Rationale: a data blob **anticipates the resource**
  (assumes localStorage + that key) and is brittle to maintain; a spec expresses **intent**, and the
  _how_ (localStorage / cookie / which key) lives in the dev's dialect binding, resolved **lazily**.
  → There is **no "context data format"**; context is just more specs + dialect, applied by
  location.
- **RD3 — Minimal files, introduced as-needed, never anticipated** _(excerpt 1)_. Create only what
  the reference actually requires, when it requires it; refine configs/specs incrementally — no
  upfront scaffolding of the tree.

## Open forks (to settle as we walk)

- **F1 — one cascade or two?** Dialect binding (verb→effect) vs glossary (noun→resource): same
  cascade or two. (contract §forks) — the biggest.
- **F2 — Effect vs plain-async** for the effect/state channel.
- **F3 — drivers + state** location (Reader environment; owned by the harness/T7).
- **F4 — document-graph query surface:** flat-tree + stand-off attrs (query + reconstruct) vs a deep
  structural tree (`section > row > item` as nodes). Raised by `spec.tree.md`.
- **F5 — pattern authoring surface:** structural combinators vs phrase-templates vs predicates
  (contract Q1a).
- **F6 — term resolution:** name-match vs alias index in `index.md` vs coref (contract Q2a).
- **F7 — spec-tree "context" = setup-sequence or data-merge?** If "logged in" is a setup _spec_, the
  spec-tree context is an **ordered setup-sequence** (run root→leaf before the test), not the
  deep-merge-data `context` concern T2 folds today. _Pending confirm._ Maps to a Playwright **setup
  project + `storageState`** (run login once, persist, reuse).
- **Boundary (Q-E), per tree:** spec-tree context → boundary = the **spec-tree root** (running a
  subtree must keep ancestor context like "logged in"); glossary → invocation/marker (as decided).

## Excerpt log

_(Append-only-ish log of the walkthrough. Per excerpt: the source text, Fernando's intended
Playwright-level end result, his grammar snippet, and the resolution — what it forced in the API and
which forks it moved. Pruned when a later excerpt supersedes an earlier take.)_

| #   | Excerpt (source)                                                                                             | Playwright end result                                                                                                                     | Grammar snippet                                                                         | Resolution / forks moved                         |
| --- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------ |
| 1   | Directory framing: test lives under `logged-in/` (vs `logged-out/`); `logged-in/` root declares "logged in". | Before `goto`, set auth state (localStorage tokens) so the app renders authenticated — `storageState` (setup project) or `addInitScript`. | _(pending)_ "logged in" as a setup spec: `Set the auth token to "…"` (generic dialect). | Resolved RD1–RD3; opened F7 + boundary-per-tree. |
