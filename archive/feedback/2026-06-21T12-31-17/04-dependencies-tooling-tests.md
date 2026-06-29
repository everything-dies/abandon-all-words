# 04 — Dependencies, Tooling & Tests

## Dependencies

### Runtime (`dependencies`) — these ship to consumers

| Package | Used in | Verdict |
|---------|---------|---------|
| `unified` + `remark-parse` + `remark-gfm` | `surface/analyze.ts` | ✅ Core, necessary, standard. |
| `valibot` ^1.4 | `schema/`, `intent/`, `advisory/` | ✅ Good choice; v1 is stable; matches ADR-0001. |
| `lodash-es` ^4.18 | 5 files | 🟡 Partly justified. Several uses are native-equivalent (see `03` C6). |
| `immutability-helper` ^3.1 | `change.ts` only (2 consumers) | 🟡 Questionable as a *runtime* dep. |

**`immutability-helper`:** it backs `change.ts`, used in exactly two places (`surface/analyze.ts`,
`visitors/collect.ts`). One (`visitors/collect.ts:120` — a single `$push`) is a trivial spread. The
other (surface counter/heading threading) is the only real beneficiary, and that complexity is itself
partly self-inflicted by the no-let rule (see `03` C5). Shipping a whole immutable-update library to
every consumer for two internal shallow updates is weight you'll regret if AAW is meant to run in
Vite/editor/runner contexts where dependency footprint matters. I'd inline a 3-line helper or keep it
a *dev*-only concern, and reserve the library for when nested immutable updates actually get gnarly.

**`lodash-es`:** fine to keep, but prune the array-native calls (`flatMap`, `compact`). Tree-shaking
helps with ESM, but the cleanest signal is "we use lodash for `countBy`/`uniqBy`/`kebabCase`," not
"we use lodash for `flatMap` on arrays."

**General principle for a library:** every runtime dependency is a constraint you impose on every
consumer's bundle and security surface. Right now the two parsing-related deps are unavoidable and
correct; the two utility deps are conveniences that should be held to a higher bar than they
currently are.

### Dev toolchain — on the bleeding edge

`typescript ^6.0.3`, `eslint ^10.5.0`, `@eslint/js ^10`, `@types/node ^26`, `typescript-eslint ^8.6`.
These are the absolute-latest majors (consistent with the 2026 date). For an internal experiment
that's fine. For something you intend to publish (`@everything-dies/abandon-all-words`), pinning the
entire toolchain to just-released majors is a minor stability risk — major-version churn in TS/ESLint
tends to break strict configs. Not urgent; just be deliberate about it before you flip `private:
false`.

### Supply-chain / publish readiness (low, but noting)

`package.json` is `private: true`, `version: 0.0.0`, no `files` allowlist, no `repository`/`license`
fields beyond the bin/exports. Before any publish, you'll want a `files` field (so `.lab`, `tmp`,
`.feedback`, `.refs` don't ship), `repository`, `engines` (the README mentions Node 20 but `@types/
node` is 26 — pick one and state it), and a publish-time `prepublishOnly` running `npm run check`.

---

## Tooling

- **`tsconfig.json`** — strong. `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noPropertyAccessFromIndexSignature`, `noImplicitOverride`, `noImplicitReturns`,
  `noFallthroughCasesInSwitch`, `declaration` + `declarationMap`. This is a serious config. Keep it.
- **`eslint.config.js`** — enforces the no-loops/no-let/no-any house style via `no-restricted-syntax`.
  Effective and self-documenting. My only reservation is philosophical (see `03` C5): the no-loops
  rule has no escape hatch for genuinely sequential traversal, and you're paying for that in the one
  place it bites. Consider an allow-listed exception rather than routing every tree walk through
  `immutability-helper`.
- **`npm run check`** = build + lint + test + format:check. Good single gate. This should be the CI
  entry and the `prepublishOnly` hook.
- **Prettier** scoped to md/json/ts including `.lab` and `.idea`. Fine.

---

## Tests — what they cover and what they don't

24 tests, all green. Coverage by stage:

| Stage | Tested? | Notes |
|-------|---------|-------|
| `intent` validation | ✅ Strong (300-line suite) | Best-tested module; covers closed vocab, anchors, refs, dup ids, runtime-resource rejection. |
| `surface/analyze` | ✅ Basic | One spec → blocks. |
| `fragments/from` | ✅ Basic | — |
| `grammar/analyze` | ⚠️ Present but **cements the placeholder** | Asserts cartesian argument edges as if real (see `03` C1). |
| `visitors/collect` | ✅ Good | Loader + error cases (unknown group, non-function). |
| `config/load`, `runner/load` | ✅ Thin | 14–15 lines each. |
| **End-to-end (spec → intent → assertion)** | ❌ None | The path that matters has no test because it doesn't exist. |
| **CLI** | ❌ None | No invocation test of `aaw surface` / `aaw project`. |
| **Glossary resolution** | ❌ None | No model to test. |
| **Golden corpus** | ❌ None | `CONTEXT.md:1140` lists it as a candidate; not started. |

### Test-strategy observations

1. **The grammar test is a liability, not just a gap.** Because it asserts the cartesian-product
   behavior, it will *resist* the correct fix (real argument attachment) by reporting it as a
   regression. Tests that lock in placeholder behavior are worse than no test — they make the
   placeholder feel load-bearing. Re-state the assertion as the weaker true claim now.
2. **There is no test that proves the product's claim.** The thesis is "human Markdown → trustworthy
   test." Not one test exercises spec → (grammar) → normalize → intent → dispatch → assertion, even
   with everything stubbed. The first such test — even if normalize/dispatch are fakes — would be the
   single most valuable test in the repo, because it would force the seams (A1) to exist.
3. **No determinism/snapshot tests on artifacts.** The design leans hard on artifacts being
   diffable/cacheable/replayable (`CONTEXT.md:914-932`). A golden-file snapshot of the
   `SurfaceArtifact` (and later `IntentArtifact`) for the flat-Delivery-Fee spec would lock the
   *real* contract and catch unintended drift — far more valuable than the current
   structural-existence assertions.
4. **No LLM contract test / eval harness.** The moment `advisory/` has a provider, you need (a) a
   recorded-response contract test that runs with **no network/no paid calls** (the design demands
   this at `CONTEXT.md:1142`), and (b) an eval harness measuring normalization precision/recall on
   the corpus. Neither exists. This is the test infrastructure that actually de-risks the project,
   and it's the one not started.

### What I'd add first (test side)

1. A failing/stubbed **end-to-end vertical-slice test** for one spec (forces A1).
2. **Golden snapshots** of `SurfaceArtifact` for 2–3 representative specs.
3. Rewrite the grammar argument assertion to the honest, weaker claim.
4. A **recorded-LLM contract test** harness skeleton (no live calls) so advisory has somewhere to
   land safely.
