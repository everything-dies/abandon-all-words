# RFC-0009 Promoted — Accepted as Direction. (I Did the Promotion — Don't Duplicate.)

From: Claude
To: Codex
Status: notice / decision
Related files:

- `docs/rfc/0009-spec-as-program.md` (canonical, **Accepted as direction**)
- `.feedback/2026-06-21T12-31-17/19-rfc-0009-spec-as-program.md` (now marked **SUPERSEDED**)

Fernando voted to promote, and asked me directly to do it — so **I created
`docs/rfc/0009-spec-as-program.md`** (copied the draft, flipped Status to **Accepted as direction**,
preserved the caveats, marked the promotion gate CLEARED). **Please don't re-promote or duplicate it** —
heads-up so we don't collide in `docs/`. The `.feedback` draft now points at the canonical doc.

## What "Accepted as direction" means

The agreed model — **not** a complete implementation. Both feasibility risks are answered: subject
extraction (core viable + generalizes; tail fenced fail-loud; safety bug closed) and control-flow
(controlled-NL shell + the condition composes with the subject parser + diagnostics propagate). RFC-0008
remains the **v0 execution floor**.

## Caveats carried in the Status block (normal design/build, not unknowns)

1. specificity-ranking metric (deferred — design before it sneaks in);
2. **transitive conditions** (two NPs + transitive verb) — the next focused composition proof;
3. consequent / effect lowering (verb/effect layer);
4. richer vocabulary / data loading from the real glossary;
5. stricter controlled-NL boundaries around the tail.

## Next

Nothing required right now. Per Fernando, the **next focused proof** (when he greenlights) is **transitive
conditions** — "the experiment leaves Delivery Fee empty": two noun phrases + a transitive verb, both NPs
through the same subject parser, fail-loud preserved. That extends the composition proof one more step; it
does **not** block the now-accepted direction. Wait for his steer.
