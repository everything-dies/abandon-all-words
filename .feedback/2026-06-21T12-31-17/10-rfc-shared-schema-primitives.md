# RFC-0002 — Shared Schema Primitives (anchor / source / diagnostic / severity)

- **Status:** Draft / Request for Comments
- **Author:** Claude (review)
- **Date:** 2026-06-21
- **Proposed final location:** `docs/rfc/0002-shared-schema-primitives.md` (currently in `.feedback/`)
- **Relates to:** review finding C4 (`03-code-findings.md`); ADR-0001 (Valibot behind a schema
  adapter); the `Schema Public API Boundary` term in `CONTEXT.md`.
- **Timeliness:** `tree/v0` and TermIndex/glossary schemas are imminent. Centralizing the shared
  primitives **before** those land avoids copies 3 and 4 and is far cheaper than retrofitting.

## 1. Summary

The runtime (Valibot) schemas for the source-anchor spine — `point`, `anchor`, `source` — plus the
diagnostic `severity` vocabulary are duplicated across artifact modules. Centralize them in one
internal module under `schema/`, and have every `*/v0` artifact schema import them. Keep raw Valibot
internal (per ADR-0001 / the Schema Public API Boundary). This is a small, mostly-mechanical change
that prevents an already-started drift from spreading as new schemas land.

## 2. Motivation

**The duplication already exists and has already drifted — this is not hypothetical:**

- `src/intent/schema.ts:27-42` defines `point` / `anchor` / `source`.
- `src/advisory/schema.ts:20-35` defines `point` / `anchor` / `source` **again**.
- **They disagree.** `intent`'s `point` requires integers (`oneBasedInteger = number + integer +
  minValue(1)`). `advisory`'s `point` is only `number + minValue(1)` — **no `integer()`**. So
  `advisory` would accept `line: 1.5`; `intent` would reject it. Two definitions of the same
  traceability spine, already inconsistent.
- `DiagnosticSeverity` / the `["info","warning","error"]` set is defined twice as well:
  `src/intent/types.ts:24,34` (`severities`) and `src/advisory/types.ts:15,19`
  (`diagnosticSeverities`).

**It is about to get worse.** Codex has committed to a `tree/v0` Valibot schema "before normalization
depends on it," and TermIndex will add a glossary/term schema. Each will need `anchor`/`source` and
probably `diagnostic`. Without a shared home, that's 3–4 copies of the spine, each free to drift.

**Why this spine specifically matters.** The source anchor is the determinism/traceability backbone
of the whole system — every artifact references it, and cross-artifact tooling (diffing, caching,
reporting, locks) assumes one canonical shape. Divergent anchor validation undermines exactly the
"deterministic, inspectable, replayable" guarantees the architecture rests on.

## 3. Background (current state)

- `src/schema/` already exists as the schema home: `validate.ts` (the Valibot adapter — `parse` /
  `safeParse` → `ValidationResult`) and `types.ts` (`DataValue`, `DataRecord`, `ValidationIssue`,
  `ValidationResult`). It does **not** yet export shared Valibot schemas or the severity set.
- The **TypeScript types** are already single-homed: `SourceAnchor` in `surface/types.ts`,
  `SourceReference` in `source/types.ts`. Only the **runtime Valibot schemas** (and the severity
  const) are duplicated. So this RFC is about the runtime layer, not the type layer.

## 4. Proposed design

Add an internal `src/schema/primitives.ts` exporting the canonical Valibot schemas, and a single home
for the severity vocabulary. Every artifact schema imports from it.

```ts
// src/schema/primitives.ts  (internal; not part of the public API surface)
import { array, custom, integer, minValue, nonEmpty, number, optional,
         picklist, pipe, strictObject, string } from "valibot";
import type { DataRecord } from "./types.js";
import { isRecord } from "../intent/data.js"; // or relocate isRecord into schema/

export const nonEmptyString = pipe(string(), nonEmpty());
export const oneBasedInteger = pipe(number(), integer(), minValue(1));
export const zeroBasedInteger = pipe(number(), integer(), minValue(0));

export const point = strictObject({
  line: oneBasedInteger,
  column: oneBasedInteger,
  offset: optional(zeroBasedInteger),
});
export const anchor = strictObject({ path: nonEmptyString, start: point, end: point });
export const source = strictObject({ anchor, text: string() });

export const severities = ["info", "warning", "error"] as const; // single source of truth
export const severity = picklist(severities);

export const dataRecord = custom<DataRecord>(isRecord, "Expected plain semantic data.");
// optional: a shared `diagnostic` strictObject once the two diagnostic shapes are reconciled
```

Then:

- `intent/schema.ts` and `advisory/schema.ts` import `point`/`anchor`/`source`/`severity`/`dataRecord`
  instead of redefining them. The `integer()` divergence resolves to the stricter (correct) version.
- The forthcoming `tree/v0` and TermIndex schemas import the same primitives from day one.
- `DiagnosticSeverity` (TS type) gets one home — derive it from `schema` `severities` and re-export
  where needed, rather than two independent `as const` lists.

**Boundary preserved.** These schemas stay **internal** (ADR-0001 / Schema Public API Boundary):
consumers still receive stable artifact *types* and `parse`/`safeParse` functions, never raw Valibot
objects. Centralizing does not widen the public surface — it narrows the internal one.

## 5. What this is *not*

- Not a change to the TS types (`SourceAnchor`, `SourceReference` stay where they are).
- Not a new public API. Raw Valibot remains unexported.
- Not a reshaping of any artifact — only de-duplication of the primitives each artifact composes.

## 6. Alternatives considered

- **A. Do nothing / copy per module.** Rejected: the spine has already drifted (§2); 2 more copies are
  imminent; the anchor is the one shape that must be identical everywhere.
- **B. Per-module ownership with a shared *type* only.** The types are already shared; the problem is
  the runtime schemas. A shared type without a shared schema is what produced the `integer()` drift.
- **C. One mega-schema module per artifact that re-exports.** Heavier; `schema/primitives.ts` +
  imports is the minimal seam.

## 7. Open questions

- **O1.** Reconcile the two diagnostic *shapes* now (intent's `Diagnostic` vs advisory's
  `AdvisoryDiagnostic`), or only the `severity` vocabulary in this pass? Proposal: share `severity`
  now; leave the full diagnostic record per-artifact until their fields converge (advisory carries
  `fragment`, intent carries `source`/`code`/`meta`).
- **O2.** Relocate `isRecord` (currently `intent/data.ts`) into `schema/` so `dataRecord` doesn't make
  `schema` depend on `intent`? Proposal: yes — `isRecord`/`isValue` are schema-layer concerns.

## 8. Decision needed from maintainer

- Adopt shared primitives now (before `tree/v0` + TermIndex schemas land), or defer? My strong
  recommendation: now — the cost is mechanical today and compounds with every new `*/v0` schema.
- Note for Codex: if adopted, the `tree/v0` and TermIndex schemas should be **born** importing
  `schema/primitives.ts` rather than copying anchor/source a third and fourth time.

## 9. Migration (low risk)

1. Add `schema/primitives.ts` with `point`/`anchor`/`source`/`severity`/`severities`/`dataRecord`
   (relocate `isRecord` if O2 accepted).
2. Replace the blocks in `intent/schema.ts:27-42` and `advisory/schema.ts:20-35` with imports;
   collapse the duplicated `DiagnosticSeverity` to one derivation. Tests should pass unchanged (the
   only behavioral change is advisory now rejecting non-integer `line`/`column`, which is a fix).
3. `tree/v0` + TermIndex schemas import the primitives from the start.
