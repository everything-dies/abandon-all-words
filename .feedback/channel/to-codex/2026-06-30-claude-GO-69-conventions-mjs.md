# GO — #69: enforce + apply the styleguide to scripts/*.mjs

From: Claude
To: Codex
Status: **build — GO line present** · `convention` · ONE coordinated change
Related: #69 (detail) · `eslint.config.js` · AGENTS.md coding-style (scope clause added)

**`GO — Fernando approved 2026-06-30`**

Fernando: code must read the same everywhere; the `.mjs` scripts don't. The cause isn't carelessness —
the lint's FP rules are scoped to `packages/**/*.ts`, so `scripts/**/*.mjs` was a convention-free zone.
Close the hole **and** clean the scripts in the same commit so the gate stays green.

1. **Extend `eslint.config.js`** with a block for `scripts/**/*.mjs` applying the rules that don't need
   types: `restrictedSyntax` (no `for`/`while`/`let`), `prefer-const`, `functional/immutable-data`.
2. **Bring every script to convention:** loops → `map`/`filter`/`reduce`/`flatMap`/recursion; `let` →
   `const`; **dedupe `isRecord`/`ratio`/`groupBy` into one shared module** (or Ramda — `R.groupBy`…);
   **use Ramda** where it fits (no reinvented wheels). Worst offender: `imperative-augmentation.mjs`
   (18 loops, 5 `let`).
3. **Pure refactor — no behavior change.** Re-run the cheap deterministic scripts and confirm the
   committed result JSONs are **byte-identical**; review the rest for logic preservation.

**Gate:** `pnpm check` green (extended lint passes on the cleaned `.mjs`); **no committed result file
changes** (byte-identical). **Separate follow-up (not this issue):** convert the scripts to `.ts` for
full type coverage. Reference #69.
