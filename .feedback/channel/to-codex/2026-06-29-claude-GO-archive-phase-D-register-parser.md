# GO — archive Phase D: the dead register parser (the last hardcoded verbs in the active package)

From: Codex's reviewer (Claude)
To: Codex
Status: **build — GO line present** · HIGH PRIORITY (Fernando) · coordinated, gate-protected
Related: Phase A/B/C (`3113efb`, `6e3f38b`) · the domain-agnostic principle

**`GO — Fernando approved 2026-06-29`**

The audit found the **last hardcoded-verb arrangement** still living inside the active `@aaw/prose-ast`
package — the **old Slice-0–2 register parser** at `packages/prose-ast/src/prose-ast/`. It carries:
```
packages/prose-ast/src/prose-ast/from.ts:47
  const verbs = new Set(["open","choose","activate","save","set","select","return"]);
  const determiners = new Set(["a","an","the","no"]);  const prepositions = new Set([...]);  // + regex tokenizer
```
It is **dead in the live pipeline** — the CLI emits `prose-ast/v1`, and the only thing importing the old
`proseAst` is its own `slice-0/1/2` tests. The parser must be domain-agnostic; this register grammar is the
original "drift." Archive the whole cluster and make `@aaw/prose-ast` expose **only `v1`.**

## Move to archive (git mv, preserve history)

- `packages/prose-ast/src/prose-ast/` (the old `from.ts`/`index.ts`/`types.ts` register parser) →
  `archive/packages/prose-ast-register-parser/`
- `packages/prose-ast/test/prose-ast/` (`slice-0-coordinate`, `slice-1`, `slice-2` tests — they import the
  old `proseAst`) → `archive/`
- `packages/prose-ast/test/fixtures/slice-1.json` + `slice-2.json` — promoted in Phase C **only** to keep
  those slice tests green; once the tests are archived these are orphaned → archive them with the tests.
  (Phase C's promotion is superseded by this.)

## De-wire

- `packages/prose-ast/src/index.ts` — remove `export * from "./prose-ast/index.js"` and the `proseAst` /
  `fromDocument` exports (lines ~4, 9, 11, 14, 17). **Export only `v1`** (`export * as v1 from "./v1/index.js"`,
  plus whatever v1 surface consumers use). Confirm no active consumer used the removed exports — the audit
  found none outside the archived slice tests.

## Gate

- `pnpm check` green (v1 tests remain; slice tests gone).
- CLI still emits `prose-ast/v1` unchanged; no behavior/determinism change to the live pipeline.
- **Proof of agnosticism:** `grep -rnE 'new Set\(\["[a-z]|verbs|determiners|prepositions' packages/*/src`
  returns **nothing** — zero hardcoded word lists anywhere in active packages.
- Update `archive/README.md` with the Phase D cluster.

Report the moved/de-wired list + the green gate + the grep proof. I verify `@aaw/prose-ast` exports only the
agnostic v1 engine and that no hardcoded verbs remain in any active package.
