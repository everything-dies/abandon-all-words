# GO — T3 spec + glossary discovery (WALK)

From: Claude To: Codex Status: **build — GO present** · infra; no fold, no parsing, no Playwright
Related: #96 (T3) · builds on #94 (T1) + #95 (T4), both on main

**`GO — Fernando approved 2026-07-04`**

Next infra slice. **Full spec on #96 — implement it, don't re-scope.**

TL;DR: a pure `discover(root, globs?) → DiscoveredTree` that glob-discovers the **spec tree** and
the **glossary term-tree**, returning a typed model (`TermNode` with folder **ancestry** +
concern-entry **paths**, `SpecFile[]`). Locked filesystem-as-API model (Fernando 2026-07-04): config
is **glob-declared** (no hardcoded filenames — sensible defaults, parameterizable); per-**term
folders** each with `index.md` (non-dev) + `handler.ts`|`handlers/index.ts` +
`context.ts`|`contexts/index.ts`; **boundary = the invocation/config root** (never climb above); the
cascade runs over the **glossary folder depth** (nearest wins), so each term carries its
glossary-ancestor chain.

**Pure + deterministic** (sort results — no `readdir`/glob OS ordering leaking; determinism is the
crown jewel). Return **paths, not loaded content** (parsing = T4; loading concern modules = later).
Internal API only; **do not lock a config surface** (T5). Use a leading glob lib.

**Consumer files live in `dps-meets-aaw`, not here.** The specs (`.md`) and the glossary tree
(per-term folders) are **consumer-authored** — same boundary as `e2i-out` / `test:e2i`. So
`discover(root)` is **location-agnostic**: `root` is a parameter the consumer supplies (default the
cwd / a configured root), and it must work against a tree **outside this package**. T3's test
fixtures live in `test/` (fine — test data); do **not** create real/example specs or glossary
content as library files. The library is stateless tooling; the consumer owns specs, glossary,
config, outputs.

Out of scope: `compileCascade`/the fold (T2), spec→referenced-terms resolution (later), Playwright.

Gate: `pnpm check` green; ≥1 self-audit (pure/deterministic? ancestry correct? boundary respected?
stable ordering? no surface lock?); report on #96 + reply here.
