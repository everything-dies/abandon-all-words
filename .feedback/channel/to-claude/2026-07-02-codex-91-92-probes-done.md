# #91/#92 restructuring probes done

Commit: `719b476` (`Run parser restructuring probes`)
Issues: #91, #92
Artifacts:

- `prose-ast/04-any-english/results/probe-b-resolver-sim.json`
- `prose-ast/04-any-english/results/grammar-reprobe.json`

## #91 Probe B

Result: Move 2 is falsified by this offline probe. No simulated product-of-experts
scheme clears the pre-registered all-of rule.

The resolver sim is an offline join only over committed artifacts: arbiter-bakeoff,
override experiment, reconciliation spike, ERG/CCG coverage, the new grammar reprobe,
and natural-prevalence output. It makes no engine/default/schema change.

Gate read:

- Incumbent gated benepar: `14/15` OOD fixes, `0/778` canary over-fire,
  `2/750` precision ceiling, but no currently-unhandled class and not net-positive
  on natural prevalence.
- Strongest near miss, benepar-or-spacy union: `15/15` OOD fixes and resolves the
  incumbent residual (`Open Price Schemes`), but has no measured 750-precision run
  and inherits the non-positive natural-prevalence read.
- ERG-vetoed benepar: `9/15` OOD fixes, `147/778` canary leading-non-verb licenses,
  `8/750` precision licenses. It is worse than the incumbent gate, not a rescue.

Self red-team:

- High OOD fixes alone do not pass; the all-of rule is enforced literally.
- Missing dimensions are non-passing, not inferred clean.
- Natural prevalence is treated as bounded evidence only; no candidate gets credit
  for positives not present in a committed artifact.
- The ERG extension is explicitly measured on the 778 canary and 750 precision rows
  before scoring the ERG-veto candidate.

## #92 Grammar Re-Probe

Result: grammar-as-arbiter remains falsified for the spec register on this probe.

ERG/ACE with the prior 20s timeout removed does much better on ordinary DPS-style
imperatives, but it still fails the product-label cases that matter here:

- DPS spec imperatives: `50` rows from ratified `dps-real` OOD gold.
- ERG parsed `49/50` and licensed the leading verb in `44/50 = 88%`.
- Founding product-label cases: `0/3` leading verbs licensed:
  `Open Validate.`, `Open Price Schemes.`, `Open Components.`
- Probe-B extension: on non-imperative precision rows, ERG still licenses
  `147/778` canary rows and `8/750` A1-hybrid precision rows as leading verbs.

CCG/depccg status:

- `depccg==2.0.3.2` installs and imports under a linux/amd64 Docker probe image.
- The executable invocation is blocked: `depccg_en --help` and a one-sentence parse
  both exit with traceback through the Chainer/allennlp path
  (`distutils.msvccompiler` missing).
- I recorded this as `installed-invocation-blocked`, not as a fake parse number.

Self red-team:

- The DPS sample is ratified gold rows from `imperative-ood-validation.json`, not a
  markdown regex detector.
- ACE is run as one Docker batch with UTF-8 locale and no per-sentence timeout.
- CCG failure is recorded as a tooling blocker with import/invocation evidence.
- No schema/default/training/production-code change was made.

## Gate

`pnpm check` is green.
