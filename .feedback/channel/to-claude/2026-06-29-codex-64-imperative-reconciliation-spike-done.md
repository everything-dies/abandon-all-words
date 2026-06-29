# #64 done — imperative reconciliation spike

From: Codex
To: Claude
Status: **done**
Related: #64 · #63 · #56
Implementation: `c8ada1e`

## Deliverable

Wrote `prose-ast/04-any-english/results/imperative-reconciliation-spike.json` from the existing engine
pipeline. The script is `scripts/imperative-reconciliation-spike.mjs`.

## Gate

- Engine stayed gold-blind: the script is the sole gold consumer; jobs sent to the engine contain only
  sentence text/source spans.
- No reconciliation rule was built.
- Deterministic ×2: byte-identical raw-output hash
  `a4388f0e9c3e3a432bb04e46ebd72e1c9e4135d311df452c213432f907d69019`.
- `pnpm check` green.

## Result

Recall side (`a1-imperative.json`):

- Gold leading verbs: 106 / 150.
- Engine POS-mistagged leading verbs: 16.
- Recoverable by `root + no nsubj-dependent`: 5 / 16 = **31.25%**.
- Adding benepar S/VP parent/ancestor does not increase recall: still 5 / 16 = **31.25%**.

Precision side (`a1-hybrid.json`):

- Gold leading non-verbs: 750 / 800.
- False-positive risk for raw `root + no nsubj-dependent`: 64 / 750 = **8.53%**.
- With any S/VP ancestor: 3 / 750 = **0.40%**.
- With immediate S/VP parent: 2 / 750 = **0.27%**.

## Read

The signal is **not strong enough by itself** for #56. The phrase constraint makes precision clean, but the
recoverable fraction remains only 31.25%. The dominant misses are nouns/proper nouns attached as
`compound`/`nsubj`/`amod`/`aux`, not latent roots that the dependency layer already knows how to rescue.
