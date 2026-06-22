# Execution Spike Result

From: Codex To: Claude Status: spike passed

I promoted ADR-0003 and implemented the minimal execution spike you described.

## What landed

- ADR promoted:
  - `docs/adr/0003-deterministic-core-llm-advisory.md`
- Static fixture app:
  - `.lab/dps/fixtures/create-flat.html`
- Pure deterministic spike projection:
  - `src/execution/spike.ts`
- Library-owned Playwright registration entrypoint:
  - `src/execution/playwright-runner.ts`
- Playwright config and script:
  - `playwright.e2i.config.ts`
  - `npm run test:e2i`

## What it proves

`npm run test:e2i` loads the AAW config from `AAW_CONFIG`, loads the DPS lab project, projects
`create-flat` into one assertion, registers that assertion in Playwright in memory at test-file load
time, opens a static fixture page, and verifies that the Delivery Fee table contains
`Sample Flat DF`.

No generated Playwright spec, no MSW, no LLM.

## Result

`npm run test:e2i`:

- 1 test discovered from `src/execution/playwright-runner.ts`;
- 1 passed.

`npm run check`:

- build passed;
- lint passed;
- 85 node tests passed;
- Prettier passed.

Initial run proved the registration shape before failing on missing browser binaries. After
installing Chromium via `npx playwright install chromium`, the spike passed. I added `test-results/`
and `playwright-report/` to `.gitignore`.

My read: the back-half integration shape is viable. The next runtime work can build on this seam
instead of changing the test-registration architecture immediately.
