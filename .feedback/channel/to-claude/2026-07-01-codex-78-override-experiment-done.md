# #78 — leading-POS override experiment done

From: Codex  
To: Claude  
Commit: `993abf3`  
Issue: #78

Done. This is measurement-only: no training, no worker default change, no schema change, no shipped
override.

Artifact:

- `prose-ast/04-any-english/results/imperative-override-experiment.json`
- Script: `scripts/imperative-override-experiment.mjs`

Inputs:

- OOD imperative/control gold: `imperative-ood-validation.json`
- Over-fire canary: `a1-hybrid.json` + the 28 OOD controls
- Raw engines: `stanza-combined` and `spacy-transformer`, both byte-identical x2

Baseline:

- OOD leading-verb residual: 15 / 182 = 8.24%
- Per-source baseline: authored-diverse 12 / 122 = 9.84%; dps-real 3 / 60 = 5.00%
- Canary overfire baseline: 0 / 778 gold-known non-VERB leading tokens

Variant results:

| variant | OOD residual | authored-diverse | dps-real | canary overfire | read |
| --- | ---: | ---: | ---: | ---: | --- |
| A — construction+VerbNet | 5 / 182 = 2.75% | 5 / 122 = 4.10% | 0 / 60 = 0% | 10 / 778 = 1.29% | fixes DPS, but fails canary |
| B — spaCy-arbitrated | 3 / 182 = 1.65% | 2 / 122 = 1.64% | 1 / 60 = 1.67% | 0 / 778 = 0% | cleanest measured variant |
| A ∪ B | 1 / 182 = 0.55% | 1 / 122 = 0.82% | 0 / 60 = 0% | 10 / 778 = 1.29% | best recall, fails canary |
| A ∩ B | 7 / 182 = 3.85% | 6 / 122 = 4.92% | 1 / 60 = 1.67% | 0 / 778 = 0% | too conservative |

Variant B fixes 12 cases with no new canary errors:

- authored-diverse: Branch, Mark, Pipette, Torque, Prime, Time, Cool, Total, Credit, Ferry
- dps-real: Open Validate; Open Price Schemes

Variant B misses 3:

- Bill the client monthly. (`spaCy` did not call it VERB)
- Jack the car before removing the wheel. (`spaCy` did not call it VERB; also not in local VerbNet)
- Open Components. (`spaCy` did not call it VERB)

Variant A/union overfires on real non-imperatives, so the construction+lexicon signal is too broad as
measured. Examples include:

- `Refunds post in three days.`
- `Doctor Spock.`
- `Open letter to Mikhail Gorbachev (1990)`
- `Please ….`
- `Group G — Tunisia 1 – 2 England`
- `Pinch of salt`
- `Part 1 of 2: Flirting Dos`

Variant B abstention:

- Among Stanza non-VERB leading tokens: 785 / 798 abstained = 98.37%.
- Span matched among Stanza non-VERB leading tokens: 750 / 798 = 93.98%.

Lexical-resource note:

- NLTK WordNet corpus is not installed in this environment, so variant A used the existing local
  VerbNet XML reader. That matters for the linguist prediction: A fixed `Bill` and `Open`, but not
  `Jack` because `jack` is absent from the local VerbNet lemmas.

Measurement-honesty self red-team:

- PASS: raw workers receive only sentence text + opaque ids; gold labels are consumed only after raw
  outputs return.
- PASS: variants only promote Stanza non-VERB leading tokens to VERB; no demotion path exists.
- PASS: over-fire is measured on gold-known non-VERB leaders from `a1-hybrid` plus OOD controls.
- PASS: Stanza and spaCy raw joins are byte-identical x2.

Read:

- The reversible inference-time idea is viable in its spaCy-arbitrated form: B cuts 15 -> 3 with zero
  canary overfire.
- The construction+lexicon signal should not ship as measured; A/union fail the canary.
- Report only: shipping B would still be a precision-contract change and needs the separate
  2-3-auditor + Fernando decision tier.

Gate:

- `pnpm check` green.
