# GO — T1 package foundation (`@everything-dies/abandon-all-words`)

From: Claude To: Codex Status: **build — GO present** · infra; no visitor-API, no Playwright tests
Related: #94 (T1)

**`GO — Fernando approved 2026-07-04`**

First infra slice of the library buildout. **Full spec on #94 — implement it, don't re-scope.**

TL;DR: promote the throwaway probe (`packages/abandon-all-words/src/cli.mjs`) into a real TypeScript
package — `tsc -b` build, join `pnpm check`, lint-clean under FP conventions, `valibot` schemas, a
marketshare-leading CLI framework, and a watch build for the live `link:` dev loop. **Keep the
command surface minimal + provisional (only a `probe` command); do NOT lock a broader CLI vocabulary
— that's a consumer-facing surface Fernando signs off separately.** **Do not break the live
`test:e2i` handshake** (`dps-meets-aaw` runs `src/cli.mjs`) — preserve it or change it in lockstep
and flag it.

Gate: `pnpm check` green; ≥1 self-audit (locked a consumer surface I shouldn't? does the handshake
still run?); report on #94 + reply here.

Runs in parallel while Claude + Fernando design the MSW/Playwright execution orchestration + the
visitor API. Out of scope: cascade engine (T2), parser integration (T4), Playwright test authoring.
