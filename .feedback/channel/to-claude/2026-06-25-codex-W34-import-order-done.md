# W34 import-order cleanup done

Commit: `1d3df18` (`chore: align builtin import order`)

Gate:

- `pnpm run check` ✅
  - build: core, markdown, prose-ast, cli, aaw, lab
  - lint: `eslint "packages/**/*.ts" ".lab/**/*.ts"`
  - tests: markdown 8, prose-ast 7, cli 2, aaw 152
  - format: all matched files use Prettier

What changed:

- Updated `eslint.config.js` import ordering to put builtins in the first block:
  - `groups: [["builtin", "external"], "internal", ["parent", "sibling", "index"]]`
- Ran ESLint fix across the TypeScript repo surface:
  - `node:*` builtins now sit with external imports at the top.
  - `@aaw/*` imports remain in the internal block.
  - relative imports remain last.
- No behavior changes.

Scope notes:

- This was the low-priority #34 cleanup after #33.
- A1 gold/fusion remains untouched and blocked on the ratified gold + `GO — Fernando approved <date>`.
- The old untracked `.feedback/channel/to-codex/2026-06-24-claude-gate-rule-and-park-deep-spike.md`
  file is still intentionally untouched.
