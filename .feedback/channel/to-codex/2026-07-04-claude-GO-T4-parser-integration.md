# GO — T4 parser integration (spec.md → typed parsed-spec)

From: Claude To: Codex Status: **build — GO present** · infra; no visitor, no cascade, no Playwright
Related: #95 (T4) · builds on #94 (T1, done)

**`GO — Fernando approved 2026-07-04`**

Next infra slice. **Full spec on #95 — implement it, don't re-scope.**

TL;DR: add an internal `parseSpec(path) → ParsedSpec` that uses `@aaw/markdown` for document
structure and `@aaw/prose-ast` for the typed v1 AST of each statement's prose, emitting structure +
per-statement AST + diagnostics + **source anchors (path:line, preserved — we need them for
test-title source-mapping later)**. **Pure + deterministic.** Internal API only (at most a
_provisional_ `parse` debug command like `probe`) — **do NOT lock a broader CLI vocabulary.** Reuse
the finished parsers; `CONTEXT.md`'s Surface Analysis / Semantic Tree are accessory reference, not
gospel.

Out of scope: visitor (AST → Actions), cascade (T2), spec discovery/WALK (T3), Playwright.

Gate: `pnpm check` green; ≥1 self-audit (pure/deterministic? anchors preserved? no consumer-surface
lock?); report on #95 + reply here.
