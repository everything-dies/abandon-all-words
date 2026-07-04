# Network reality + speed — committee design (corrected)

Committee design pass (2026-07-03, 8 agents: 5 research → synthesize → 2 adversarial verify). This
is the design for the **real-DPS realism target**. The **fixture app sidesteps most of it** (we own
its network → deterministic by construction, no 3rd-party, no HAR, no heavy cold-load).

**Honest status:** the _architecture_ is sound and maps onto our cascade for free. But the headline
_"zero-latency + byte-stable by construction"_ and the _speed numbers_ were both adversarially
**refuted (major)** and are corrected below. The harness is **entirely unbuilt** — `@msw/playwright`
isn't installed, there's no `playwright.config` — so **every number is pre-measurement**. Validate
at volume before trusting any of it (`[[audit-the-metric-not-just-the-number]]`,
`[[validate-with-larger-samples]]`).

## The load-bearing finding

The "MSW vs Playwright-native" choice is **a false dichotomy in this stack.** `@msw/playwright`
v0.6.7 (README, Apr 2026) does **not** register a service worker — _"it will rely on the
`page.route()` API"_. So both engines ride the **same transport** (Playwright CDP routing in the
Node test process). The only real decision is the **authoring surface per layer.**

## Architecture — one cascade-native route table, three authoring layers

Compile **one ordered route table per spec directory**; registration order reproduces the cascade.

- **L0 — BASE floor:** Playwright-native `routeFromHAR` (`notFound:'abort'`), scrubbed, first-party
  bulk long-tail (vendored JS, images) nobody hand-authors. **Never asserts.**
- **L1 — NEUTRALIZE:** Playwright-native `context.route` keyed on `resourceType()` + host, for DPS's
  real 3rd-parties. Playwright-native because `resourceType` is a browser-load signal **MSW cannot
  see** — the honest reason both must coexist.
- **L2 — MOCK (the only author-facing surface):** MSW v2 `http`/`graphql`/`ws` handlers returning
  **frozen committed fixtures** (`HttpResponse.json(fixture)`, never live-computed). Per-test
  overrides via `network.use()` (prepends).

Wrap `@msw/playwright` behind **one in-house adapter** — it's 0.x and self-describes its
`page.route` backing as a stopgap "likely to change." Keep `compileCascade(path, tree) → Handler[]`
a **pure function** decoupled from the binding, so a future flip to real cross-process interception
is a one-file migration.

## Why this is the crown jewel: the cascade is native to the primitive

`compileCascade` walks the ancestor chain root→leaf, **concatenates** each directory's handler array
(merge-never-replace, `redesign.md` §1), and orders them so nearest-wins falls out of the matcher.
"Network reality" becomes **just another payload type on the same cascade engine** used for
glossary/dialect/state — one engine, one `git config --show-origin`-style explain-resolver ("this
response came from `checkout/`, overriding the base").

### ⚠ Corrected precedence invariant (the verifier's catch — do not get this wrong)

The synthesis conflated two precedence models. The reference driver is a **single**
`page.route('**/*')` delegating to MSW `getResponse`, whose `executeHandlers` is **first-match-wins
in array order** — Playwright's multi-route LIFO / `route.fallback` do **not** apply inside it. So:

- **In the single-route MSW driver:** order the array **leaf-first → root-after → deny-all LAST.**
  (First match wins → most-local first. Consistent with MSW `.use()` prepending.)
- The synthesis's "ancestors-first, leaf-last, deny-first" is the **Playwright multi-route** rule
  and is **wrong for this driver.**

This is the **load-bearing invariant**: get the order inverted and an ancestor silently beats a leaf
— wrong-but-green, the worst outcome for a determinism product. **Golden-test** "a leaf override
beats an ancestor" and "an unmocked request aborts."

## Determinism — freezing the network is necessary but NOT sufficient

1. **Live bug to fix first:** `archive/packages/aaw/src/execution/msw-network.ts:54-57` calls
   `route.continue()` on unmatched requests → a **real network round-trip** that silently breaks
   zero-network **today**. Replace with **default-deny** (`route.abort`, terminal, fail-loud).
2. **Non-network entropy is the actual crown-jewel risk** (refutation #1): freezing responses does
   nothing about the SPA's own `Date.now` / `Math.random` / `crypto.randomUUID` / RAF / timers →
   byte-divergence anyway. Need `page.clock.install({time})` before navigation + seeded RNG/UUID +
   pinned TZ/locale, and lint-ban ambient nondeterminism in resolvers. Snapshot-a-spec-twice canary.
3. **`updateMode:'minimal'` does NOT earn byte-stability** (refutation #2): it omits HAR _metadata_
   (timing/sizes/cookies), **not body contents** — tokens/PII/timestamps in bodies still churn and
   leak. Only a **mandatory manual scrub/normalize** step (VCR/Polly discipline) earns it.
4. **Zero-escape is enforced at the Playwright layer, not MSW:** `onUnhandledRequest` does **not**
   fire through the `page.route` bridge (verified). Back it with the catch-all abort +
   `serviceWorkers:'block'` (DPS's own SW could otherwise shadow interception).
5. Register routes **before** any `page.goto`.

## 3rd-party — per-class, asymmetric, STUB-not-block by default

`route.abort()` **rejects** the fetch; aborting a flag/config/telemetry init DPS's bootstrap
_awaits_ **white-screens the app** and looks like a test bug (refutation #3 — the abort backstop can
itself be the footgun it warns about; "you want that red" only holds if red is a clean fail, not a
hung app).

- **Beacons** (analytics/telemetry POSTs, pixels): `abort` — safe, cheapest.
- **Flag/config/SDK-init the app reads back:** `fulfill` a benign, deterministic, SDK-shaped payload
  — **never abort** (also a determinism requirement: an un-pinned flag service forks behavior).
- **Fonts/images/CSS:** fulfill a bundled/empty-valid asset.
- **Unknown-criticality scripts:** **stub, don't block.**

Classification is **discovery work, not a regex list**
(`[[no-simplistic-solutions-for-complex-problems]]`): record a HAR once, enumerate hosts, classify,
capture as a **reviewed inheritable cascade root**. A CI guard (catch-all abort +
`serviceWorkers:block`) makes any new un-neutralized host fail loudly.

## Speed — direction right, numbers refuted, all unmeasured

Biggest win is **eliminating real 3rd-party/CDN/auth latency** (50–500ms each, the flakiest waits) +
near-linear worker scaling on cheap per-worker contexts + `storageState` auth skip.

**But (refutation, major): `page.route` disables the HTTP cache** (documented). DPS is a heavy real
SPA with a multi-MB asset graph + passthrough assets; cache-disabled + everything-routed means each
spec re-pays a **cold app-load with no cross-test amortization.** The true dominant cost is
**per-spec cold-load-with-cache-disabled**, not request count — for a heavy dashboard this can push
per-spec toward/past 3s and a 1–2k-spec suite past ~15min. Mitigations exist (serve app assets
locally, `page.clock`+HAR, re-enable cache on continued requests) but the synthesis's numbers don't
account for it. **Treat all speed figures as pre-measurement targets to validate at volume.**

## First Codex slice (corrected) — prove the spine, defer the rest

Smallest slice that exercises the load-bearing invariant + the zero-escape gate, against a **local
fixture page** (no real DPS, no HAR, no 3rd-party, no entropy-freeze needed yet):

1. Copy the archived driver to live; **fix the `route.continue()` bug** → default-deny.
2. Thin in-house adapter (enable/`use`); install with `serviceWorkers:'block'` before `page.goto`.
3. Pure `compileCascade(path, tree)` for a two-directory tree: root declares
   `http.get('/api/thing', ROOT_FIXTURE)`, child overrides with `LEAF_FIXTURE`. **Order leaf-first,
   root-after, deny-all last** (corrected invariant).
4. Tests: child-dir spec receives `LEAF_FIXTURE` (override wins); an unmocked `GET /api/other` is
   **aborted** (zero-escape); a **golden test on the compiler's registration order.**

Proves: MSW-over-`page.route` works with `^2.14.6`; nearest-wins falls out of order; default-deny
gives zero real round-trips. Defer HAR floor, 3rd-party neutralization, `page.clock`/RNG freeze,
`storageState`, context reuse. Gate dispatch on `GO — Fernando approved <date>`.

## Top risks (full list in the workflow output)

- Cascade-order inversion → ancestor silently beats leaf (wrong-but-green). Golden-test it.
- Non-network entropy → byte-divergence despite perfect mocks.
- `@msw/playwright` is 0.x, page.route-backing "likely to change" — pin + adapter.
- Over-blocking white-screens the SPA; DPS's own SW vs `serviceWorkers:block`.
- Mock drift vs real DPS (non-dev specs make it worse) → periodic re-record-and-diff contract guard.
- HAR: replays first call of a repeated endpoint (#32272), POST/state-mutation doesn't round-trip
  (#28167), `update:true` in CI destroys determinism, secrets/PII in recordings → mandatory scrub.
- Stateful/write flows don't "just work" from static fixtures.
