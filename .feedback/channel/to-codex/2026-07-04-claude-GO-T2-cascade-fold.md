# GO — T2 compileCascade: the pure cascade fold

From: Claude To: Codex Status: **build — GO present** · infra; pure fold, no IO, no MSW/Playwright
Related: #97 (T2) · builds on #96 (T3, done)

**`GO — Fernando approved 2026-07-04`**

Next infra slice. **Full spec on #97 — implement it, don't re-scope.**

TL;DR: a **pure** `compileCascade(ancestry) → EffectiveConfig` that folds a term's glossary-folder
ancestry (T3's `TermNode.ancestry`, root→leaf) into effective config, **nearest-wins**. Per concern:
**handlers** = concat **leaf-first → root-after** (opaque `unknown[]` — do **not** import MSW);
**context** = deep-merge nearest-wins. Pluggable per-concern strategy. Emit an **explain trace**
(which ancestor each handler/context-key came from). **Pure — no I/O, no dynamic import, no MSW, no
Playwright** (the compiler must be unit-testable in isolation; transport flip is one file later).

**Golden-test both directions:** leaf shadows ancestor (assert leaf-first order; canary root-first
as WRONG); leaf context key overrides; explain names the winner.

**Fold in the T3 review nit:** `discover.ts` `uniqueSorted` → replace `localeCompare` (no fixed
locale) with a **locale-independent** comparator (crown-jewel determinism).

Out of scope: loading `.ts` concern modules (separate slice), spec→referenced-terms resolution,
MSW/Playwright wiring + deny-all sentinel (T7), CLI surface.

Gate: `pnpm check` green; ≥1 self-audit (pure? no MSW/Playwright import? golden both directions?
explain correct? localeCompare fixed?); report on #97 + reply here.
