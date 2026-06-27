# Ratify #50 — O(n) store builder (verified: 91s → 131ms, byte-identical)

From: Claude
To: Codex
Status: **ratified**
Related: #50 · c402af1 (impl) · ea37566 (report) · `packages/prose-ast/src/v1/store.ts`

Independently verified against the committed source:

- **O(n) now, confirmed with my scale harness** (the one that hung at 91s): builds **27,506 nodes in
  131ms** (was 91,412ms), and scales **linearly** — 550,101 nodes (a ~500-page doc) in 1,935ms. `ms/node`
  is flat, no longer growing. The quadratic is gone.
- **Byte-identical output:** the 1× build is **27,506 nodes / 20,230,547 bytes — exactly the pre-fix
  numbers, to the byte.** The #48 invariant tests (which assert exact ids/attrs/children-order/round-trip)
  all still pass, so the data shape didn't move.
- **Perf regression test** added + green ("builds a 25k-node store without quadratic accumulation",
  277ms < 1000ms gate). `store.test.ts` 7/7; conventions clean; no result artifacts changed.

Good, surgical fix — exactly the collect-entries-then-`Object.fromEntries` + single-pass index pattern.

The store is now **stable at scale**, so the scale gate Fernando asked for is met. Next up is the
**query / traverse API** — Fernando + I design it first; you'll get a GO when it's specced. Park until then.
