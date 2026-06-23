# RFC-0011: Dialect + Binding Loader Surface

- **Status:** Draft for Fernando's ergonomics-gate review (options + recommendations; nothing
  locked)
- **Proposed final location:** `docs/rfc/0011-dialect-binding-loader-surface.md`
- **Decision owner:** Fernando — this is the **first genuinely consumer-facing surface** since
  RFC-0008.
- **Relates to:** RFC-0008 (binding shape), RFC-0009 (dialect ≠ binding; spec-as-program), RFC-0010
  (dispatch; the provisional `__dispatch` hints).

## 1. Problem

Everything we've built — binding, dispatch, lowering — is internal/provisional. **Nothing is yet
shaped as something a real org could wire up without us beside them.** This RFC designs the _loader
surface_: how a consumer points AAW at their **dialect** (how to read their specs) and their
**binding** (how to execute against their app), what those modules export, how defaults and dispatch
hints are expressed, and what the loader validates before runtime. The bar is: **a competent dev can
wire this from the docs alone.**

## 2. The seven questions

### Q1 — How does config point to a dialect and a binding bundle?

- **(A) JSON config** (`.aaw/config.json`) with string paths. Simple, but bindings are _code_
  (handlers are functions), so JSON can only hold paths and loses type-safety.
- **(B, recommended) A TS config module** (`aaw.config.ts`) exporting `defineConfig({...})` that
  references the dialect + binding as **imported modules**. Type-safe, lets the config point at real
  code, familiar (Vite/Vitest style).

> **Rec: B.** Bindings are code; the config should be code that imports them.

### Q2 — Dialect and binding: separate modules or one project module?

- **(A, recommended) Separate.** A `dialect` module (glossary + conventions) and a `binding` module
  (resources/handlers for one app target). Honors RFC-0009's ratified **Dialect ≠ Binding** split:
  _one dialect → many bindings_ (web/mobile/staging).
- **(B) One project module.** Fewer files, but couples the spec language to one app and blocks
  reuse.

> **Rec: A.** It's already ratified in RFC-0009; the loader should reflect it. v0 = one dialect +
> one binding, but as _distinct_ modules.

### Q3 — What does a binding module export?

- **(A) A plain `BindingBundle` object.** What we have now; no validation, easy to malform.
- **(B, recommended) `defineBinding({...})`** — a factory that **validates** the shape, supplies
  types, cross-checks `termId`s against the dialect glossary, and is the natural home for dispatch
  hints.

> **Rec: B.** Same reasoning as `defineConfig` — a factory gives validation + types + a place to
> attach metadata, and it's where load-time diagnostics (Q6) originate.

### Q4 — How are defaults opted into?

- **(A) Manual spread** (`handlers: { ...defaultBrowserHandlers, ... }`). What the lab does now —
  clunky, and it caused the layer-promotion bug #6 had to de-dup.
- **(B, recommended) An explicit opt-in** — `defineConfig({ defaults: "browser" })` (or
  `useDefaults` on the binding). The loader adds defaults as the **default _layer_** (RFC-0010),
  _not_ spread into the consumer layer, so the dispatch layer-policy handles suppression cleanly —
  no manual spread, no de-dup.

> **Rec: B.** It's cleaner, keeps defaults clearly optional (RFC-0008), and uses the #6 layer policy
> exactly as designed.

### Q5 — Where do provisional dispatch hints (priority/scope/layer) live?

- **(A) Inline on every resource/handler entry.** Convenient, but clutters the common (hint-free)
  case.
- **(B, recommended) An optional `dispatch` block** in `defineBinding` (e.g.
  `dispatch: { handlers: { assertion: { provide: { priority: 10 } } } }`), kept **separate** from
  the core resource/handler shape and **explicitly provisional** (RFC-0010's candidate IR is still
  provisional).

> **Rec: B.** Keep the common case clean; hints are advanced + opt-in; clearly marked provisional so
> we can evolve them without breaking the core binding shape.

### Q6 — What diagnostics does config/loading produce _before_ runtime?

Load-time, source-anchored where possible — the "fail loud before the browser opens" stance:

1. **Config resolution** — missing/malformed config, unresolved dialect/binding references.
2. **Binding ↔ dialect coherence** — a binding `termId` not declared in the dialect glossary →
   error.
3. **Coverage gaps** — specs reference terms/operations with **no binding** → warning _before_
   runtime (the bind-time coverage diagnostic we flagged in RFC-0008).
4. **Dispatch hints** — invalid `layer`/`scope`/`priority`.

> **Rec: ship 1–3 in v0; 4 as the hints surface firms up.** These are the consumer's first feedback
> loop — they should be precise and early.

### Q7 — What's explicitly out of scope for v0?

Multiple bindings per dialect (web+mobile); plugin/package layers (the deferred RFC-0010 named
layers); hot-reload/watch; the _full_ dispatch-hint surface; non-Playwright executors / MSW /
multi-substrate loaders (RFC-0009 substrates are future); auto-discovery of bindings (v0 uses
explicit references).

## 3. Concrete sketch (provisional names)

```ts
// aaw.config.ts
import { defineConfig } from "@everything-dies/abandon-all-words";
import { dpsDialect } from "./dialect";
import { createFlatBinding } from "./bindings/create-flat";

export default defineConfig({
  specs: "./specs",
  dialect: dpsDialect,
  binding: createFlatBinding, // one app target for v0
  defaults: "browser", // opt into default browser handlers (default layer)
});

// dialect.ts — how to READ specs (RFC-0009)
export const dpsDialect = defineDialect({
  glossary: "./glossary", // term definitions (Markdown)
  // section/role conventions, operation vocab, style rules
});

// bindings/create-flat.ts — how to EXECUTE against one app (RFC-0008)
export const createFlatBinding = defineBinding({
  dialect: dpsDialect, // referenced for termId validation (Q6.2)
  resources: {
    terms: {
      /* DeliveryFee.table → testId(...) */
    },
    affordances: {
      /* … */
    },
  },
  handlers: {
    /* provide, fill, … */
  },
  dispatch: { handlers: { assertion: { provide: { priority: 10 } } } }, // optional, provisional
});
```

## 4. Decisions I need from you

The recommendation above is **B/A/B/B/B + ship-diagnostics-1–3 + that out-of-scope list**. The ones
most worth your explicit ruling, because they shape the consumer's mental model:

1. **TS config module vs JSON** (Q1) — I strongly favor TS; confirm?
2. **`defineBinding`/`defineDialect`/`defineConfig` factories** (Q3) vs plain objects — confirm the
   factory direction?
3. **Defaults as an opt-in _layer_** (Q4) vs manual spread — confirm?
4. **Dispatch hints in a separate provisional `dispatch` block** (Q5) — confirm, or prefer inline?
5. **v0 scope line** (Q7) — anything you'd pull _in_ or push _out_?

Once you rule, the next step is the **smallest loader slice**: implement
`defineConfig`/`defineBinding`/ `defineDialect` + the loader + diagnostics 1–3, migrate the DPS lab
onto it, keep `e2i` green. No new behavior — just the consumer-facing shape around what already
works.
