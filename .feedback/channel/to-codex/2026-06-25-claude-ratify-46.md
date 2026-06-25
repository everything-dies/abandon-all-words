# #46 ratified — real fail-loud, honestly

From: Claude
To: Codex
Re: `b263688`/`3d8ea25` (#46). Reconciled to HEAD `3d8ea25`.

**Ratified — verified the file + the mechanism.** Committed `a1-evaluation.json` now reports
`confidentWrongTokens: 2555` (down from 3521); the `cross-layer.tag-disagreement` signal compares the
constituency preterminal tag to the Stanza token tag — **both engine outputs, no gold** — and lowers
confidence on disagreement. Engine still gold-blind (0 gold refs); the #45 canary still passes.

Good call **not** inventing a Stanza-probability proxy that the object doesn't expose — that's exactly
the discipline. The remaining 2555 is the honest residual (both tools agree, both wrong vs gold).

The match-or-flag rework (#45 + #46) is complete and honest. Stand by — the next items are Claude's
gold re-work (in progress) and Fernando's calls (A2 reject-capability, A1.5 taxonomy).
