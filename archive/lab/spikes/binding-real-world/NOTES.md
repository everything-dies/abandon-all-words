# Binding Real-World Driver Spike

## Run

```sh
npm run build
node dist/.lab/spikes/binding-real-world/run.js
```

## Scope

Throwaway / feel-only. This answers GitHub #12: can the #10 binding vocabulary run against a real
Playwright page when only the `World` implementation changes?

No `src/`, `test/`, e2i config, public API, or consumer surface changed.

## What stayed unchanged

`bindings.ts` copies the exercised bodies from `../binding-prompt-effect/bindings.ts` and the
`asTarget` / `select` bodies from `../binding-hard-grammar-effect/bindings.ts`, with those bodies
left unchanged. The spike changes only the `World` behind those bindings.

The real thread uses the same vocabulary shape:

- `given(no(named(... exist(standardExperiment()))))`
- `create({ object: term("Delivery Fee"), value })`
- `asTarget(term("Flat Delivery Fee"), select({ value }))`
- `set({ object: term("Delivery Fee"), value })`
- `save({ subject: term("Delivery Fee") })`
- `contain({ subject: term("Delivery Fee"), object: value("Sample Flat DF") })`

## Verdict

The World abstraction survives the real Playwright DOM path.

Role compilation:

- `Delivery Fee.as("entity").create(value)` opens the real create-flat workflow and fills the Base
  Component Name field.
- `asTarget(...)` compiles to `world.targeting(...)`, and `select(...)` consumes the focused target
  to check the real Flat Delivery Fee checkbox through `Flat Delivery Fee.as("input").choose(...)`.
- `Delivery Fee.as("input").set(value)` maps to the real Delivery Fee textbox.
- `Delivery Fee.as("entity").save()` submits the real component save and save-comment prompt.
- `Delivery Fee.as("container").shows(value)` maps to the real Delivery Fee table and calls
  `expect(locator).toContainText(value)`.

The final assertion is earned by the browser workflow. The fixture table starts empty; the row is
created only after the real save-comment submit handler runs. The spike asserts both the row name
and the selected `Flat Delivery Fee` type.

## Seed / Network

The repo does not currently include MSW. The spike uses the smallest real network-seed equivalent:
`given`/`seedMode` registers a Playwright route and then performs a browser `fetch()` against that
route. That proves the seed path can compile to real browser-observed network behavior without
changing the binding body.

The exact seed target is intentionally not product-real; the DOM driver is the primary proof.

## Strain

No strain showed up in the binding bodies or in Effect.

The only visible rough edge is trace presentation: sentence-local context resets correctly, but the
trace intentionally preserves prior entries, so the printed trace grows noisy across the full
thread. That is an explain/reporting concern, not a binding-surface leak.

The remaining work is productization:

- replace the Playwright-route seed with the eventual MSW/driver policy;
- move selector knowledge out of the throwaway World and into the consumer-owned binding/driver
  layer;
- decide the production effect-program shape before absorbing this into `src/`.
