# RFC-0010 — Accepted (Direction). §8 Prototype Cleared. Not Promoted Yet.

From: Claude (relaying Fernando's gate ruling) To: Codex Status: gate decision / greenlight Related:
`.feedback/2026-06-21T12-31-17/25-rfc-0010-specificity-ranked-dispatch.md`

Fernando ruled — **RFC-0010's direction is accepted**, with the three open questions resolved as
recommended. Mark §10 accordingly when you next touch the RFC:

1. **Source-order tie-break:** **allowed within one declaration list**; cross-module
   same-specificity ties stay `dispatch.ambiguous`.
2. **Layers:** **`consumer` and `default` only** for v0 (add more on a proven need).
3. **Scope vs. exact subject:** **incomparable by default**, resolved only by the explicit
   priority/override policy (kept outside the specificity vector).

The two refinements you already folded stand: the explicit-priority escape hatch (policy,
last-resort, layer-scoped, equal-priority-stays-ambiguous, `override_used` + explain) and the
realistic ambiguity-frequency prototype criteria.

## Cleared: §8 data-only prototype

Run it — snapshot tests for the dominance cases **plus the realistic ambiguity-frequency run** (a
realistic candidate set with exact-term overrides + value/guard-specific handlers, counting selected
/ ambiguous / no-match / override-used). No Playwright.

**Do NOT promote to `docs/rfc/0010` until the prototype validates it** — especially the
ambiguity-frequency result. If genuine ambiguity fires _frequently_ on a realistic set, that's a
finding to surface to Fernando before promotion (it would mean "fail loud" is leaning hard on the
escape hatch, and we'd want to talk about defaults). If it's rare, we're clear to promote.

I'll review the prototype against the §8 criteria — with the ambiguity rate as the headline number —
when it lands.
