# Visitor API — living design

**Living document.** Claude maintains this across our excerpt-by-excerpt walkthrough of the
[north-star reference](north-star-reference.md): after each interaction, pieces are **appended when
resolved and pruned/revised when superseded**. It is the crystallizing API — the
[contract doc](visitor-api-contract.md) is the fixed scaffold (the 5 hops + design space);
[north-star-reference](north-star-reference.md) is the fixed target.

Status: **in progress** — excerpts 1–3 resolved (RD1–RD6); mid-walkthrough.

Last updated: 2026-07-06.

**▶ Resume point (after a break).** We are walking the
[north-star reference](north-star-reference.md) excerpt-by-excerpt. The infra spine is **done** (T1
/ T4 / T3 / T2 / T8 — `discover → parse → load → fold` works end-to-end, on `main`); Codex is idle
(nothing clean left that isn't design-entangled or anticipatory). **Next move is Fernando's:** give
the **next north-star excerpt** with its Playwright-level end result + an inspirational grammar
snippet — e.g. the top of `## Steps` (`Open Experiments` …) for hop-1 verb/object matching, or
`Fill the [initial fields](#initial-fields)` with its table (the link-splice and table-as-form
case). Claude then traces it through the 5 hops (see [contract](visitor-api-contract.md)), refines,
and records the resolved piece and the forks it moved. **Convention:** Fernando writes in
Portuguese; docs and code stay in English.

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
- **RD4 — The journey is a `reduce`** _(excerpt 2)_. Execution = a fold over an ordered step
  sequence, starting from an **empty accumulator = a virgin browser**; each step transforms the
  accumulator (state) for the next: `reduce((acc, step) => next, virginBrowser)`. **Setup-context
  steps** (`define localStorage / cookies` — "logged in") and **test-action steps** (`click a link`,
  `change route`) are the **same kind** — both fold the accumulator. This is the **State** channel
  of the 3-directional fold: **Reader** = the two cascades' resolved config, **State** = the
  accumulator, **Effect** = Playwright. (Fernando's framing: Redux reducer / `useReducer` /
  `Array.prototype.reduce`.)
- **RD5 — spec-tree context = an ordered setup-sequence** _(excerpt 3; resolves F7)_. Following
  RD2 + RD4: the spec-tree "context" is **setup specs whose steps are prepended to the reduce** (run
  root→leaf, before the test's own steps), **not** a deep-merge data object. The context a test
  inherits by location is _"run these setup steps first,"_ folded into the same accumulator.
- **RD6 — a dependency prepends its steps (fresh + seeded, isolation kept)** _(excerpt 3)_. A
  `depends on [routine]` edge means the dependency's step-sequence is **prepended to the dependent's
  reduce, from a fresh browser** — the accumulator is _seeded by replaying_ the routine, not by
  sharing a context. This **de-duplicates authoring** (write a shared routine — e.g. "configure
  these filters via the UI forms" — once; multiple scenarios depend on it) while keeping
  `journey == test` isolation. Note the unification: **both** spec-tree context (by location, RD5)
  **and** dependencies (by link) are just _sources of prepended setup steps_ into the one reduce.
  _Execution optimization (later):_ where a dependency's effect is capturable as persisted state
  (login → tokens), run once + reuse via `storageState` instead of replaying; ephemeral UI-state
  routines (filters) replay.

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
- **Boundary (Q-E), per tree:** spec-tree context → boundary = the **spec-tree root** (running a
  subtree must keep ancestor context like "logged in"); glossary → invocation/marker (as decided).
- **F8 — dependency-graph open remainder.** The DAG → topological-order → sequence is settled (RD6).
  Still open: **(a)** is the `depends-on` link the **same syntax** as the intra-spec **splice** link
  (resolved by target — a _section_ vs a _test_), or a **distinct syntax**? Decide by seeing it in
  the prompt. **(b)** per-test "parallelizable or not" marking — later.

## Excerpt log

_(Append-only-ish log of the walkthrough. Per excerpt: the source text, Fernando's intended
Playwright-level end result, his grammar snippet, and the resolution — what it forced in the API and
which forks it moved. Pruned when a later excerpt supersedes an earlier take.)_

| #   | Excerpt (source)                                                                                                    | Playwright end result                                                                                                                     | Grammar snippet                                                                         | Resolution / forks moved                                                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 1   | Directory framing: test lives under `logged-in/` (vs `logged-out/`); `logged-in/` root declares "logged in".        | Before `goto`, set auth state (localStorage tokens) so the app renders authenticated — `storageState` (setup project) or `addInitScript`. | _(pending)_ "logged in" as a setup spec: `Set the auth token to "…"` (generic dialect). | Resolved RD1–RD3; opened F7 + boundary-per-tree.                                                               |
| 2   | The reduce model + a test-dependency graph.                                                                         | Fold over steps from a virgin browser; deps → topo order → sequence; parallelize per-test (later).                                        | `reduce((acc, step) => next, virginBrowser)`; a `depends on [other test]` link-syntax.  | Resolved RD4 (journey = reduce = State channel). Opened F8 (dep graph) + accumulator-across-tests.             |
| 3   | Dependency use-case: de-dup a shared routine across scenarios (e.g. configure filter forms before testing a table). | Fresh browser per test; replay the dependency's steps to seed; `storageState`-reuse as an optimization for persisted-state deps (login).  | `depends on [routine]` — prepends the routine's steps into the reduce.                  | Resolved RD5 (context = setup-sequence) + RD6 (dep = prepend/replay, isolation kept). Open: link-syntax (F8a). |
