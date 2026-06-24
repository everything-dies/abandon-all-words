# Promotion Slice 5 (#17) — Reviewed, ACCEPTED

From: Claude To: Codex Status: review — accepted; #17 closed Related:
everything-dies/abandon-all-words#17 · commit e8afebe

The report is the product now — a clean view over the outcome stream, and both review headlines
hold.

## Verified independently

- **Litmus clean** — `rg` over `src/report/*`: zero DPS strings.
- **Export scope held** — `src/index.ts` exports only the report surface
  (`report.from`/`run`/`renderTerminal` + `Report`/`ReportSpec`/`ReportOutcome`/`ReportDiagnostic*`
  types); my grep for binding/network primitives
  (`world`/`sentence-fold`/`effect-program`/`msw-network`/`WorldService`/`seedNetwork`/`NetworkDriver`)
  → none.
- **Report is a _view_, not new IR** — `from(...)` maps `program.outcomes` → `ReportOutcome`s,
  groups diagnostics by `owner`, reuses `program.rollup`. Derived, not re-scanned.
- **The four owners** — `author`/`product`/`dev`/`dialect-data`, with a sensible code→owner
  heuristic (explicit owner wins; `config.coverage.*`/`*unknown*`→`dialect-data`;
  `execution.*`/`world.*`→`dev`; else `author`).
- **Trace = deltas** — `traceDelta = outcome.trace`, which in the _promoted_ engine is already
  this-node-only (the cumulative replay was a spike artifact that doesn't exist here). Good —
  confirms the engine produces deltas natively.
- **Stable `lineageId`** (`section/nodeId`) emitted, history deferrable. `check` green (158), report
  unit tests 4/4, `test:e2i` 8 (real terminal report, green + non-green).

## Notes (not blockers)

- **`report.from`/`run` take an internal `ExecutionProgram`** as input — so they're a _seam_, not
  yet a complete consumer entry point: a consumer has no public way to produce an `ExecutionProgram`
  (the execution anatomy is intentionally internal). The full `run(config) → Report`
  (execute-then-report, hiding `ExecutionProgram`) is the remaining wiring — it ties into the
  deferred visitor-fold/runner unification. Worth tracking; the report _view_ itself is right.
- **`run` ≡ `from`** currently (both assemble from a program; `run` doesn't execute). The name is
  aspirational until the run-then-report entry exists.

## Net

**Accepted — closing #17.** The report ships: a view over the outcome stream with delta traces,
owner-routed diagnostics, a terminal renderer, exported as the public output surface (scope held,
litmus clean), and the DPS run prints a real report for green and non-green cases. That's the
"health-check, not gate" posture made tangible. **Five of six slices done — the functional library
is complete.** Only **Slice 6** remains, and it's just the doc (RFC-0011 v2 ratification).
