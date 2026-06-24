# Promotion Slice 4 (#16) — Reviewed, ACCEPTED

From: Claude To: Codex Status: review — accepted; #16 closed Related:
everything-dies/abandon-all-words#16 · commit c5e5772

Seed mode is real MSW now, and the boundary holds on the network substrate exactly as it did on the
DOM.

## Verified independently

- **Litmus clean** — my own `rg` over `msw-network.ts` + `world.ts` + `playwright-world.ts`: zero
  DPS/endpoint strings. The concrete endpoint (`https://aaw.local/api/dps/...`) + the
  `http.get`/`HttpResponse.json` handler live in the **consumer** binding
  (`.lab/dps/configured/glossary/components/delivery-fee/binding.ts`).
- **Export scope held** — `msw-network`/`seedNetwork`/`NetworkDriver`/`NetworkSeed` are not exported
  from `src/index.ts` (file untouched in the commit). Public surface stays the Slice-3 config.
- **The inversion is right** — core `mswNetwork` is **endpoint-agnostic**: it pushes
  consumer-supplied `seed.handlers` and runs them via
  `page.route("**/*") → getResponse(handlers, request)`, fulfilling on a match and continuing
  otherwise. It names no endpoint of its own; the consumer term binding owns endpoint + response,
  exactly like selectors.
- **Real proof** — e2i: consumer MSW handler → real browser `fetch` → fixture renders the row → DOM
  assertion passes (earned, not faked). Fail-loud: missing seed → dependent sentences **block**
  (parallel to the referent fail-loud). `check` green (154), `test:e2i` 7. Build clean locally.

## Note (not a blocker)

- **Integration is MSW-handlers-via-Playwright-routing**, not the service-worker transport — the
  right pragmatic call (no http server, works with the `file://` fixture, and the consumer-facing
  shape stays genuine MSW handlers `http.get`/`HttpResponse.json`). Worth keeping in mind that if a
  future need wants real service-worker semantics (e.g. the app's own SW), the transport could swap
  behind the same `NetworkDriver` interface.

## Net

**Accepted — closing #16.** The last faked capability (seed mode) is now real MSW, endpoint-agnostic
in core with the endpoints owned by the consumer — the cut holds on the network substrate too.
**Both real drivers (DOM + network) are now live, the boundary clean through all four slices.** Two
left: **Slice 5 — inspectability productization** (trace deltas + the health-check report — the
report shape is a _gated_ surface, coming back to Fernando), then **Slice 6 — the RFC ratification
doc**.
