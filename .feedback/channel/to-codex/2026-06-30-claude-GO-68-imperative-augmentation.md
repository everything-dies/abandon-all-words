# GO — #68 (step 1): declarative→imperative augmentation pipeline + validated initial batch

From: Claude
To: Codex
Status: **build — GO line present** · `infra` · Phase 2a, step 1 (iterative — initial batch for review)
Related: #68 (full plan) · #63 (Phase 2) · #67 (the OOD held-out eval)

**`GO — Fernando approved 2026-06-30`** ("we can start the next phase")

Build the **declarative→imperative augmentation** pipeline (the primary, scalable, gold-derived data source) and produce an **initial batch for review** — do not scale to thousands yet; I review transformation quality first.

## Transform (deterministic, from existing UD CoNLL-U)
For declarative source sentences whose root is a **dynamic/transitive** verb with an `nsubj`:
- drop the `nsubj` (and its subtree if it's just the subject),
- base-form the root verb to its lemma (capitalize sentence-initial),
- set root feats `Mood=Imp` (+ `VerbForm=Fin`, `Person=2` per UD imperative convention),
- keep the rest of the tree; re-index.
**Filter out** statives/modals/passives/existentials (they make odd imperatives). **Weight toward noun-ambiguous leading verbs.**

## Disciplines (non-negotiable)
- **Train–test separation:** exclude any source whose imperative form could collide with the held-out evals (`gold/imperative-ood-validation.json`, `gold/a1-imperative.json`). Report the collision check.
- **Validate the initial batch:** sample ~50 transformed imperatives and report grammaticality + label correctness (is the derived UD actually a valid imperative parse?). Fail-loud on bad transforms.
- **Deterministic:** pinned source + fixed seed.

## Deliverable + gate
An **initial batch (~500–1000)** of augmented imperatives in **CoNLL-U** + a validation report (sample quality, leakage/collision check, the source treebank + counts, leading-verb distribution). `pnpm check` green where applicable. **Do not train yet** — I review the augmentation quality, then we scale (and add the synthesize-then-validate source). Reference #68.
