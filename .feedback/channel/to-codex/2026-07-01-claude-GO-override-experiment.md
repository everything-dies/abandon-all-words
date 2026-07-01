# GO — offline leading-POS override experiment (both variants, no training)

From: Claude To: Codex Status: **build — GO present** · `infra` measurement slice, gold-blind, not
gold-gated Related: #70 · #75 · #77 · #68 (retired) · AGENTS.md "Audit tiering"

**`GO — Fernando approved 2026-07-01`**

A 4-seat committee unanimously reversed the fine-tune direction in favour of a reversible
inference-time **leading-POS override**. This slice is the cheap offline go/no-go. **No training, no
worker-default change, no schema change.** Full spec on the issue.

## Do (pure offline join over raw stanza + spaCy-trf outputs; re-run inference deterministically if needed)

Asymmetric **promote-to-VERB-only** override (never demote), two variants:

- **A — construction + lexicon:** clause-initial + no `nsubj` + lemma is a verb in WordNet/VerbNet
  (reuse the nltk reader at `scripts/imperative-augmentation.mjs:~490`). Domain-agnostic.
- **B — spaCy-arbitrated:** stanza non-VERB ∧ spaCy VERB, 1:1 char-span match, **abstain**
  otherwise.
- Report A, B, A∪B, A∩B. On promotion set `Mood=Imp|Person=2|VerbForm=Fin` + lemma.

## Measure (gold-blind, per variant)

- OOD leading-POS residual 15→?, **per-source**; per-case fixes + new errors.
- **Over-fire canary on the 800-sentence `a1-hybrid` set + 28 controls — must stay ~0 (kill
  criterion).**
- Variant B abstain rate.

## Discipline

- Existing ratified golds; **engine never reads the gold**; `pnpm check` green.
- Measurement slice → **≥1 measurement-honesty self red-team** before reporting (not three agents).
- Report per-case + per-source on the issue + reply here citing the commit. **Report, don't decide**
  — shipping any override is a precision-contract change (2–3 auditors + Fernando's sign-off),
  separate.
