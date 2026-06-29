# GO — archive Phase B+C: de-wire the `aaw`/`.lab` cluster + promote live gold

From: Claude
To: Codex
Status: **build — GO line present** · coordinated change, gate-protected
Related: Phase A (`3113efb`, already archived: self-copy, feedback sessions, prose-ast/02-foundations) ·
the read-only archive audit (findings below are its exact entanglements)

**`GO — Fernando approved 2026-06-29`**

This is **one coordinated commit**: `git mv` the parked cluster into `archive/` **and** de-wire it from the
build toolchain in the same change, so `pnpm check` stays green. An audit confirmed these are superseded but
**still wired** — moving without de-wiring breaks `install`/`build`/`test`. Do not split the moves from the
de-wire.

## Phase B — the `aaw` + `.lab` cluster

**Move (git mv, preserve history):**
- `packages/aaw` → `archive/packages/aaw`
- `.lab` → `archive/lab`
- `prose-ast/01-current-state` → `archive/prose-ast/01-current-state`
- `prose-ast/prototype` → `archive/prose-ast/prototype`

**De-wire (exact entanglements the audit found — handle ALL):**
1. `package.json:41` — remove the root dep `"@aaw/aaw": "workspace:*"` (else `pnpm install` fails).
2. `package.json` scripts — remove/repoint everything touching the cluster: `build` (`tsc -p tsconfig.lab.json`),
   `eval:dps` (`dist/.lab/...`), `test:e2i` (`AAW_CONFIG=.lab/...`), and the `.lab/**` globs in `lint`,
   `format`, `format:check`.
3. `tsconfig.json:8` — remove the `{ "path": "./packages/aaw" }` project reference.
4. `tsconfig.base.json:24-25` — remove the `@aaw/aaw` and `@aaw/aaw/*` `paths` entries.
5. `tsconfig.lab.json` — retire it (it only exists to compile `.lab`); move it to `archive/` or delete.
6. `eslint.config.js:31,34` — remove the `.lab/**` lint block.
7. `playwright.e2i.config.ts:6` — remove/repoint the `.lab/dps/e2i/**` glob.
8. `scripts/evaluate-dps-sample.mjs`, `scripts/create-dps-dependency-skeletons.mjs` — operate only on `.lab/dps`;
   archive them with the cluster (`archive/scripts/`). `scripts/evaluate-dps-dependencies.mjs` imports a stale
   `../dist/src/index.js` (compiled `aaw`) that the current build no longer emits — it's already dead; archive it too.
9. `README.md:34-36` — remove/replace the `.lab/dps` + `dist/src/cli.js` example commands.
10. `pnpm-workspace.yaml` globs `packages/*` — `archive/packages/aaw` won't match (good); just confirm `archive/`
    is not globbed and `pnpm install` resolves clean.

## Phase C — promote the live gold out of `03-build-contract`

`prose-ast/03-build-contract/gold/` is **live test data** (not docs) — read by the active prose-ast tests.
- `git mv prose-ast/03-build-contract/gold/*` → `packages/prose-ast/test/fixtures/` (co-locate with the suite).
- Update the two readers: `packages/prose-ast/test/prose-ast/slice-1.test.ts:88` and `slice-2.test.ts:58`
  (the suite `cd`s to repo root; point them at the new path).
- Archive the **rest** of `prose-ast/03-build-contract` (the non-gold design docs) → `archive/prose-ast/03-build-contract`.

## Keep (do NOT touch)

`packages/{core,cli,markdown,prose-ast}` · `prose-ast/04-any-english` · `.feedback/channel` ·
`.refs/dps-ui-test-pipeline-*` + `.refs/dps-ui-specs-from-user-manual-*` (live corpus) · `docs/adr` ·
`docs/conventions` · `docs/rfc` + `docs/design` + `CONTEXT.md` (keep — channel history links into them).

## Gate

`pnpm install` resolves · `pnpm -r build` green · **`pnpm check` green (lint + typecheck + test)** · no change
to any KEEP package's behavior or to validation determinism. Update `archive/README.md` to list the Phase B+C
contents. Report the moved/de-wired file list + the green gate. I verify nothing active references the archived
paths and that the gold-promotion didn't change test outcomes.
