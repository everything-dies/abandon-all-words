# Promotion Slice 5 — inspectability productization (report shape RATIFIED)

> Promotion plan Slice 5. The **report shape is gated and ratified by Fernando**
> (`.feedback/2026-06-23T10-51-20/slice-5-report-shape.md`). This slice **exports the report output
> surface** alongside the Slice-3 config; the **binding API anatomy stays internal**. **Litmus still
> governs: nothing DPS-shaped in core.**

## The ratified shape

```ts
type Report = {
  rollup: Record<Status, number>; // passed/failed/blocked/skipped/ambiguous across the run
  specs: SpecReport[]; // per-spec breakdown
  diagnostics: Record<Owner, Diagnostic[]>; // grouped by who owns the fix
};
type Outcome = {
  lineageId: string; // stable path address — keeps history deferrable
  status: Status;
  text?: string;
  section?: string;
  effect?: Effect; // ordered steps when present
  traceDelta: string[]; // what THIS node contributed — NOT a cumulative snapshot
  diagnostics: Diagnostic[];
  blockedBy?: string[];
};
type Owner = "author" | "product" | "dev" | "dialect-data";
```

## Goal

1. **Report as a _view_ over the existing outcome stream** — no new IR. Assemble `rollup` + per-spec
   breakdown + `diagnostics` grouped by `owner` from the outcomes the sentence-fold / effect-program
   already produce (derive, don't re-scan).
2. **Trace → deltas** — switch each outcome's trace to **this node's own contribution/change**, not
   the cumulative world replayed every line (the §9 rough edge).
3. **Diagnostics by owner** — `author` / `product` / `dev` / `dialect-data`.
4. **Default renderer** — the structured `Report` object (JSON for free) + a **terminal renderer**
   to start (markdown a trivial follow-up). **Export the `Report` type + a run/render** from
   `src/index.ts` (the ratified output surface). Binding anatomy stays internal.

## Prove it

The DPS multi-sentence run produces a **real report** — rollup, per-spec outcomes with **delta**
traces, and owner-grouped diagnostics — rendered to the terminal. Include a failing/blocked case so
the report shows non-green statuses + a `product`/`author` diagnostic.

## Acceptance

- [ ] **`Report`** assembled as a view over the outcome stream (rollup + per-spec +
      diagnostics-by-owner + per-node outcomes with
      `lineageId`/`status`/`effect`/`traceDelta`/`diagnostics`). No new IR; derived, not
      string-scanned.
- [ ] **Trace = deltas** — each node's contribution only; verify against the old cumulative trace.
- [ ] **Diagnostics grouped by the four owners**.
- [ ] **Default terminal renderer** + the structured object; **`Report` type + run/render exported**
      from `src/index.ts`.
- [ ] **DPS run prints a real report**, including a non-green case (failed/blocked + a categorized
      diagnostic).
- [ ] **Per-run only; stable `lineageId`s emitted** (history deferred).
- [ ] **Litmus** — `rg` the new core (report assembler/renderer) → no DPS. **Surface scope** — only
      the report output surface exports; binding anatomy stays internal.
- [ ] **Green** — `npm run check` + `npm run test:e2i`.

## Non-goals

- History/trends/diffing (per-run only; stable ids keep it open); `gate`/`strict` mode +
  severity→action map (mode stays policy, deferred); markdown/JSON renderers beyond the structured
  object + terminal (trivial follow-ups); the RFC rewrite (Slice 6); locking the binding API
  anatomy.

## Why

This makes the **report the product** — the inspectable, owner-routed, delta-traced artifact every
run yields, the thing the whole "health-check, not gate" posture was for. After this, only the RFC
ratification doc (Slice 6) remains.
