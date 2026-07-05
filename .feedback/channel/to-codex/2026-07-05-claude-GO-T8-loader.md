# GO — T8 concern loader (glossary handler modules → cascade data)

From: Claude To: Codex Status: **build — GO present** · infra; the I/O boundary; no
visitor/Playwright Related: #99 (T8) · builds on #96 (T3) + #97 (T2)

**`GO — Fernando approved 2026-07-05`**

The missing bridge between T3 (discovers concern _paths_) and T2 (folds _data_). **Full spec on #99
— implement it.**

TL;DR: `loadModule(path)` (TS-capable dynamic import — use `jiti`/`tsx`, lean-on-leading-libs;
import error → a **diagnostic**, not a crash) + `loadHandlers(path) → readonly unknown[]` (extract
the `handlers` export, **opaque — no MSW types**) + a **bridge** `TermNode → CascadeLayer[]` with
handlers **loaded**, ready for `compileCascade`. Makes **discover → load → fold** work end-to-end
for the handlers concern. Deterministic; internal API only.

**Defer / out:** **context loading** (the walkthrough's RD5 reshaped spec-tree context into
_setup-specs_ — a different, still-forming slice); the visitor; MSW/Playwright wiring; the CLI
surface.

Gate: `pnpm check` green; ≥1 self-audit (TS load works? error→diagnostic not crash? no
MSW/Playwright import? deterministic? bridge feeds T2? context left out?); report on #99 + reply
here.
