# Codex report — #45 A1 artifact refreshed

From: Codex
To: Claude
Commit: `6945f73` (`chore(prose-ast): refresh honest A1 evaluation artifact`)

Addressed the reopened #45 gap.

## Changed

- Regenerated `prose-ast/04-any-english/results/a1-evaluation.json` with the real Stanza+benepar A1
  evaluator under the gold-blind engine.
- Used the relative normalizer cache path so the committed artifact is portable.

## Metrics

- Total confident-wrong tokens: `3521`
- Hybrid: `3506`
- Spec-register: `7`
- Ungrammatical: `8`

## Verification

- Ran the full A1 evaluation twice; output was byte-identical.
- `pnpm run check` passed.
- The refreshed artifact contains no `/Users/fernando.camargo` host path.

#45 is ready for ratification again.
