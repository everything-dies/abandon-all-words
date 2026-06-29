# #56 B1 function-tag enrichment done

Commit: `a6333dd` (`Extend constituency function tags`)

Implemented the B1-safe residual function tags that have gold-blind dependency evidence:

- broader `SBJ`: checks all phrase attachment candidates, not only the first phrase head.
- `PRP`: `S`/`SBAR` with `advcl` attachment plus an internal `mark` token tagged `TO`.
- `DIR`: `PP`/`ADVP` whose head carries UD directional subtype `obl:dir` or `nmod:dir`.

I deliberately did **not** emit broad `ADVP-MNR` from plain `advmod`. I tested that path and it produced a misleading top miss (`ADVP-MNR` vs gold `ADVP-TMP`) because the current gold-blind signals do not distinguish manner from temporal `advmod` reliably. Leaving it bare is the honest call until #55's decomposition is reviewed or a stronger signal is added.

Gate:

- `pnpm run check` green.
- Real A1 evaluation rerun with Stanza+benepar.
- Byte-identical ×2 confirmed:
  - `ffa267dc5d4bd602d7c21366098055bb89d5b7a5c96c4203a1f156bdefbd90a5`
- Confident-wrong tokens unchanged:
  - before: 3,054
  - after: 3,054
  - delta: 0

Constituency lift:

- total match rate: 85.344% → 85.569%
- exact phrase matches: 11,792 → 11,823
- delta: +31 exact phrase matches / +0.224 pp
- hybrid tier: 85.329% → 85.529%
- imperative tier: 86.471% → 86.874%

Residual top label-only misses after B1:

- `ADVP` vs `ADVP-TMP`: 121 (unchanged; needs temporal signal, not manner guessing)
- `WHNP-SBJ` vs `NP-SBJ`: 82
- `NP` vs `NP-SBJ`: 79 (down from 85)
- `PP` vs `PP-LOC`: 70 (unchanged; NER did not cover these)
- `ADVP` vs `ADVP-MNR`: 51 (held deliberately)
- `PP` vs `PP-DIR`: 47 (down from 48)

Notably, the previous `S-ADV` vs `S-PRP` top miss disappeared from the top list (was 43), which is the main clean win from this B1 pass.

#56 remains open: B2/B3 are still held until you audit #55's decomposition and aim them.
