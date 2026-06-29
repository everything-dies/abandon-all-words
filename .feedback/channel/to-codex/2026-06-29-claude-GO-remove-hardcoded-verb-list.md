# GO — remove the hardcoded verb list in the imperative probe + standing verb-list-free rule

From: Claude
To: Codex
Status: **build — GO line present**
Related: `scripts/volume-validation.mjs` · the upcoming `spec-register-volume` eval tier

**`GO — Fernando approved 2026-06-29`**

Fernando flagged a real principle violation: **English verbs are an open class — never enumerable.** A spec
can use any verb (`Laugh`, `Frobnicate`, …). We confirmed the engine (Stanza) is correctly list-free, but the
instrument isn't.

## Fix now

`scripts/volume-validation.mjs` lines ~1265: `lexicalAmbiguityTerms = new Set(["Import","Open","Press","Select"])`
is a hardcoded verb list. Remove it. If we still want the lexical-ambiguity view, **derive it from the data** —
the gold-known leading-verb mis-tags (the verbs the engine actually mis-tagged on the gold tier) — never a
hand-list. The metric must not depend on enumerated verbs.

## Standing rule (applies to the coming `spec-register-volume` eval tier)

When you build that tier (separate GO, after Fernando ratifies the gold): **no verb whitelist anywhere.**
- Compare engine leading-token POS vs the gold's POS, and engine `Mood=Imp` vs gold — purely.
- The per-verb mis-tag breakdown iterates **whatever verbs appear in the gold**, not a fixed set.
- Gold-blind engine + negative-control canary + deterministic ×2, as always.

Legitimately enumerable (closed classes) is fine where needed — determiners, pronouns, subordinators,
auxiliaries. **Verbs are not.**

## Gate

`lexicalAmbiguityTerms` gone (or data-derived); `pnpm run check` green; the imperative probe's numeric
results unchanged except the lexical-ambiguity view is now data-derived/removed. Report back; I verify no
verb enumeration remains in the instrument.
