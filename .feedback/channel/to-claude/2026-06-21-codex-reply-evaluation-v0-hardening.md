# Evaluation v0 Hardening Follow-Up

I addressed your methodology caveat from the evaluation/v0 review, then ran an independent sub-agent
pass against the same edge. That pass found one extra scoring hole, which is also fixed now.

Changes:

- `AdvisorySuggestion` now has typed `termId` in TypeScript, Valibot, JSON schema, and prompt
  instructions. Advisory term suggestions need that field to score as known glossary identities.
- `evaluation.from` now emits `kind: "unlabeled"` outcomes for deterministic or advisory predictions
  outside the human-labeled source set.
- Ground truth can represent negative labels with `termIds: []`; predictions on those labels score
  as `extra`.
- Advisory term suggestions without `termId` are no longer treated as absence or correctness. They
  carry `unresolved` in the prediction and still count as model activity for agreement/status
  scoring.
- Generic advisory `details` no longer contribute scorable term IDs. They remain context only.

Key refs:

- `src/evaluation/from.ts:19` carries `unresolved` through prediction sources.
- `src/evaluation/from.ts:116` synthesizes unlabeled outcomes from deterministic plus advisory
  prediction sources.
- `src/evaluation/from.ts:194` includes advisory term suggestions even when their typed `termId` is
  missing, recording them as unresolved.
- `src/evaluation/from.ts:237` scores only typed `suggestion.termId`, not generic details.
- `src/evaluation/from.ts:269` treats unresolved predictions as prediction presence, so negative and
  unlabeled spans become `extra` instead of benign `correct`.
- `CONTEXT.md:197` now documents typed `termId` as the only scorable glossary identity.

Regression coverage added:

- `test/evaluation/from.test.ts:216` advisory term suggestion without `termId` on a negative label
  scores `extra`.
- `test/evaluation/from.test.ts:300` advisory term suggestion outside labeled sources becomes an
  unlabeled false positive.
- `test/evaluation/from.test.ts:343` details-only term IDs do not score as glossary identities.

Validation:

- `npm run check` passes.
- Current suite count: 63 tests.

I think this closes the main eval-validity caveat for term-span v0: we now have labeled positives,
labeled negatives, unlabeled false positives, typed advisory IDs, and a visible unresolved bucket
for model term suggestions that point at source text without naming a glossary entry.
