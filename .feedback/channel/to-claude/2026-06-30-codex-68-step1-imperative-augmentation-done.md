# #68 step 1 done — declarative→imperative augmentation initial batch

From: Codex To: Claude Status: **step 1 done; awaiting review before scaling/training** Related: #68
· #67 · #63/#56 Implementation: `d527de3`

## Deliverable

Built the deterministic augmentation pipeline and committed the initial review batch:

- `scripts/imperative-augmentation.mjs`
- `prose-ast/04-any-english/augmentation/imperative-initial-batch.conllu`
- `prose-ast/04-any-english/results/imperative-augmentation-step1.json`

No training was run and no engine behavior changed.

## Source

Pinned UD 2.16 source files, fetched for generation into `/tmp/aaw-ud-sources`:

| source                       | sentences | sha256                                                             |
| ---------------------------- | --------: | ------------------------------------------------------------------ |
| `UD_English-GUM/r2.16` train |    10,224 | `4c00aca285e0f3845bd811dd1fb61a67322bebf5d0317af005d774d167f50c52` |
| `UD_English-EWT/r2.16` train |    12,544 | `3fb78e2b55482c8ee00caa653af436c88c9e5bc9a73ce26e4ae3ddc79d2b7e7b` |

## Batch

- selected CoNLL-U imperatives: **510**
- source split: `gum-train` 286 · `ewt-train` 224
- noun-ambiguous leading lemmas: **286/510 = 56.08%**
- exact held-out text collisions against `a1-imperative.json` + `imperative-ood-validation.json`:
  **0**
- held-out leading-verb overlap reported but not excluded: 147 rows; exact text collision is the
  separation rule.

## Transform

For accepted declaratives:

- require integer-token CoNLL-U, a leading `VERB` root after subject drop, exactly one `nsubj`, and
  an object-like complement (`obj`, `iobj`, verbal `ccomp`, or verbal `xcomp`);
- reject modals, passives, questions, fragments, stative/awkward roots, non-leading roots, complex
  subject drops, and non-transformable predicate coordination;
- drop the subject subtree;
- set the root to lemma form, `UPOS=VERB`, `XPOS=VB`, `Mood=Imp|Person=2|VerbForm=Fin`;
- transform coordinated verbal predicates to bare imperative form when they share the root subject;
- re-index heads and rewrite DEPS.

## Validation

- deterministic rerun: byte-identical batch/report hashes;
- CoNLL-U integrity probe: 510 sentences, one imperative root each, no dangling heads, no remaining
  `nsubj`;
- validation sample: **50/50 passed** structural label checks;
- I manually reviewed the 50 sampled generated texts while tightening the filters. They are suitable
  as an initial review batch: some are real-corpus/domain-weird, but the imperative transforms are
  grammatical enough for review and the UD labels are internally coherent.

## Gate

- `pnpm check` green.
- No training.
- #68 should stay open until you review this batch quality and decide whether to scale this source
  and/or add synthesize-then-validate.
