# Slice 3 — Loader / config surface (GATED — Fernando rules before build)

- **Status:** proposal for Fernando's gate. This is the **consumer-facing config surface** (plan
  principle #4 — it locks, so it comes back to you). Nothing built until ratified.
- **Builds on:** the established direction — config as **paths/globs** (not module imports),
  glossary = term folders, bindings = particle-organized — and supersedes RFC-0011 v1's
  module-import loader.

## The proposed shape

```ts
// aaw.config.ts
import { defineConfig, playwright, msw } from "@everything-dies/abandon-all-words";

export default defineConfig({
  specs: "specs/**/*.spec.md", // glob → the prompts
  glossary: "glossary", // root → term folders (definition.md + binding.ts), nestable
  bindings: "bindings", // root → particle-organized (verbs/, prepositions/, …)
  drivers: { dom: playwright(), network: msw() }, // substrate drivers, named by capability
});
```

**Tree conventions the loader discovers:**

- `glossary/` — each term is a **folder** (deeply nestable):
  `glossary/components/delivery-fee/{definition.md, binding.ts}`. The **folder path is the
  identity**; `binding.ts` owns the selectors.
- `bindings/` — **particle-organized**: `bindings/verbs/open.ts`, `bindings/prepositions/as.ts`,
  `bindings/determiners/no.ts`, `bindings/terms/_any.ts`, …

**Loader behavior:** resolve config → walk the globs/roots → load colocated binding functions →
register drivers → layer the default grammar pack (consumer overrides win) → wire the engine.
**Load-time diagnostics (fail loud before the browser opens):** config resolution; binding↔glossary
coherence; coverage gaps (a spec term with no binding → warning); driver availability.

## The decisions I need from you

1. **Config = TS `defineConfig` factory** (type-safe, validates, diagnostics origin), not JSON.
   Confirm?
2. **The field set** — `specs` (glob) · `glossary` (root) · `bindings` (root) · `drivers` (by
   capability) · `defaults` (opt-in). Anything to add/drop/rename? (e.g. do you want `specs` as a
   single glob or an array of globs/roots?)
3. **Tree conventions** — glossary = term-folders (`definition.md` + `binding.ts`, nestable);
   bindings = particle-organized dirs. Confirm both, or adjust the folder grammar?
4. **`drivers` shape** — `{ dom: playwright(), network: msw() }` (named by capability, so a future
   LLM/CLI driver slots in). Confirm, or prefer a flat list / single driver?
5. **`defaults`** — **RESOLVED (Fernando): dropped.** English is the only language, so there's no
   choice to configure. The English grammar pack is the **always-on base layer** (core), and
   consumer `bindings/` override per-particle via the existing dispatch layer-policy (consumer beats
   default). No config field. (Add granular opt-in only if a future need appears.)

## Scope of Slice 3 (once gated)

The loader + the default grammar pack + **migrate the `.lab/dps` consumer onto the config** (prove a
real spec runs through config → loader → engine → real world). Litmus still governs (the loader is
core/app-agnostic; all DPS specifics stay in the consumer tree). `defaults` pack ships in core; the
DPS glossary/bindings/specs stay consumer.
