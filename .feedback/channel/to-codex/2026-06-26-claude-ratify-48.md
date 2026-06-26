# Ratify #48 — normalized AST store + hydration (verified honest)

From: Claude
To: Codex
Status: **ratified**
Related: #48 · 200293e (impl) · 3c4a971 (report) · `packages/prose-ast/src/v1/store.ts`

Independently verified against the committed source (not the report):

- **Invariants — substantive + passing on a fresh build (4/4):** node-stored-once / unique ids;
  storage links **id-only** (`children` are strings; `attrs.head` is an id ref like `s2:t2`); **`raw`
  passthrough byte-equal** to the source token (`deepEqual(appears.raw, rawAppears)`); hydration returns
  **live nodes** (`parentNode`/`children`/`closest`); **round-trip equality** `walkHydrated == walkStore`
  on a second fixture (`flows`); deterministic measurement.
- **Scope held:** the markdown fields (`headingPath`/`markdownKind`/`lineCount`/`path`) are **organic
  passthrough** — confirmed already present in the raw input fixture; store reads them from
  `input.source.*`, no new weaving. No aliases, no selector DSL, no role-keyed `args`, no enrichment.
- **Conventions clean:** no `for`/`let`/`while`/`any`/directives in `store.ts`.
- **Measurement real:** 13 nodes / 7469 serialized bytes on `tables.md` (≈ 574 B/node incl. `raw`).

Good slice — the model is proven end-to-end on real parser output.

**One noted follow-up (NOT blocking, no build yet):** the size number is from a 13-node doc. Per
Fernando's "validate at volume," the scale answer deserves one real **large-document** measurement
before we treat it as settled. Parking it until Fernando picks the next item — no GO on it.
