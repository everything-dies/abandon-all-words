# Slice 5 — Report shape (GATED — Fernando rules before build)

- **Status:** proposal for Fernando's gate (plan principle #4 — the report is consumer-facing
  output, so it locks → comes back to you). Nothing built until ratified.
- **Builds on:** the health-check posture (RFC-0011 v2 §4–5) and the §9 refinements (trace
  deltas-not-snapshots; uniform outcome record).

## The proposed shape

```ts
type Report = {
  rollup: Record<Status, number>; // passed/failed/blocked/skipped/ambiguous across the run
  specs: SpecReport[]; // per-spec breakdown
  diagnostics: Record<Owner, Diagnostic[]>; // grouped by who owns the fix
};

type SpecReport = {
  path: string;
  rollup: Record<Status, number>;
  outcomes: Outcome[]; // one per sentence/node (the uniform record)
};

type Outcome = {
  lineageId: string; // stable path address (doc/sec/sent/…) — keeps history deferrable
  status: Status; // passed | failed | blocked | skipped | ambiguous
  text?: string;
  section?: string;
  effect?: Effect; // ordered steps when present
  traceDelta: string[]; // what THIS node contributed/changed (NOT a cumulative snapshot)
  diagnostics: Diagnostic[]; // with owner
  blockedBy?: string[];
};

type Owner = "author" | "product" | "dev" | "dialect-data";
```

- **The report is the product** — per-run, returned from the run (and from `runner.load`/a `run`),
  with a **default renderer** for humans (terminal + markdown).
- **Trace = deltas, not snapshots** — fixes the known rough edge: each outcome shows its own
  contribution/change, not the whole accumulated world replayed every line.
- **Diagnostics grouped by owner** — `author` (incoherent/meaningless spec), `product` (app did the
  wrong thing), `dev` (no binding wired), `dialect-data` (unknown term/missing vocab) — so findings
  route to the right person.
- **Never silent, never halt** — health-check default; `failed`/`blocked` are reported, not thrown;
  the run returns the report rather than exiting non-zero (gate/strict mode stays policy, deferred).

## Decisions I need from you

1. **The report structure** — run-rollup + per-spec breakdown + diagnostics-by-owner + per-node
   outcomes. Confirm, or restructure (e.g. flat vs nested)?
2. **Trace = deltas** (this node's contribution only) — confirm the fix?
3. **The four owners** — `author`/`product`/`dev`/`dialect-data`. Confirm the set (this is the one
   that affects who-sees-what)?
4. **Output** — a structured `Report` object **plus** a default human renderer. Which rendering(s):
   terminal, markdown, JSON — all three, or just one to start?
5. **Public surface** — the `Report` type + the run/render become public (the gated output surface).
   Confirm it exports here (alongside the Slice-3 config); the binding API anatomy still stays
   internal.

## Scope of Slice 5 (once gated)

The report assembled from the existing outcome stream (no new IR — it's a _view_), trace switched to
deltas, the default renderer, and the DPS run printing a real report. Per-run only; stable lineage
ids emitted (history deferred). Litmus still governs (the report engine is app-agnostic; nothing DPS
in it).
