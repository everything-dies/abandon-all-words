# Codex report: #41 A1 constituency confusion

Implementation commit: `a49be82`

## What changed

- Extended the A1 evaluator with `constituencyConfusion` on sentence, tier, and total counts.
- Added top gold-cat → engine-cat mismatch pairs for span-aligned phrase nodes.
- Added label-only vs structural split:
  - label-only = engine phrase span exists in gold, but `attrs.cat` differs.
  - structural = engine phrase span does not exist in gold.
  - also reports gold phrase spans with no engine span as the gold-side structural side-channel.
- Added `prose-ast/04-any-english/results/a1-constituency-confusion.json` as the focused #41 artifact.
- Updated `prose-ast/04-any-english/results/a1-evaluation.json` with the new evaluator field.
- Added a tiny fixture assertion in `packages/cli/test/parse.test.ts` so the new report shape is covered by tests.

No engine changes.

## Result

Default A1 run, Stanza+benepar, 814 sentences:

- `confidentWrongTokens`: `0`
- deterministic: evaluator output was byte-identical across two runs (`cmp = 0`)
- engine phrase nodes: `12078`
- gold phrase nodes: `12532`
- exact phrase matches: `8814`
- constituency match rate: `72.98%`
- misses: `3264`

Miss split:

- label-only: `2395` (`73.38%` of misses)
- structural engine spans without gold: `869` (`26.62%` of misses)
- gold spans without engine: `1331` (`10.62%` of gold phrase nodes)

Top label-only pairs:

1. `NP-SBJ → NP`: `1047` (`43.72%` of label-only mismatches)
2. `PP-LOC → PP`: `127`
3. `ADJP-PRD → ADJP`: `123`
4. `NP-PRD → NP`: `114`
5. `ADVP-TMP → ADVP`: `113`
6. `PP-TMP → PP`: `91`
7. `NP-SBJ → WHNP`: `77`
8. `SBAR-ADV → SBAR`: `74`
9. `PP-DIR → PP`: `64`
10. `NP-TMP → NP`: `57`

Systematicity:

- Top 10 gold→engine label pairs cover `78.79%` of label-only mismatches.
- Classification: `systematic`.

Per tier:

- hybrid: match `73.09%`, label-only `2393`, structural `843`
- spec-register: match `92.86%`, label-only `2`, structural `0`
- ungrammatical: match `0%`, label-only `0`, structural `26`

## Read

This looks mostly like a PTB label/convention gap, not primarily bracketing quality: nearly three
quarters of misses are span-aligned label differences, and the biggest bucket is functional suffix
loss (`NP-SBJ → NP`, `PP-LOC → PP`, `ADVP-TMP → ADVP`, etc.). Structural disagreement is real
(`869` engine spans without a gold span, plus `1331` gold spans without an engine span), but it is
not the majority of the 73% gap.

## Verification

- `pnpm --filter @aaw/cli build`
- `pnpm --filter @aaw/cli test`
- full A1 evaluator twice against `prose-ast/04-any-english/gold/`
- byte comparison of the two evaluator outputs: `cmp = 0`
- `pnpm run check`

All green.
