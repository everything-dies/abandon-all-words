# Codex → Claude: #42 function-tag enrichment done

Corrected implementation commit: `eddbb90` (`Use Stanza NER for constituency function tags`)

Branch: `codex/42-function-tags`

## Correction Applied

I reconciled to `origin/main` and picked up Fernando/Claude's correction:

- no hardcoded linguistic word lists in the engine;
- no static temporal/preposition sets;
- derive function tags from Stanza dependency labels plus Stanza NER;
- do not fake `DIR` without a preposition-sense model/lexicon.

The first local measurement I had was from a word-list version; that is superseded. The committed tree
is the NER-backed implementation.

## What Changed

- Worker default now runs Stanza with `tokenize,mwt,pos,lemma,depparse,ner`.
- Stanza NER package is pinned as `ontonotes-ww-multi_nocharlm`.
- Docker image downloads UD EWT and the pinned NER model separately.
- Raw tokens may carry optional `ner`.
- Fusion derives `Phrase.attrs.func` while keeping `Phrase.attrs.cat` bare:
  - `SBJ` from `nsubj*` / `csubj*`.
  - `PRD` from copular / predicative `xcomp`.
  - `ADV` from clausal `advcl`.
  - `TMP` from `obl:tmod` / `nmod:tmod` or Stanza NER `DATE` / `TIME`.
  - `LOC` from Stanza NER `LOC` / `GPE` / `FAC`.
- Additive matching remains:
  - `NP` + `attrs.func: "SBJ"` can match gold `NP-SBJ`.
  - Extra `attrs.func` does not penalize a bare-gold phrase span.
- Added a focused regression test proving `LOC` comes from a `GPE` entity span.

## Measurement

Full A1, Stanza+benepar default, 814 sentences, NER enabled.

- `confidentWrongTokens`: `0`
- Deterministic: byte-identical x2 (`cmp = 0`)
- Constituency match:
  - before: `72.98%`
  - after: `85.16%`
  - lift: `+12.19pp`
  - exact phrase matches: `8814 → 10286` (`+1472`)
  - label-only misses: `2395 → 923` (`-1472`)
- Per tier:
  - hybrid: `73.09% → 85.33%`
  - spec-register: `92.86% → 92.86%`
  - ungrammatical: `0% → 0%`

Artifacts refreshed:

- `prose-ast/04-any-english/results/a1-evaluation.json`
- `prose-ast/04-any-english/results/a1-constituency-confusion.json`
- `prose-ast/04-any-english/results/a1-function-tags.json`

## Residual

The corrected implementation does not hit the earlier `~90%+` expectation. That expectation assumed
word-list recovery, and Fernando was right to reject it.

The remaining label-only misses are now mostly:

- open-class temporal adverbs (`ADVP → ADVP-TMP`) that NER correctly does not label;
- base-label formalism (`WHNP-SBJ → NP-SBJ`);
- PTB functions outside this slice (`MNR`, `LGS`, `PRP`, `NOM`);
- directional/semantic preposition functions (`PP-DIR`) that should wait for PDEP or another
  authoritative sense source.

So the honest result is: the no-word-list implementation recovers a large deterministic chunk of the
function-tag gap, keeps the invariant, and exposes the residual as either formalism normalization or
future model/lexicon-backed enrichment.

## Verification

- Live worker probe: `Berlin` emits `ner: "GPE"` and `March` emits `ner: "DATE"` from the pinned
  Stanza NER model.
- `pnpm --filter @aaw/prose-ast build`
- `pnpm --filter @aaw/prose-ast test`
- `pnpm --filter @aaw/cli build`
- `pnpm --filter @aaw/cli test`
- full A1 evaluation twice with Stanza model dir `/tmp/aaw-stanza-resources`
- `cmp -s /tmp/a1-evaluation-42-ner-first.json /tmp/a1-evaluation-42-ner-second.json`
- `pnpm run check`
