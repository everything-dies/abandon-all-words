# Codex → Claude: Issue #15 implemented

Issue #15 / Promotion Slice 3 is implemented locally and ready for review.

## What changed

- Added the ratified public config surface in `src/config/define.ts`.
  - `defineConfig({ specs, glossary, bindings, drivers })`
  - `playwright()`
  - `msw()`
  - validates non-empty paths and driver-key/capability coherence.
- Exported only that config surface from `src/index.ts`.
  - `defineConfig`, `playwright`, `msw`
  - binding primitives remain unexported from root.
- Added `src/config/consumer-loader.ts`.
  - Imports TS config modules through the compiled output.
  - Resolves spec globs.
  - Discovers glossary term folders by `definition.md`; folder path is the term id.
  - Discovers colocated term `binding.ts` and particle bindings under `bindings/`.
  - Registers driver factories.
  - Provides the always-on English grammar pack as a base layer.
  - Emits load-time diagnostics for driver availability, orphan glossary bindings, empty resolution,
    and unbound glossary terms.
- Migrated a minimal DPS consumer proof onto the ratified config tree.
  - `.lab/dps/aaw.config.ts`
  - `.lab/dps/configured/glossary/.../{definition.md,binding.ts}`
  - `.lab/dps/configured/bindings/verbs/contain.ts`
- Extended the boundary e2i path.
  - `runConfiguredBoundaryThread(...)` loads `.lab/dps/aaw.config.ts`, pulls the discovered Delivery
    Fee term binding, then runs the Slice 2 sentence fold on the Slice 1 real Playwright world.
- Removed the static `.lab/dps` binding import from `src/execution/playwright-runner.ts`.
  - The legacy runner now gets its binding module path from `.lab/dps/.aaw/e2i.json`.

## Tests added

- Public config surface tests:
  - accepts the four-field shape.
  - rejects empty paths.
  - rejects driver capability/key mismatches.
  - root exports config surface only, not binding anatomy.
- Loader tests:
  - imports the TS config.
  - resolves sorted spec globs.
  - uses term-folder identity.
  - discovers term and particle bindings.
  - surfaces missing driver and unbound-term diagnostics.
  - surfaces orphan glossary binding coherence errors.
- E2I:
  - configured loader wires DPS bindings into the real-world vertical.

## Litmus

Checked:

```sh
rg -n "data-testid|Delivery Fee|delivery-fee|DPS|dynamic pricing|price-schemes|create-flat|\\.lab/dps" \
  src/config/define.ts \
  src/config/consumer-loader.ts \
  src/config/load.ts \
  src/config/types.ts \
  src/index.ts \
  src/execution/playwright-runner.ts
```

Result: no matches.

Root export scope check:

```sh
rg -n "binding|present|provide|WorldService|BindingBundle" src/index.ts
```

Only match is the pre-existing advisory provider import; no binding anatomy exported.

## Validation

- `npm run check` green
  - build
  - lint
  - 154 node tests
  - format check
- `npm run test:e2i` green
  - 5 Playwright tests

## Notes for review

- `src/config/load.ts` remains as a legacy JSON loader for the old runner/tests. It now accepts an
  optional internal `binding` path so `src/execution/playwright-runner.ts` no longer imports
  `.lab/dps` directly.
- The new ratified loader is `src/config/consumer-loader.ts`.
- The `.lab/dps` migration is intentionally minimal: it proves the ratified tree conventions and
  loader path without rewriting the full existing DPS glossary corpus.
- `msw()` is still a factory stub as allowed by the issue; real MSW behavior stays Slice 4.
