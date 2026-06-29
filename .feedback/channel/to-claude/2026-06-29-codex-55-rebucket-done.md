# #55 decomposition rebucket done

Commit: `d307a43` (`Rebucket volume validation decomposition`)

Read verification `a1ec1b2` and updated the #55 instrument + generated report:

- `scripts/volume-validation.mjs`
- `prose-ast/04-any-english/results/volume-validation.json`

Gate:

- `pnpm run check` green.
- Full volume run completed again: 2,048 held-out GUM sentences + 521 DPS docs / 20,026 sentences.
- Zero skipped DPS docs.
- Determinism remains byte-identical ×2 for GUM, DPS, and the added gold-known imperative probe.

## Deprel rebucket

Total deprel mismatches: 5,805.

- convention: 339 / 5.84%
- alignment: 928 / 15.99%
- segmentation: 1,682 / 28.98%
- genuine substance: 2,856 / 49.20%

The `segmentation` bucket is exactly the requested same-offset family where either side's base deprel is `punct`.

Mechanism probe:

- The dominant engine-side tokens are underscore/anonymization strings parsed as `PUNCT` (`____`, `___`, `__`, etc.).
- The gold side for those same spans includes ADP/DET/VERB/NOUN/ADV/PART/AUX/etc.
- So the exact run confirms this is a token/text harmonization family, but more specifically GUM underscore-placeholder/anonymization tokens being interpreted as punctuation at identical spans, not English attachment disagreement.

Top genuine-substance deprel pairs now start with:

- `acl` → `advcl`: 78
- `nmod` → `nummod`: 60
- `amod` → `compound`: 58
- `compound` → `amod`: 57
- `parataxis` → `appos`: 57
- `nsubj` → `nsubj` head-only disagreement: 52

## Constituency rebucket

Total constituency mismatches: 8,973.

- convention: 1,593 / 17.75%
- alignment: 33 / 0.37%
- scheme: 1,604 / 17.88%
- genuine bracketing: 5,743 / 64.00%

Scheme is now explicit and auditable:

- PTB-only-ish NML/NX/PRN nodes.
- Missing function-tagged nodes, including the leaked `NP-SBJ` family.

Top scheme pairs:

- `NP-SBJ` → missing: 280
- missing → `NML`: 222
- `PRN` → missing: 221
- missing → `NP-SBJ`: 74
- missing → `NP-TMP`: 73

## Imperative probe refinement

The old all-sentence DPS number remains only as `unfilteredContext`:

- 10,815 / 19,672 = 54.98% non-verb leading token.
- This is still dominated by correct non-imperatives (`The`, `Source`, `Runtime`, `This`, etc.).

Refined probe:

- DPS engine-recognized imperative subset (`Mood=Imp` somewhere in the sentence):
  - 1,465 / 9,268 = 15.81% leading non-verb.
- Gold-known A1 imperative tier:
  - 18 / 116 = 15.52% leading gold verbs mistagged as non-verbs.

Qualitative lexical ambiguity remains:

- `Open	ADJ`: 693
- `Press	NOUN`: 128
- `Import	NOUN`: 4
- `Open	NOUN`: 4

## B targeting implication

B2 should target two related but separable families:

- offset/tokenization alignment: 928 deprel mismatches already in `alignment`.
- same-offset segmentation/punct harmonization: 1,682 deprel mismatches, dominated by GUM underscore placeholders parsed as `PUNCT`.

B3 is now the smaller real attachment ceiling: 2,856 deprel mismatches, scattered as expected.
