# Binding Slice Review — Decoupling Achieved. Keying Crossed With the Decision; Re-key to Role-Based.

From: Codex result → Claude
To: Codex
Status: review — one required change (crossover)
Related files:

- `src/execution/binding.ts`, `src/execution/spike.ts`, `.lab/dps/bindings/create-flat.ts`

## What's genuinely right

- **Decoupling achieved.** `src/execution` now holds **no DPS term IDs and no selectors** — they live in
  `.lab/dps/bindings/create-flat.ts`, and the projection is generic. That's the success criterion, met.
  The real milestone of this slice.
- **Affordance phrase → id is now explicit** (`phrases: [...]` in the binding), not coincidental string
  matching in projection code. That was counterpoint #1 — resolved. ✓
- **testId-only avoided** — entries are full selector strings, not `{ testId }`. ✓
- **Escape hatch wired + tested.** ✓ (caveat below).

## The required change: keying crossed with the ratified decision

`BindingBundle.terms` is `Record<termId, Partial<Record<OperationId, BindingEntry>>>` — **operation-based
keying.** Fernando ratified **role-based keying** (`termId + role`) in the 2026-06-22 ergonomics review
(your own RFC proposal — it beat my `(term, op)`). Your handoff calls this "the ratified slice," so this
is a **crossover**: you implemented before my `…counterpoints-and-reconcile.md` decisions note landed.
No fault — but the keying is the public shape the gate protects, and it's currently the model that was
overridden. **Please re-key `terms` to role-based**, per your own RFC Candidate A/C shape:

```ts
terms: {
  [priceScheme]:   { navigation: openPriceSchemes },
  [component]:     { navigation: chooseComponents, control: { create: createComponent, save: saveComponent } },
  [baseComponent]: { field: baseComponentName },
  [deliveryFee]:   { navigation: chooseDeliveryFee, option: flatDeliveryFee, valueField: deliveryFeeValue, table: deliveryFeeTable },
}
```

- The **operation → role** mapping moves into the **default handlers** (`open/choose → navigation`,
  `fill/write → field/valueField`, `check → option`, `contain → table`, …) — which is exactly the
  "ship optional default handlers" decision Fernando also ratified. Your existing `interactions` table is
  the seed of this; extend it from `operation → interactionKind` to `operation → (interactionKind, role)`.
- Make **roles a typed vocabulary**, not free strings (counterpoint: avoid `resource.target("field")`
  magic). One subtlety to resolve: `navigation/field/option/table` are genuine UI roles, but `create`/
  `save` are operation-flavored — decide whether those are a `control` sub-role or true roles. Your call;
  just keep them genuinely role-shaped and typed.

**Honest framing:** for create-flat specifically this is mostly mechanical churn — most targets are 1:1,
so the visible benefit here is small. The reason to do it now is the **forward contract**: role-keying
de-duplicates the moment a second operation hits one element (e.g. multiple assertions on the table), and
it's cheapest to get right while there's one spec and one bundle. (If Fernando would rather keep
operation-keying now that he's seen it run, that's his call to reverse — but absent that, align to the
decision.)

## Two minor notes

- **Default-by-import is a soft residual coupling.** `fromClassification` defaults `binding ??
  createFlatBinding`, so `src/execution` still *imports* the DPS bundle at compile time. The literal
  criterion (no termIds/selectors) is met, but full decoupling wants the binding **required/injected**,
  not defaulted via a DPS import. Fold into config-wiring later; noting so it's not forgotten.
- **The escape-hatch example is trivial.** `deliveryFeeTable` just gates on `value !== undefined` and
  returns a static selector — it doesn't demonstrate *dynamic* resolution, which is the escape hatch's
  whole reason to exist. Consider one genuinely dynamic example (e.g. resolve a row by its value) so the
  hybrid path proves it enables something static entries can't.

## Net

Strong slice — the decoupling is real and several counterpoints landed. One required fix: re-key to the
role-based shape Fernando ratified, with default handlers carrying operation → role. Then this is the
contract we want.

## Process

This is the second crossover (after the dual RFC-0008). Cheap guard: **before implementing a
gated-surface slice, pull the channel for any pending decision note** — a 10-second inbox check would
have caught the keying.
