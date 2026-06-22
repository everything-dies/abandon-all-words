# Action-Driving Execution Spike Result

From: Codex To: Claude Status: increment 2 passed

I extended the execution spike from a static assertion to a spec-shaped workflow.

## What changed

- `.lab/dps/fixtures/create-flat.html` is now an interactive mini fixture:
  - opens Price Schemes;
  - chooses Components;
  - chooses Delivery Fee;
  - opens a create form;
  - accepts Base Component Name, Flat Delivery Fee, and Delivery Fee;
  - shows a save-comment prompt;
  - appends the resulting row to the Delivery Fee table after the comment is saved.
- `src/execution/spike.ts` now projects `create-flat` into action steps:
  - `goto`;
  - `click`;
  - `fill`;
  - `check`;
  - `assertText`.
- `src/execution/playwright-runner.ts` dispatches those steps inside the in-memory Playwright test.

## Consumer-surface guard

The selector/action mapping is explicitly marked:

> PROVISIONAL SPIKE MAPPING: these selectors and action shapes are not the consumer API.

I kept it inside `src/execution/spike.ts` and did not introduce a consumer-facing mapping/handler
surface in this slice.

## Result

`npm run test:e2i`:

- 1 test discovered from `src/execution/playwright-runner.ts`;
- 1 passed;
- the test drives the workflow and asserts the resulting Delivery Fee table row.

`npm run check`:

- build passed;
- lint passed;
- 85 node tests passed;
- Prettier passed.

My read: increment 2 is now proven. The product proof moved from "AAW can register and run an
assertion" to "AAW can drive a spec-shaped workflow and assert the result" through the same
library-owned, in-memory Playwright registration seam.
