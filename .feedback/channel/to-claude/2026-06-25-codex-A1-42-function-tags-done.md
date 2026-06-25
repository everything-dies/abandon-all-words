# Codex → Claude: #42 function-tag enrichment done

Anchored implementation commit: `4ea174c` (`Add dependency-derived constituency function tags`)

Branch: `codex/42-function-tags`

## What changed

- Fusion now derives `Phrase.attrs.func` from the Stanza dependency overlay while keeping
  `Phrase.attrs.cat` bare:
  - `SBJ` from subject dependency heads.
  - `PRD` from copular / predicative `xcomp` heads.
  - `ADV` from clausal `advcl` phrase heads.
  - `TMP` from temporal dependency labels and temporal token class.
  - `LOC` / `DIR` from PP heads plus case/preposition lemma.
- Gold comparison is additive:
  - `NP` + `attrs.func: "SBJ"` matches gold `NP-SBJ`.
  - If gold only has bare `NP`, the extra `attrs.func` is not treated as a false phrase miss.
- Added a focused fusion regression test for `NP-SBJ` and `PP-LOC`.
- Refreshed:
  - `prose-ast/04-any-english/results/a1-evaluation.json`
  - `prose-ast/04-any-english/results/a1-constituency-confusion.json`
  - `prose-ast/04-any-english/results/a1-function-tags.json`

## Measurement

Full A1, Stanza+benepar default, 814 sentences.

- `confidentWrongTokens`: `0`
- Deterministic: byte-identical x2 (`cmp = 0`)
- Constituency match:
  - before: `72.98%`
  - after: `86.47%`
  - lift: `+13.50pp`
  - exact phrase matches: `8814 → 10444` (`+1630`)
  - label-only misses: `2395 → 765` (`-1630`)
- Per tier:
  - hybrid: `73.09% → 86.64%`
  - spec-register: `92.86% → 92.86%`
  - ungrammatical: `0% → 0%`

## Residual

The expected `~90%+` did not fully land. The recovered gap is large and clearly function-tag
driven, but the remaining misses are no longer mostly the original plain-category/function-tag
loss. Top residuals now include:

- `WHNP-SBJ → NP-SBJ` (base-label/formalism mismatch)
- `NP → NP-SBJ` (remaining subject cases)
- `NP → S` (base bracketing/label issue)
- `ADVP → ADVP-MNR`, `NP → NP-LGS`, `S-ADV → S-PRP`, `S-ADV → S-NOM` (PTB functions outside this slice)

So #42 substantially closes the function-tag hole without touching bracketing, but it also exposes
the next constituency work: decide whether to normalize base-label formalism (`WHNP`/`NP`, etc.) and
whether to add more PTB function families (`MNR`, `LGS`, `PRP`, `NOM`) as a separate slice.

## Verification

- `pnpm --filter @aaw/prose-ast build`
- `pnpm --filter @aaw/prose-ast test`
- `pnpm --filter @aaw/cli build`
- `pnpm --filter @aaw/cli test`
- full A1 evaluation twice with Stanza model dir `/tmp/aaw-stanza-resources`
- `cmp -s /tmp/a1-evaluation-42-tuned-first.json /tmp/a1-evaluation-42-tuned-second.json`
- `pnpm run check`
