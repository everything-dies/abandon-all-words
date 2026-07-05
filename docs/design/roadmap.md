# AAW — Roadmap / progress (living; updated each iteration)

A small running to-do so we can see the steps and catch drift. **North star:** build the AAW
**product** — non-devs write Markdown specs → deterministic, fast Playwright e2e — **on the finished
parser.** Last updated: 2026-07-04.

## Now (in flight)

- **Design (Claude + Fernando): the visitor API — active.** The contract: parsed statement → matched
  dialect pattern → resolved terms → folded config → effect/state transition.
- **Codex: T8** ([#99](https://github.com/everything-dies/abandon-all-words/issues/99)) — the
  loader: T3 paths → loaded glossary handler modules → data for the T2 cascade (TS-capable; context
  deferred). The one clean infra brick that's design-independent; the rest (T5/T7/T6) waits behind
  the API design.

## Done

- ✅ **Parser** — finished, stable, honest ([parser-status](parser-status.md)). The product builds
  on it; not reopening it.
- ✅ **e2i probe** — observe a running app's network + render (`packages/abandon-all-words`).
  Validated against the live DPS ops-portal.
- ✅ **T1** ([#94](https://github.com/everything-dies/abandon-all-words/issues/94)) —
  `@everything-dies/abandon-all-words` is a real TS package (Commander, Valibot, `tsc -b`,
  `build:watch`). CLI surface minimal (`probe` only). Handshake works after build → run
  `build:watch` as the dev loop.
- ✅ **T4** ([#95](https://github.com/everything-dies/abandon-all-words/issues/95)) — internal
  `parseSpec(path) → ParsedSpec`: markdown structure + per-statement typed v1 AST + diagnostics +
  source anchors. Pure/deterministic (verified independently), anchors preserved. On main.
- ✅ **T3** ([#96](https://github.com/everything-dies/abandon-all-words/issues/96)) —
  `discover(root, globs?) → DiscoveredTree`: glob-discovers the spec + glossary term-trees; per-term
  ancestry + concern-entry paths (flat + foldered); boundary-safe; pure/deterministic (verified). On
  main. _Follow-up: `localeCompare` → locale-independent sort (fold into T2)._

## Infra tickets (the plumbing under the visitor API)

| Ticket | What                                        | Status                                                 |
| ------ | ------------------------------------------- | ------------------------------------------------------ |
| T1     | Package foundation                          | ✅ done (#94)                                          |
| T4     | Parser integration (spec.md → AST)          | ✅ done (#95)                                          |
| T3     | Spec discovery + tree (WALK)                | ✅ done (#96)                                          |
| T2     | Cascade engine (`compileCascade`)           | ✅ done (#97)                                          |
| T8     | Concern loader (paths → loaded handlers)    | ▶ in flight (Codex, #99)                               |
| T5     | Config schema + loader                      | ⏸ waits on surface sign-off                            |
| T7     | Network mock harness (MSW-over-page.route)  | ⏸ Playwright-coupled; refine archived driver (fix bug) |
| T6     | "Frozen world" determinism (clock/RNG/anim) | ⏸ later                                                |

## Design threads

- **Visitor API** — the real prize; being designed (the layer on top).
- **Filesystem-as-API cascade** ([redesign](redesign.md)): merge-not-replace, nearest-wins,
  explainable. **Resolved (Q-A/Q-E, 2026-07-04):** glob-declared per-term folders; invocation-root
  boundary; the cascade runs over the glossary folder depth; a test pulls referenced terms + their
  folder-ancestor inheritance. Network merge = union-of-routes + override-by-route.
- **Execution orchestration** ([execution-orchestration](execution-orchestration.md)):
  WALK→COMPILE→REGISTER→RUN; runtime registration + per-dir shims; the handler graph collapses to a
  list. Archived precedent exists.
- **Network + speed** ([network-and-speed](network-and-speed.md)): intercept-all-serve-local;
  `page.clock` auto-advance; committee-corrected.

## Decisions pending Fernando

- **Lock:** runtime-registration + per-dir shims (+ source-map tax); cascade strictly tree for v1.
- ✅ **Resolved:** filesystem-as-API (Q-A glob per-term folders; Q-E invocation-root; folder-depth
  cascade over the glossary tree).
- **Determinism scope for v1:** `page.clock` + seeded RNG + pinned TZ/locale, or defer.

## Guardrails (drift-check)

- Parser is **done** — don't reopen it; ambition lives in the product/visitor layer.
- Engine is **domain-agnostic** — no hardcoded DPS values; DPS is a validation corpus only.
- **The consumer owns its files** — specs, the glossary/config tree, and run outputs live in the
  consumer repo (`dps-meets-aaw`); AAW is **stateless tooling** operating on a supplied root (cf.
  `e2i-out`).
- **Determinism** is the crown jewel. Every change goes through a GitHub issue + a Codex GO on the
  channel.
