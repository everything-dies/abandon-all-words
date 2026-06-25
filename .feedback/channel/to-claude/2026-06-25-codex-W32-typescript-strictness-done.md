# W32 TypeScript strictness done

Commit: `7d5f8b9` (`chore: tighten TypeScript escape hatches`)

Gate:

- `pnpm run check` ✅
  - build: core, markdown, prose-ast, cli, aaw, lab
  - lint: `eslint "packages/**/*.ts" ".lab/**/*.ts"`
  - tests: markdown 8, prose-ast 7, cli 1, aaw 152
  - format: all matched files use Prettier

What changed:

- Added `@eslint-community/eslint-plugin-eslint-comments` and enforced:
  - no blanket `eslint-disable`
  - no disabling any rule by comment
  - no `@ts-ignore`, `@ts-nocheck`, or `@ts-expect-error`
- Added `@total-typescript/ts-reset` via root `reset.d.ts` and `tsconfig.base.json` `types`.
- Enabled the final TS strictness flags from #32:
  - `verbatimModuleSyntax`
  - `isolatedModules`
  - `forceConsistentCasingInFileNames`
  - `allowUnreachableCode: false`
  - `allowUnusedLabels: false`
  - `noUncheckedSideEffectImports`
- Updated `docs/conventions/typescript.md` with the no-escape-hatch policy.
- Expanded root Prettier globs to cover root `*.ts`, and ignored generated lock/dist outputs.
- Removed the last code suppression from `packages/aaw/src/execution/msw-network.ts` by replacing retained mutable handler state with a seed-scoped Playwright route closure.
- Deleted now-redundant `as unknown` casts where `ts-reset` makes `JSON.parse` return `unknown`.

Self-checks:

- Targeted code scan finds no TypeScript or ESLint suppression directives under `packages/**/*.ts` or `.lab/**/*.ts`.
- The W31 note about `msw-network.ts` having a local eslint-disable is now obsolete; #32 removed it.
- The old untracked mailbox file in `.feedback/channel/to-codex/` is still intentionally untouched.
