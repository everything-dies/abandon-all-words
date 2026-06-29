# W0 — pnpm workspace layout (DRAFT for Codex to execute; Fernando gated pnpm + first)

> Establish a pnpm monorepo **before** the any-English build (A0+), so the new prose-ast library +
> ephemeral CLI land in clean packages and the legacy AAW interpreter becomes a proper consumer.
> Fernando gated: **pnpm workspaces**, **restructure first**. Claude designs the boundaries; Codex
> executes; nothing deleted — code _moves_.

## Packages & dependency direction (a strict DAG)

```
core  ←  markdown  ←  prose-ast  ←  ┬─ cli
```

| Package              | Contains (from today's `src/`)                                                                      | Role                                                                   |
| -------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **`@aaw/core`**      | `schema/`, `source/`                                                                                | shared data + source primitives                                        |
| **`@aaw/markdown`**  | `surface/`, `tree/`                                                                                 | the Markdown layer + the **coordinate seam** (sectionize, textMap)     |
| **`@aaw/prose-ast`** | `prose-ast/`                                                                                        | the deep-AST library (schema + fusion engine) — the standalone product |
| **`@aaw/cli`**       | a new CLI + the **container** (Dockerfile) + Python tools (`tools/linguistics/`: spaCy/benepar/ERG) | the ephemeral CI-batch runner                                          |

Archived: the legacy `@aaw/aaw` human-spec interpreter lives under `archive/packages/aaw/` and is no
longer an active workspace package.

**Rule:** dependencies only point left→right (cli → prose-ast → markdown → core). No cycles. Each
package has its own `package.json`, `tsconfig` (project references), build, and tests.

## Naming alias vs. publish scope (npm)

Two distinct things, deliberately kept separate:

- **Authoring alias = `@aaw/*`** (already wired in W0). It's the short, absolute import alias
  Fernando wants: write `@aaw/markdown/tree/sectionize`, never `../../markdown/tree/sectionize`.
  This is the workspace package `name` + the `tsconfig` `paths` alias.
- **npm publish identity = the `@everything-dies/*` scope** (registry:
  `@everything-dies/abandon-all-words`). We stay **publish-ready**, but **do not rename now** — W0
  stays `@aaw/*` and green. At release, `@aaw/*` maps to `@everything-dies/*`: rename each
  `package.json` `name` + rewrite emitted specifiers (`tsc-alias` / bundler) so published artifacts
  resolve under `@everything-dies/*` without the alias. That's a release-pipeline concern, built
  when we wire publishing — not a W0 task.

## Mechanics (Codex's lane)

- `pnpm-workspace.yaml` (`packages/*`); root holds shared dev tooling (eslint/prettier/tsconfig
  base).
- TypeScript **project references** for incremental builds across packages.
- Split the monolithic `src/index.ts` barrel into per-package entry points; fix imports to the new
  package names (the big mechanical change). The current single package
  `@everything-dies/abandon-all-words` is retired in favour of the scoped `@aaw/*` packages.
- Move, don't rewrite: this slice is purely structural; behaviour and tests unchanged.

## Gate (W0 done when…)

- `pnpm install` + `pnpm -r build` + `pnpm -r test` + lint + format all pass.
- **The existing test suite passes unchanged** (165 tests; behaviour identical — this is a move).
- The dependency DAG holds (no cycles; aaw imports prose-ast, not vice-versa) — enforce via a lint
  rule or `tsconfig` references.

## After W0

A0 (the container skeleton) lands in **`packages/cli`** (+ the stub AST built via `@aaw/prose-ast`),
and A1+ grow `@aaw/prose-ast`. The deterministic register parser (`src/prose-ast` Slices 0–2) was
later superseded by the any-English engine and archived under
`archive/packages/prose-ast-register-parser/`.
