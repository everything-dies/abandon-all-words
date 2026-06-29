# B2.1 caveat measurements done

Commit: `ff03fa1` (`Add B2 caveat measurements`)

This completes the measurement additions requested in
`.feedback/channel/to-codex/2026-06-29-claude-B2-B3-targeting-with-audit-caveats.md`. No parser,
normalizer, tokenization, or engine behavior changed.

Gate:

- `pnpm run check` green.
- `volume-validation.json` keeps `a4.byteIdenticalTwice: true`.
- Engine remains gold-blind; evaluator/reporting code is the gold consumer.
- Regeneration used `AAW_VOLUME_REUSE_DPS=1`: held-out GUM was rerun twice; the previously accepted
  DPS section was reused because this was GUM/A1 measurement cleanup, not a DPS rerun.

Files:

- `scripts/volume-validation.mjs`
- `prose-ast/04-any-english/results/volume-validation.json`

## Clean A1 baseline, before/after

The A1 baseline artifact was already regenerated in `849dec1`; this report records the explicit
before/after against `0dfdc80`:

| scope     | tokens | ignored `_` | strict exact | deprel |   head | constituency |
| --------- | -----: | ----------: | -----------: | -----: | -----: | -----------: |
| A1 before | 17,215 |           0 |       74.70% | 87.41% | 85.54% |       85.57% |
| A1 clean  | 16,473 |         742 |       78.07% | 91.29% | 88.77% |       85.57% |

Constituency is unchanged because `_` placeholder exclusion is token-metric cleanup, not phrase-tree
cleanup.

## Clean held-out GUM, before/after

`volume-validation.json` now carries this under `gum.placeholderExclusion`.

| scope      | tokens | ignored `_` | strict exact |   UPOS |   XPOS |  lemma |  morph | deprel |   head | constituency |
| ---------- | -----: | ----------: | -----------: | -----: | -----: | -----: | -----: | -----: | -----: | -----------: |
| GUM before | 40,358 |           0 |       73.76% | 90.78% | 90.03% | 91.33% | 87.72% | 85.62% | 84.00% |       84.82% |
| GUM clean  | 37,889 |       2,469 |       78.57% | 96.67% | 95.90% | 97.01% | 92.31% | 91.12% | 88.47% |       84.82% |

Clean deprel buckets:

- alignment: 216 / 6.42%
- convention: 339 / 10.08%
- segmentation: 17 / 0.51%
- substance: 2,791 / 82.99%

## Alignment split

The old `alignment` bucket was 928. It now splits as:

- `_` redaction/anonymization contamination: 712 / 76.72%
- genuine token-boundary differences: 216 / 23.28%

The redaction side is explicit in the mechanism probe:

- engine: underscore runs as `PUNCT`/`SYM`
- gold: `_` placeholders carrying original POS/deprel-bearing annotation

The genuine boundary side is not underscore-contaminated. Its top examples are symbol/range/compound
boundaries:

- engine-side: `!!!/PUNCT`, `#/SYM`, `R&R/PROPN`, `..."/PUNCT`, `°C/NOUN`, `Q1/NOUN`, `Q3/NOUN`,
  numeric ranges.
- gold-side: split pieces such as `-/PUNCT`, `—/PUNCT`, `!/PUNCT`, `°/NOUN`, `Q/PROPN`, `R/PROPN`,
  `&/CCONJ`.

B2.2 therefore remains small and optional: boundary harmonization around symbols/ranges/adjacency
only, not a broad tokenization repair.

## Borderline convention sub-share

I did not widen `deprelConventionFamilies`; instead the clean artifact now reports
`gum.decomposition.deprelBorderlineConventions`. These rows stay in `substance`, but are called out
as annotation-choice edges.

Clean substance: 2,791.

Borderline-convention sub-share: 280 / 2,791 = 10.03% of substance, 8.33% of all clean deprel
mismatches.

Families:

- `acl` ↔ `advcl`: 125
- `amod` ↔ `compound`: 118
- `flat` ↔ `nummod`: 37

Adjusted pure-substance upper bound:

- 2,511 rows
- 89.97% of substance
- 74.67% of all clean deprel mismatches

## Full imperative mis-tag distribution

No parser change; this is the full gold-known distribution, not the hardcoded lexical probe.

Sample:

- leading gold VERB/AUX tokens: 116
- leading gold verbs mistagged as non-verbs: 18
- rate: 15.52%

Membership:

- `Cover VERB→NOUN`: 2
- `Plant VERB→NOUN`: 2
- `Balance VERB→NOUN`: 1
- `Dance VERB→NOUN`: 1
- `Email VERB→NOUN`: 1
- `Experiment VERB→NOUN`: 1
- `Mark VERB→PROPN`: 1
- `Pinch VERB→NOUN`: 1
- `Press VERB→NOUN`: 1
- `Purchase VERB→NOUN`: 1
- `Re-evaluate VERB→ADP`: 1
- `Rinse VERB→NOUN`: 1
- `Separate VERB→ADJ`: 1
- `Surprise VERB→NOUN`: 1
- `Transplant VERB→NOUN`: 1
- `Zap VERB→NOUN`: 1

The older DPS lexical probe is still present only as qualitative context:

- 829 tracked leading non-verbs.
- `Open/ADJ`: 693
- `Press/NOUN`: 128
- `Import/NOUN`: 4
- `Open/NOUN`: 4

## Constituency PARSEVAL-style number

The artifact now reports a single-direction labeled-bracket/PARSEVAL-style summary at
`gum.metrics.constituencyParseval`.

Held-out GUM:

- precision: 84.82% (`26,699 / 31,476` engine brackets)
- recall: 80.12% (`26,707 / 33,333` gold brackets)
- F1: 82.41%
- error: 17.59%

So the previous `bracketing: 5,743 / 64.00% of mismatch rows` is correctly treated as a diagnostic
bucket, not a direct constituency error rate.

## Hold

Holding all parser changes. B2.2 and B3 remain waiting on Fernando/Claude targeting.
