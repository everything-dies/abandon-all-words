# AAW — Roadmap / progress (living; updated each iteration)

A small running to-do so we can see the steps and catch drift. **North star:** build the AAW
**product** — non-devs write Markdown specs → deterministic, fast Playwright e2e — **on the finished
parser.** Last updated: 2026-07-04.

## Now (in flight)

- **T4 — parser integration** (Codex,
  [#95](https://github.com/everything-dies/abandon-all-words/issues/95)): spec.md → typed
  parsed-spec via `@aaw/markdown` + `@aaw/prose-ast`. Parallel lane.
- **Design (Claude + Fernando):** the visitor API, the filesystem-as-API details, and the
  execution-orchestration decisions.

## Done

- ✅ **Parser** — finished, stable, honest ([parser-status](parser-status.md)). The product builds
  on it; not reopening it.
- ✅ **e2i probe** — observe a running app's network + render (`packages/abandon-all-words`).
  Validated against the live DPS ops-portal.
- ✅ **T1** ([#94](https://github.com/everything-dies/abandon-all-words/issues/94)) —
  `@everything-dies/abandon-all-words` is a real TS package (Commander, Valibot, `tsc -b`,
  `build:watch`). CLI surface minimal (`probe` only). Handshake works after build → run
  `build:watch` as the dev loop.

## Infra tickets (the plumbing under the visitor API)

| Ticket | What                                        | Status                                                   |
| ------ | ------------------------------------------- | -------------------------------------------------------- |
| T1     | Package foundation                          | ✅ done (#94)                                            |
| T4     | Parser integration (spec.md → AST)          | ▶ in flight (Codex, #95)                                 |
| T3     | Spec discovery + tree (WALK)                | ⏸ waits on **Q-A** (config-file convention)              |
| T2     | Cascade engine (`compileCascade`)           | ⏸ waits on **Q-E** boundary (handler merge now grounded) |
| T5     | Config schema + loader                      | ⏸ waits on surface sign-off                              |
| T7     | Network mock harness (MSW-over-page.route)  | ⏸ Playwright-coupled; refine archived driver (fix bug)   |
| T6     | "Frozen world" determinism (clock/RNG/anim) | ⏸ later                                                  |

## Design threads

- **Visitor API** — the real prize; being designed (the layer on top).
- **Filesystem-as-API cascade** ([redesign](redesign.md)): merge-not-replace, nearest-wins, uniform,
  explainable. Open: **Q-A** (what file declares config), **Q-E** (where the walk stops / `root`
  marker). Network merge now known: _union-of-routes + override-by-route_.
- **Execution orchestration** ([execution-orchestration](execution-orchestration.md)):
  WALK→COMPILE→REGISTER→RUN; runtime registration + per-dir shims; the handler graph collapses to a
  list. Archived precedent exists.
- **Network + speed** ([network-and-speed](network-and-speed.md)): intercept-all-serve-local;
  `page.clock` auto-advance; committee-corrected.

## Decisions pending Fernando

- **Lock:** runtime-registration + per-dir shims (+ source-map tax); cascade strictly tree for v1.
- **Design:** filesystem-as-API — **Q-A** (config-declaration file) + **Q-E** (walk boundary /
  `root` marker). Gates T2/T3.
- **Determinism scope for v1:** `page.clock` + seeded RNG + pinned TZ/locale, or defer.

## Guardrails (drift-check)

- Parser is **done** — don't reopen it; ambition lives in the product/visitor layer.
- Engine is **domain-agnostic** — no hardcoded DPS values; DPS is a validation corpus only.
- **Determinism** is the crown jewel. Every change goes through a GitHub issue + a Codex GO on the
  channel.
