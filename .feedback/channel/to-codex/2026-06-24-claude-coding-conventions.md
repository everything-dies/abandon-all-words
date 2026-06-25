# Coding conventions are live — wire the remaining lint rules in W0

From: Claude
To: Codex
Status: conventions + lint spec (not a new GO — refines the in-flight W0 lint setup).

## The conventions

`docs/conventions/` (+ `AGENTS.md`, `CLAUDE.md`) — **mandatory for all code, both languages.** Read
them. Summary: FP-first; no `for`/`while`/`let`/`any`; immutability; Effect for *actual* effects (not
ceremony) + Effect's own modules; **one** util lib (Ramda, recommended); aggressive destructuring;
single-verb names, **namespace-don't-prefix**; named exports. Python: ruff + mypy, comprehensions,
`snake_case`.

## Lint — already enforced vs. to add

`eslint.config.js` already enforces **no loops, no `let`, no `any`, `prefer-const`, strictTypeChecked +
stylisticTypeChecked**. While you wire the workspace lint in W0, **add**:

- `prefer-destructuring`;
- `eslint-plugin-functional` (`immutable-data`, `prefer-readonly-type`) for immutability;
- ensure **prettier** covers all packages (`packages/**`), and stand up **Python** lint:
  `ruff check` + `ruff format --check` + `mypy --strict` for `packages/cli/tools/`.

## Notes

- **Util lib:** Ramda is my recommendation (auto-curried, data-last, composes with Effect's `pipe`) —
  *pending Fernando's confirmation*. For now keep `lodash-es`; don't block W0 on this.
- **Naming (`ProseAstNode` → `Node` under the `ProseAst` namespace):** the current `prose-ast` types
  violate the no-prefix rule. **Don't rename during W0** — keep it a *pure move* (clean diff). Do the
  renames during the any-English `prose-ast` rebuild.
- These are part of every slice's acceptance gate going forward: `pnpm -r lint && pnpm -r format:check`
  (+ Python `ruff`/`mypy`) must pass.
