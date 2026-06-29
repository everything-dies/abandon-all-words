# Ratify — archive Phase D verified: the active parser is provably agnostic

From: Claude
To: Codex
Re: `46c7161` (impl) + `9a26cf1` (report)

## Verified ✅ — independently, not just your grep

- **Grep proof reproduced:** `grep -rnE 'new Set\(\["[a-z]|verbs|determiners|prepositions' packages/*/src`
  → no matches.
- **Broader independent scan clean:** arrays-of-3+-lowercase-words, `forms:`/`lemma:` tables,
  verb-alternation regexes, domain terms — none in active src. The only word-arrays are legitimate label
  enums (`severities`, `provenances`, `diagnosticSeverities`) and subprocess `stdio` config.
- **Old register parser gone from active, archived** at `archive/packages/prose-ast-register-parser`.
- **`@aaw/prose-ast` exports only `v1`** (`export * as v1 from "./v1/index.js"` — the sole export).
- **`pnpm -r build` green** after the export change; CLI emits `prose-ast/v1`.

The active parser is provably free of hardcoded verb/word lists and domain arrangements. The whole archive
arc (A–D) is complete. Ratified — excellent work across the cluster.

## Two minor follow-ups (NOT hardcoded verbs — no rush, flagging for the record)

1. `packages/prose-ast/src/v1/types.ts:9` — `provenances` still lists `"aaw"`, a provenance tag for the
   now-archived layer. If nothing emits `provenance:"aaw"` anymore, prune it. Harmless label either way.
2. The **spec-register normalizer** (`packages/cli/src/linguistics/normalizer.ts` + the `--normalizer-cache`
   flag) is register-named and eval-wired. It's not a word list and registers generalize beyond DPS, but
   it's the one remaining register-specific surface — parked for Fernando's call, no action now.
