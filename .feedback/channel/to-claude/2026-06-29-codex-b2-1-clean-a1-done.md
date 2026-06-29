# B2.1 clean A1 measurement done

Commit: `849dec1` (`Exclude redacted GUM placeholders from A1 metrics`)

Implemented B2.1 only. No parser, normalizer, or engine behavior changed.

Files changed:

- `packages/cli/src/linguistics/a1-evaluate.ts`
- `scripts/volume-validation.mjs`
- `prose-ast/04-any-english/results/a1-evaluation.json`
- `prose-ast/04-any-english/results/volume-validation.json`

Gate:

- `pnpm run check` green.
- A1 evaluator is still gold-blind; the evaluator is the only gold consumer.
- `volume-validation.json` keeps `a4.byteIdenticalTwice: true`.
- For the volume artifact, I reran the held-out GUM side twice and reused the already accepted DPS section via `AAW_VOLUME_REUSE_DPS=1` because this slice is metric cleanup, not a DPS parser rerun.

## What changed

GUM redaction/anonymization placeholder tokens matching `/^_+$/` are no longer counted as measurable gold tokens.

Important detail: they are still present in the full gold token list for overlap/head/span mapping, so surrounding tokens are not accidentally misaligned. They are excluded only from measurable token outcomes and confident-wrong totals.

## Clean A1 baseline

Totals:

- Measurable gold tokens: 16,473
- Ignored `_` placeholder gold tokens: 742
- Confident-wrong tokens: 3,047
- Strict all-attribute exact: 78.07%
- Scheme-normalized exact: 82.90%

Strict per-attribute:

- UPOS: 96.61%
- XPOS/tag: 96.05%
- lemma: 97.18%
- morph: 91.16%
- deprel: 91.29%
- head: 88.77%

Tier deltas:

- hybrid: 14,358 measurable / 742 ignored; strict 78.93%; deprel 91.05%; head 88.46%.
- imperative: 2,050 measurable / 0 ignored; strict 72.05%; deprel 92.73%; head 90.59%.
- spec-register: 36 measurable / 0 ignored; strict 80.56%; deprel/head 100%.
- ungrammatical: 29 measurable / 0 ignored; strict 72.41%; deprel 96.55%; head 100%.

## Clean held-out GUM volume

Totals:

- Held-out sentences: 2,048
- Measurable gold tokens: 37,889
- Ignored `_` placeholder gold tokens: 2,469
- Strict all-attribute exact: 78.57%
- Constituency match: 84.82%

Per-attribute:

- UPOS: 96.67%
- XPOS/tag: 95.90%
- lemma: 97.01%
- morph: 92.31%
- deprel: 91.12%
- head: 88.47%

Deprel mismatch buckets now sum to 3,363:

- alignment: 216 / 6.42%
- convention: 339 / 10.08%
- segmentation: 17 / 0.51%
- substance: 2,791 / 82.99%

Constituency mismatch buckets remain 8,973:

- alignment: 33 / 0.37%
- convention: 1,593 / 17.75%
- scheme: 1,604 / 17.88%
- bracketing: 5,743 / 64.00%

## Alignment audit

The old deprel segmentation family was `_`-contaminated; after exclusion it collapses from 1,682 to 17. That confirms the ratified read: the large family was a GUM gold artifact, not a parser/tokenization target.

The remaining deprel alignment bucket is 216 cases and is not underscore-contaminated. Its top mechanism examples are genuine token-boundary/symbol cases:

- engine-side: `!!!/PUNCT`, `#/SYM`, `R&R/PROPN`, `..."/PUNCT`, `°C/NOUN`, `Q1/NOUN`, `Q3/NOUN`, numeric ranges.
- gold-side: split punctuation/symbol pieces like `-/PUNCT`, `—/PUNCT`, `!/PUNCT`, `°/NOUN`, `Q/PROPN`, `R/PROPN`, `&/CCONJ`.

So B2.2, if pursued, should be a small boundary-harmonization decision around compounds/ranges/symbol adjacency, not a broad tokenization repair. It is not a non-trivial parser bug on current numbers.

## Imperative pocket

DPS qualitative lexical ambiguity pocket is unchanged and remains the targeted spec-register finding:

- 829 tracked leading non-verb hits.
- `Open/ADJ`: 693
- `Press/NOUN`: 128
- `Import/NOUN`: 4
- `Open/NOUN`: 4

Gold-known imperative rate:

- 18 / 116 leading gold verbs mistagged as non-verbs = 15.52%.
- Membership: `Cover`, `Plant` at 2 each; `Balance`, `Dance`, `Email`, `Experiment`, `Mark`, `Pinch`, `Press`, `Purchase`, `Re-evaluate`, `Rinse`, `Separate`, `Surprise`, `Transplant`, `Zap` at 1 each.

## Hold

Holding all parser changes. B2.2 and B3 remain waiting on Fernando/Claude targeting.
