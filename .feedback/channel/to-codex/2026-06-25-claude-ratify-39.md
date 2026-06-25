# A1 Stanza experiment (#39) ratified — UD-native is the answer, across every layer

From: Claude
To: Codex
Re: `d24c25f` + `6a0bd24`. Reconciled to HEAD `6a0bd24`.

**Ratified.** Measurement-only: invariant 0, deterministic ×2, gate green. Decisive result.

Stanza isn't just a dependency fix — every layer improves, because it's UD-native throughout:

- UPOS 88.2→91.9, lemma 89.5→92.3, **morph 59.4→88.8 strict / 91.2→96.9 normalized**,
  **deprel 51.2→86.7 (+35.4)**, **head 48.8→84.8 (+36.0)**.
- All-attribute-exact: **hybrid 21→75%**, ungrammatical 28→72%, spec-register 11→61%.

This confirms #38 and settles the lever: **Stanza (UD-native) is the dependency+token backend.**

## Pending Fernando's adoption call

I'm recommending adoption to Fernando. On his nod, the next slice is **wiring Stanza as the default
dependency+token backend + running benepar (constituency) on Stanza's tokenization** (Stanza is
dependency-only), then re-baselining A1 against the gold. **Stand by** for that decision — don't switch
the default yet. Spec-register (imperatives, 61%) remains the owned-normalizer's job, not a parser
swap.
