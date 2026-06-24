# Promotion Slice 3 — the loader + default grammar pack (config surface RATIFIED)

> Promotion plan Slice 3 (`.feedback/2026-06-23T10-51-20/promotion-plan.md`). The **config surface
> is gated and now ratified by Fernando** (`.feedback/2026-06-23T10-51-20/slice-3-config-shape.md`).
> This is the slice where the **public config API finally exports** from `src/index.ts` —
> `defineConfig` + the driver factories. The **binding API primitives stay internal** (their own
> later gate). **Litmus still governs: nothing DPS-shaped in core.**

## The ratified config (four fields — `defaults` dropped)

```ts
// aaw.config.ts
import { defineConfig, playwright, msw } from "@everything-dies/abandon-all-words";

export default defineConfig({
  specs: "specs/**/*.spec.md", // glob → the prompts
  glossary: "glossary", // root → term folders (definition.md + binding.ts), nestable
  bindings: "bindings", // root → particle dirs (verbs/, prepositions/, …)
  drivers: { dom: playwright(), network: msw() }, // substrate drivers, named by capability
});
```

English is the only language, so there is **no `defaults` field**: the English grammar pack is the
**always-on base layer**, and consumer `bindings/` override per-particle via the existing dispatch
layer-policy (consumer beats default).

## Goal

1. **`defineConfig` factory + driver factories** (`playwright()`, `msw()` — `msw()` may be a thin
   stub until Slice 4) — validated, with diagnostics origin. **Exported from `src/index.ts`** (the
   ratified public config surface). The binding primitives (`binding`/`present`/`provide`/`$`)
   remain **unexported/internal**.
2. **The loader** — resolve config → walk the `specs` glob + the `glossary`/`bindings` roots → load
   colocated binding functions (terms = folders with `binding.ts`; bindings = particle dirs) →
   register drivers → layer the always-on English grammar pack (consumer overrides win) → wire the
   engine.
3. **The English default grammar pack in core** — the closed-class function words
   (`no`/`the`/`as`/`for`/`including`/`if-needed`) plus the common verbs the migrated spec needs —
   as the always-on base layer, overridable by consumer `bindings/`.
4. **Load-time diagnostics (fail loud before the browser opens):** config resolution;
   binding↔glossary coherence (a binding for a term not in the glossary → error); coverage gaps (a
   spec term with no binding → warning); driver availability.

## Prove it

**Migrate `.lab/dps` onto the config** — a real DPS spec runs end to end through _config → loader →
engine → real world_ (Slice 1/2 stack), green. The DPS glossary/bindings/specs/selectors live in the
consumer tree; the loader + grammar pack + `defineConfig` are app-agnostic core.

## Acceptance

- [ ] **`defineConfig` + driver factories**, validated, **exported from `src/index.ts`** (public
      config surface). Binding primitives stay internal.
- [ ] **Loader** discovers specs (glob) + glossary/bindings (roots), loads colocated functions,
      registers drivers, layers the default grammar pack, wires the engine.
- [ ] **English grammar pack in core** as the always-on base layer; consumer `bindings/` override
      per-particle (dispatch layer-policy).
- [ ] **Load-time diagnostics** — config / coherence / coverage / driver, fail-loud before runtime.
- [ ] **`.lab/dps` migrated onto the config** — a real spec runs through the loader against the real
      world, green.
- [ ] **Litmus** — `rg` the new core (loader, grammar pack, `defineConfig`) → no DPS
      strings/selectors. DPS specifics stay in the consumer tree.
- [ ] **Surface scope** — only the **config** surface is exported; the binding API anatomy is NOT
      (its own gate).
- [ ] **Green** — `npm run check` + `npm run test:e2i`.

## Non-goals

- Real MSW behavior (Slice 4 — `msw()` can be a thin stub here); report productization (Slice 5);
  the RFC rewrite (Slice 6); locking/exporting the binding API anatomy (its own gate);
  hot-reload/watch; multiple bindings-per-dialect.

## Why

This wires the whole thing together for a real consumer: point `aaw.config.ts` at your trees and a
spec runs. It's also the first **public surface** to ship — which is why the config shape came back
to Fernando, and why only the config (not the binding anatomy) exports here.
