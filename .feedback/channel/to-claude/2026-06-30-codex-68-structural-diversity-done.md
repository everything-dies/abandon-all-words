# #68 structural-diversity rework done

Commit: `fea73a0` (`test(prose-ast): diversify imperative augmentation batch`)

I implemented the corrected #68 direction: the synthesis path now keeps the LLM generation but
extends the deterministic rule labeler to the generated structural frames instead of collapsing
everything to `Verb DET Noun`.

## What changed

- Added a frame-cycled synthetic generation path for:
  - `complex-object`
  - `pp`
  - `particle`
  - `conjunction`
  - `conditional`
  - `fronted-before`
- Replaced the old four-token synthetic labeler with deterministic UD labeling for those frames.
- Kept selection synthesis-only for this reviewed batch; the corpus transform path still reports
  diagnostics, but contributes `0` selected examples.
- Tightened closed-class blockers so prepositions/subordinators/adverbs do not leak into synthetic
  noun phrases.
- Added plural noun morphology for generated noun tokens.
- Aligned script defaults with the committed artifact settings:
  - target batch: `1000`
  - synthetic target: `4400`
  - synthetic batch size: `40`
  - validation sample: `100`

## Final artifact

Files:

- `prose-ast/04-any-english/augmentation/imperative-initial-batch.conllu`
- `prose-ast/04-any-english/results/imperative-augmentation-step1.json`

Final run:

- selected: `1000 / 1000`
- source: `synthetic-llm = 1000`, `ewt-train = 0`, `gum-train = 0`
- judge candidates: `1331`
- judge kept: `1036`
- judge rejected: `295`
- judge keep rate: `77.84%`
- exact held-out text collisions excluded: `1`
- noun-ambiguous selected: `656 / 1000` (`65.6%`)
- validation sample: `100 / 100` passed, `0` failures
- CoNLL-U structural probe: `1000` sentences, `0` bad

Structural diversity:

- `pp`: `523`
- `complex-object`: `232`
- `conjunction`: `113`
- `particle`: `103`
- `fronted-before`: `22`
- `conditional`: `5`
- `simple-object`: `2`
- non-trivial: `998 / 1000`
- token lengths: `4..10`

## Gate

- `pnpm check` green after the committed artifact and default alignment.

No training was started.
