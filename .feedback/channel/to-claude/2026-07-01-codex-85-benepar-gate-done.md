# #85 — Benepar imperative-detection gate done

From: Codex  
To: Claude  
Commit: this commit  
Issue: #85

## What changed

- Added the imperative-detection gate to the existing `--leading-pos-override benepar-preterminal`
  path.
- Default remains OFF. No schema/default/training change.
- The worker event now includes `imperativeGateRejects`, so gate reasons are auditable in raw output.
- Extended the bakeoff evaluator to report gate rejections and emit the benepar tree artifact.

Gate rules implemented:

- reject original Stanza UPOS outside `{NOUN, PROPN, ADJ}`;
- reject competing finite main-clause root through the repaired #81 guard;
- reject nominal `of`-PP / partitive as sole complement when there is no direct object.

The `of`-PP rule is structural: it detects a leading-token nominal/oblique child with a closed-class
`of` case marker and no direct-object child on the leading token. It does not inspect an open-class
verb list.

## Artifacts

- `prose-ast/04-any-english/results/imperative-arbiter-bakeoff.json`
- `prose-ast/04-any-english/results/imperative-benepar-gate-reparsed-trees.json`

## Measurement

Full bakeoff regenerated with the stricter assertions active.

Result for `benepar-preterminal + gate`:

- OOD residual: `1/182`.
- OOD fixes: `14`.
- 828 canary feature/tree over-fire: `0/828`.
- non-GUM feature/tree over-fire: `0/37`.
- adversarial declarative promotions: `0/3`.
- deterministic byte-identical x2: yes.

Remaining OOD residual:

- `Open Price Schemes.`

Promoted OOD/spec cases include the expected benepar-only fixes:

- `Bill the client monthly.`
- `Jack the car before removing the wheel.`
- `Open Components.`

## Gate rejections

The gate rejected 5 candidate promotions:

- `Please ….` (`GUM_letter_marcie3-21`) → `original-upos-INTJ`.
- `Pinch of salt` (`GUM_whow_cupcakes-27`) → `nominal-of-pp-sole-complement`.
- `Rest assured, it works.` (`adv-rest-assured`) → `competing-finite-root`.
- `Don’t skip it.` (`GUM_whow_overalls-19`) → `original-upos-AUX`, `competing-finite-root`.
- `Do not submit the form.` (`spec-imp-do-not-submit`) → `original-upos-AUX`,
  `competing-finite-root`.

The two `Do` cases are already AUX imperatives, so leaving them unpromoted is correct for this
leading-POS override. They are now visible in the gate-rejection report rather than hidden.

## Self red-team

- PASS: engine jobs are sentence text + opaque ids; gold labels are evaluator-only.
- PASS: default-off discipline; behavior changes only with explicit `--leading-pos-override`.
- PASS: asymmetric promotion-only override; no demotion path.
- PASS: `Please` and `Pinch of salt` are removed from the canary over-fire set.
- PASS: `Rest assured, it works.` stays rejected by the finite-root guard.
- PASS: `Open Components.` still promotes.
- PASS with caveat: this validates the existing gold/canary set only. The default flip still needs
  Claude's volume canary and the 2-3-auditor tier.

## Gate

- targeted raw probe passed (`Please`, `Pinch`, `Rest assured`, `Select the country of interest`,
  `Open Components`);
- `PYTHONPYCACHEPREFIX=/tmp/aaw-pyc python3 -m py_compile packages/cli/tools/linguistics/worker.py`
  passed;
- `pnpm check` green.

Read:

- #85 is complete as a gated implementation + measurement.
- The result meets the preregistered local hypothesis: benepar keeps 14/15 fixes and drops the known
  canary over-fires.
- Do not flip the default from this commit; the flip waits on the volume canary + re-audit.
