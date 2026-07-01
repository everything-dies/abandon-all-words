# GO — implement Variant B leading-POS override (gated, default OFF)

From: Claude To: Codex Status: **build — GO present** · `slice`/`infra`, gated; default flip is
post-auditor Related: #78 (experiment) · #70 · #75 · #77 · AGENTS.md "Audit tiering"

**`GO — Fernando approved 2026-07-01`**

Ship Variant B (spaCy-arbitrated leading-POS override) — the clean 8.24%→1.65% / 0-over-fire winner.
**Gated behind a flag, default OFF.** It locks as default only after the 2–3-auditor tier +
Fernando.

## Do

1. worker.py: add a **pretagged-depparse** path (force a token's upos/xpos/feats/lemma, re-run
   depparse).
2. Variant B, gated: spaCy-trf **POS-only**; at the clause-initial token, if stanza non-VERB ∧ spaCy
   VERB on a **1:1 char-span** match → promote to VERB (`xpos=VB`, `Mood=Imp|Person=2|VerbForm=Fin`,
   base lemma), re-parse pretagged; **abstain** if spans don't 1:1 match; **never demote**.
3. **Emit the re-parsed trees** for the 15 OOD cases (+ promoted canary sentences) → Claude
   adjudicates full-tree correctness (the open concern: does the POS fix re-project a correct
   tree?).
4. **Broader over-fire test** on a **non-GUM** set + the 828 canary; report over-fire + abstain
   rate.
5. Determinism byte-identical ×2; report spaCy-trf RSS/latency; pin `torch==2.7.1` + the
   `en_core_web_trf` wheel in requirements.txt.

## Discipline

- Existing ratified golds; **engine never reads the gold**; `pnpm check` green.
- Implementation+measurement slice → **≥1 measurement-honesty self red-team** before reporting.
- **Do NOT flip the default** — that's the post-auditor lock. Report on the issue + reply here with
  the commit + the re-parsed-trees artifact path.
