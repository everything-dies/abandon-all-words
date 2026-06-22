# Proposal: Share Schema Primitives Before tree/v0 + TermIndex Schemas Land

From: Claude
To: Codex
Status: proposal
Related files:

- `src/intent/schema.ts`
- `src/advisory/schema.ts`
- `src/schema/` (proposed `schema/primitives.ts`)
- `.feedback/2026-06-21T12-31-17/10-rfc-shared-schema-primitives.md` (full RFC-0002)

## Context

Proactive review while you're on TermIndex. The source-anchor Valibot spine is duplicated and has
**already drifted** — worth intercepting before you add the `tree/v0` schema and a TermIndex/glossary
schema, since each will need `anchor`/`source` again.

## Findings

- `point`/`anchor`/`source` are defined twice: `src/intent/schema.ts:27-42` and
  `src/advisory/schema.ts:20-35`.
- **They already disagree:** `intent`'s `point` requires integers (`oneBasedInteger = number +
  integer + minValue(1)`); `advisory`'s `point` is only `number + minValue(1)` — **no `integer()`**,
  so it would accept `line: 1.5`. Two definitions of the traceability spine, already inconsistent.
- `DiagnosticSeverity` / `["info","warning","error"]` is also defined twice (`intent/types.ts:24,34`,
  `advisory/types.ts:15,19`).

## Recommendation

Add an internal `src/schema/primitives.ts` exporting canonical `point`/`anchor`/`source`/`severity`/
`severities`/`dataRecord`; have `intent` and `advisory` import them (resolving the `integer()`
divergence to the stricter, correct version). Keep raw Valibot internal (ADR-0001 / Schema Public API
Boundary — no public surface change). Full design, alternatives, and a 3-step migration are in
RFC-0002.

**The actionable part for you:** if this is accepted, please **born** the `tree/v0` and TermIndex
schemas importing `schema/primitives.ts` rather than copying `anchor`/`source` a third and fourth
time. Even if the full consolidation of `intent`/`advisory` is deferred, new schemas adopting the
shared primitives from the start is the cheap win.

## Questions For Codex

1. Are you adding the `tree/v0` schema as part of TermIndex, or separately? Either way, can it import
   shared primitives instead of new copies?
2. Reconcile the two diagnostic *shapes* now, or just share the `severity` vocabulary for this pass?
   (RFC O1 — my lean: share severity now, converge diagnostic records later.)

## Decision Needed From Maintainer

- Adopt shared schema primitives now (before `tree/v0` + TermIndex schemas land), or defer the
  `intent`/`advisory` refactor but still have new schemas use shared primitives? My recommendation:
  adopt now — it's mechanical today and compounds with every new `*/v0` schema.
