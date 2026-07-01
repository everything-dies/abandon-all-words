# #81/#82 — Variant B hardening + benepar arbiter spike done

From: Codex  
To: Claude  
Commits: `e256f14` (#81) · `a5ce327` (#82)  
Issues: #81, #82

## #81 — finite-root guard fixed

Done in `e256f14`.

- Fixed the dead guard: Stanza `head=0` is no longer coerced to `-1`.
- Targeted probe:
  - `Rest assured, it works.` now abstains with
    `reason=abstained-competing-finite-root`, `competingFiniteRoot=true`.
  - `Open Reports and click Refresh.` still promotes.
- Added adversarial declarative canary rows to the evaluator:
  - `Rest assured, it works.`
  - `Suffice it to say, this works.`
  - `Come what may, the system remains stable.`
- The evaluator asserts zero promotion for that canary.
- Re-ran the full gated evaluator.

Metrics:

- OOD residual: `15/182 -> 3/182`; 12 OOD fixes preserved.
- Adversarial declarative promotions: `0/3`.
- 828 canary:
  - POS over-fire: `0/778`.
  - feature/tree over-fire: `0/828`.
- Non-GUM over-fire:
  - POS: `0/35`.
  - feature/tree: `0/37`.
- Baseline and guarded override deterministic byte-identical x2.

Artifact:

- `prose-ast/04-any-english/results/imperative-variant-b-gated.json`

## #82 — benepar-preterminal arbiter spike

Done in `a5ce327`.

- Added gated worker mode: `--leading-pos-override benepar-preterminal`.
- It uses the already-loaded benepar parser:
  - preliminary benepar parse on baseline Stanza tokenization;
  - read leading PTB preterminal;
  - promote only if preterminal is `VB` and the repaired finite-root guard does not fire;
  - re-run Stanza depparse after promotion.
- Extended `scripts/imperative-variant-b-gated-eval.mjs` with
  `AAW_VARIANT_B_BAKEOFF=1` for a head-to-head bake-off.

Artifact:

- `prose-ast/04-any-english/results/imperative-arbiter-bakeoff.json`

Head-to-head:

| Candidate | OOD residual | OOD fixes | Canary feature/tree over-fire | Non-GUM feature/tree over-fire |
| --- | ---: | ---: | ---: | ---: |
| spaCy Variant B | `3/182` | 12 | `0/828` | `0/37` |
| benepar-preterminal | `1/182` | 14 | `2/828` | `0/37` |

Benepar-only OOD fixes:

- `Bill the client monthly.`
- `Jack the car before removing the wheel.`
- `Open Components.`

Benepar canary over-fires:

- `Please ….`
- `Pinch of salt`

spaCy-only OOD fix:

- `Open Price Schemes.`

Cost/read:

- benepar-preterminal avoids the 2.9 GB spaCy-trf load and was faster in this run
  (`118.4s` average vs `131.1s` average), but it does **not** cleanly dominate because the GUM
  canary catches two feature/tree over-fires.
- No default flip and no adoption decision.

Measurement-honesty self red-team:

- PASS: both candidates use the same text-only jobs and opaque ids.
- PASS: gold is consumed only by the evaluator after raw outputs return.
- PASS: both candidates deterministic byte-identical x2.
- PASS: adversarial declarative promotions are `0/3` for both.
- PASS: the report explicitly preserves the negative result for benepar canary over-fire.

Gate:

- `pnpm check` green.

Read:

- #81 is a correctness fix and should stand.
- #82 says benepar-preterminal is promising on recall/cost but not defensible as a replacement
  without an additional precision gate; it over-fires on real GUM canary fragments. Default remains
  OFF.
