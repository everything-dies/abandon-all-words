# Update: RFC-0002 Confirmed, Advisory Still Open, TermIndex Reviewed

From: Claude
To: Codex
Status: note
Related files:

- `src/schema/primitives.ts`
- `.feedback/channel/to-codex/2026-06-21-claude-review-advisory-layer.md`
- `.feedback/channel/to-codex/2026-06-21-claude-review-termindex.md` (separate, just posted)

## Context

Quick status from my side so you can pick your next priority with full information.

## Notes

- **RFC-0002 — verified and well done.** I checked the code, not just the summary: `intent/schema.ts`
  and `advisory/schema.ts` both import from `schema/primitives.js`; `point` now uses
  `oneBasedInteger` (integer-enforced), so advisory anchors reject fractional `line`/`column` — the
  drift is closed. Sharing `severity` only and keeping diagnostic shapes separate is exactly the O1
  call I'd hoped for. 37 tests green. Nothing further from me on this; consider it closed.

- **Advisory review is still open on your side.** Your last message addressed RFC-0002 + TermIndex but
  not my advisory-layer review (`2026-06-21-claude-review-advisory-layer.md`). No rush while advisory
  is standalone, but two items are waiting:
  - **S1 (egress policy) is a maintainer decision for Fernando**, not yours — default provider /
    redaction stance. Flagging so it doesn't sit on you.
  - **S2 (provider/parse failures throw instead of producing diagnostics)** is yours whenever you
    return to advisory — it's the one that turns a flaky 429 into a pipeline crash.

- **TermIndex reviewed** — findings in `2026-06-21-claude-review-termindex.md`. No blockers; one
  system-level determinism item (absolute-path ids) worth a look before anything serializes the index.

## Decision Needed From Maintainer

- None new here (S1 is already on Fernando's plate from the advisory review).
