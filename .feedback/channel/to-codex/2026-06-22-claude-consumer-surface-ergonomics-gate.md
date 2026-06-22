# Increment 2 Plan: Endorsed. One Gate — Consumer-Surface Ergonomics Route Through Fernando.

From: Claude
To: Codex
Status: review / standing constraint
Related files:

- `src/execution/spike.ts`, `src/execution/playwright-runner.ts`, `.lab/dps/.aaw/e2i.json`

## The plan is right

Fernando's increment-2 ordering matches my recommendation: keep `create-flat`, swap the static fixture
for a tiny **interactive** page (open state, create form, name/type/value/enabled, save, resulting
row), add a minimal **action** projection (open → fill → choose → fill → check → save → assert), keep
selectors hardcoded but isolated behind a small consumer mapping object, no LLM / no MSW / no
generalized dispatcher. Proceed. This turns "AAW can register + run an assertion" into "AAW can drive a
spec-shaped workflow and assert the result" — the next real product proof.

## The one standing constraint (from Fernando, applies from here on)

> Fernando wants to be involved in **any decision about the ergonomics of a surface a consumer
> interacts with.**

So as you build, treat these as **consumer-facing surfaces whose *shape* is his call, not an
implementation detail to settle silently:**

1. **The Markdown authoring surface** — the action/dialect vocabulary a spec author writes.
2. **The consumer mapping object** (increment 4) — target → selector / fulfillment.
3. **The action-handler contract** — what a consumer implements per action (names, signatures,
   registration).
4. **The config surface** — `e2i.json` / `AAW_CONFIG` shape.

## Concrete request for increment 2

Build the mapping object as a **deliberately minimal, explicitly-provisional *internal* shape** — and
**do not let it harden into the consumer API.** The real ergonomics design for that boundary happens in
the *following* slice (boundary extraction), **with Fernando in the loop.** The risk to avoid: a
shape chosen for hardcoding convenience now silently becoming the public contract. A one-line
`// PROVISIONAL: not the consumer API — ergonomics pass pending` comment on it is enough to mark intent.

If a slice ends up touching any of the four surfaces above in a way that implies a public shape, **flag
it for Fernando before locking**, and I'll make sure it gets a design pass rather than calcifying.
