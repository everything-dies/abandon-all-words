# Execution orchestration — spec tree → scheduled tests (research, grounded)

Research pass (2026-07-04, 4 agents; verified against installed `msw@2.14.6` source + Playwright
docs). This layer sits **under** the visitor API and **on** the directory cascade (`redesign.md`).

**Key find — archived, browser-validated precedent (refine, not greenfield):**
`archive/packages/aaw/src/execution/playwright-runner.ts` (runtime registration), `world.ts` (a
`NetworkDriver` seam), `msw-network.ts` (single-route MSW driver — with a known bug), and a
`registerDiagnosticTest` pattern (compile-fail → red test). This worked in-browser once.

## The pipeline — 4 stages, one pure core

1. **WALK** (pure) — enumerate every leaf `spec.md` + its ancestor chain → `Journey[]`.
2. **COMPILE** (pure — the crown jewel) — per journey, two folds over the same ancestor chain:
   - `compileActions(journey)` → parser + visitor → ordered `Action[]` + diagnostics.
   - `compileCascade(specPath, tree)` → `RequestHandler[]` — concatenate each dir's handler array,
     **leaf-first → root-after → deny-all LAST**. Nearest-wins _by construction_ (msw
     `executeHandlers` breaks on first match — verified in source).
   - Both are pure functions of `(path, tree)` — the determinism contract holds at the layer
     boundary; everything below is transport. **Keep the compiler importing neither Playwright nor
     MSW** (unit-testable in isolation; a transport flip is one file).
3. **REGISTER** (synchronous, at module load) — one `test()` per journey. A compile error → a
   **throwing diagnostic test = RED in the report** (not a silent drop, not a build stack trace).
   Load-bearing for non-dev authors who live in the test report.
4. **RUN** (Playwright) — workers distribute the load; a fresh `BrowserContext` per test (free
   isolation); a per-test `{auto:true}` network fixture installs the compiled handlers behind one
   `page.route('**/*')` **before** `goto`, `serviceWorkers:'block'`, default-deny.

## specs → tests: runtime registration + per-directory shims (decisive)

Not per-journey codegen, not a single monolith. **Runtime dynamic registration** for the mechanism
(proven in the archive, loud red diagnostics, one source of truth, no artifact drift) + **thin
per-directory generated shims** (body = `registerJourneys(import.meta.dir)`, gitignored) for
packaging (file-level IDE gutters, `--shard` granularity, discovery). Avoids playwright-bdd's
config-time-generation trap — generate via a discrete `aaw compile`, **never** in
`playwright.config`.

- Playwright rule: `test()` must be called **synchronously at module top-level**. Top-level `await`
  to parse, then a **purely synchronous** registration loop, is legal. Never `await` between
  `test()` calls.
- **Non-negotiable tax (v1 scope):** source-mapping. Embed `spec.md:line` in every test title +
  `testInfo.attach` the source excerpt → failures read `checkout/refund.md:14`, never
  `registrar.ts:37`. This is the price of runtime registration.

## The handler graph: there is no graph object

The "graph" **is** the directory tree; per test it **collapses to a LIST** via the pure fold. True
graph-ness (two handlers, one route) resolves by array position. Single root→leaf chain (tree-only).

- **Order: LEAF-FIRST, deny-all LAST** — do NOT reuse Playwright's multi-route LIFO intuition
  (inverted; wrong for the single-route driver).
- **Overrides:** default **compile-time** (spec frontmatter = deepest leaf layer; deterministic,
  explainable, snapshot-able). Runtime `network.use()` (prepends) is the **audited exception** for
  stateful/sequential journeys only — the explain-resolver can't attribute a runtime-mutated
  response to a directory.
- **⚠ by-kind bucketing (under-flagged):** msw groups handlers by kind (http/graphql/ws); `.use()`
  prepends _within a kind bucket_. Pure-http (common) → fine. Mixed-kind → cross-kind order is
  bucket order, not authoring order. Mitigation: one kind per route.
- **Known bug to fix in any first slice:** archived `msw-network.ts:54-57` calls `route.continue()`
  on unmatched → real round-trip; must become `route.abort()` (default-deny).

## Per-journey isolation: journey == test

`journey == Playwright test` gives fresh-context-per-journey for **free**. Steps are **actions
inside one test** (archived `actions.reduce(...)`), NOT multiple `test()` calls (each would get a
fresh context and lose the session). Stateful multi-step write-flows opt into `describe.serial` + a
shared context — a flagged exception. The handler array MUST be a **per-test fixture**, never
module-scoped (parallel isolation dies otherwise). Auth: a `setup` project mints `storageState`
once; dependents reuse it — never log in per test.

## Decisions for Fernando (forks)

1. **spec→test = runtime + per-dir shims**, accepting the **source-mapping tax** in v1. _(rec: yes)_
2. **Override default = compile-time**; runtime `.use()` = audited exception — or defer runtime
   override entirely in v1?
3. **First-slice transport = raw in-house single-route driver** (~90% archived, golden-testable, no
   0.x dep) vs adopt `@msw/playwright` now. _(rec: raw for the spine)_
4. **Cascade shape strictly tree for v1** (no includes/mixins/DAG) — lock before the compiler is
   written (DAG changes `compileCascade`'s signature + ordering).
5. **Mixed-kind:** enforce one MSW kind per route (assert) vs compile per-kind arrays now.
6. **Resolve `redesign.md` Q-E (walk boundary / `root` marker) + Q-F (inherit/reset)** — the
   compiler must know where the ancestor chain stops.
7. **Determinism scope:** `page.clock` + seeded RNG/UUID + pinned TZ/locale in v1, or deferred? "The
   cascade is deterministic" does **not** make the RUN deterministic — SPA entropy remains.

## Status

Unbuilt (`@msw/playwright` not installed; no `playwright.config`). Validate the two golden
invariants first: **"leaf override beats ancestor"** and **"unmocked request aborts."** All claims
grounded in library behavior, not yet exercised at volume.
