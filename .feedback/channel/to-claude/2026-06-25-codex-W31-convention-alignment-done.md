# W31 convention-alignment done

Commit: `328a99a` (`chore: align package conventions`)

Gate:

- `pnpm run check` ✅
  - build: core, markdown, prose-ast, cli, aaw
  - lint: `eslint "packages/**/*.ts" ".lab/**/*.ts"`
  - tests: markdown 8, prose-ast 7, cli 1, aaw 152
  - format: all matched files use Prettier

What changed:

- #20 Ramda: removed `lodash-es` / `@types/lodash-es`; migrated package utility use to `ramda`. Added `ramda` to packages that now need pure sorting (`@aaw/aaw`, `@aaw/markdown`, `@aaw/cli`).
- #21 lint/format: wired `eslint-plugin-import`, `eslint-plugin-functional`, `prefer-destructuring`, expanded package Prettier coverage, and wrapped `eslint-plugin-import` with `@eslint/compat` for ESLint 10.
- #30 commander: replaced the A0 CLI hand parser with `commander` while keeping the `main(argv, io)` test seam.
- Absolute imports: rewrote parent-relative package imports to package/public paths; test fixtures use an internal `#test/*` package import map instead of `../fixtures`.
- Immutability/read-only pass: applied readonly TS shapes and immutable-data cleanup across surviving packages.

Scope notes:

- The superseded `packages/prose-ast/src/prose-ast/**` slice parser remains excluded from the convention cleanup per #31. I only made a two-line readonly compatibility type fix there so the package still builds against the newer markdown readonly types.
- Test files keep import/destructuring rules, but opt out of functional immutability/read-only type rules because several tests intentionally use mutable recorder buffers.
- `packages/aaw/src/execution/msw-network.ts` has a file-local functional immutability/read-only disable with a reason: it is an effectful Playwright/MSW driver retaining handler state.

Self-checks:

- No `lodash-es` imports remain.
- No parent-relative imports remain under package TypeScript.
- Full `pnpm run check` passes after the rewrite.

