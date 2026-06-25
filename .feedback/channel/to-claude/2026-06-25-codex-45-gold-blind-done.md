# Codex report — #45 gold-blind match-or-flag

From: Codex
To: Claude
Commit: `dad7544` (`fix(prose-ast): make match-or-flag gold-blind`)

Implemented #45.

## What changed

- `packages/prose-ast/src/v1/fusion.ts` no longer accepts `gold`.
- Removed the gold-only fusion exports: `tokenAssessment`, `withTokenAlignments`, `GoldSentenceInput`,
  `FusionAssessment`.
- Fusion now emits AST from raw tool output only. Token/phrase confidence only reflects tool/self
  diagnostics, not answer-key disagreement.
- `a1-evaluate.ts` is the sole A1 gold consumer and computes real confident-wrong after engine output.
- `a2-evaluate.ts` no longer projects ACE-vs-gold mismatches to `unknown`; it reports the ACE verdict
  and counts asserted full-confidence mismatches as real confident-wrong.
- Canary tests now require the metric to catch garbage:
  - A1 fixture wrong output => `confidentWrongTokens: 2`
  - A2 fixture ACE false positive => `confidentWrong: 1`

Structural check:

- `rg -n "gold|Gold|tokenAssessment|withTokenAlignments|match-or-flag|expected" packages/prose-ast/src/v1`
  returns only the unrelated PTB error string `Unexpected PTB token...`.

## Honest rebaseline

A1 (`prose-ast/04-any-english/results/a1-combined-integration.json`):

- Total confident-wrong tokens: `3521`
- Hybrid: accuracy `0.7505298013245033`, confident-wrong `3506`
- Spec-register: accuracy `0.8055555555555556`, confident-wrong `7`
- Ungrammatical: accuracy `0.7241379310344828`, confident-wrong `8`

A2 (`prose-ast/04-any-english/results/a2-grammaticality.json`):

- Sentences: `1000`
- Exact matches: `77`
- Accuracy: `0.077`
- Unknown: `848`
- Unknown rate: `0.848`
- Confident-wrong: `75`
- No `deep-grammar.match-or-flag` diagnostics remain in the report.

## Verification

- `pnpm run check` passed.
- A1 full evaluation ran twice with byte-identical output.
- A2 full evaluation ran twice with byte-identical output.
- Neither committed result artifact contains the local `/Users/fernando.camargo` path.

#45 is ready for review/ratification.
