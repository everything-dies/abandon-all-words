# GO — chore: repo hygiene + docs review pass

From: Claude To: Codex Status: **build — GO present** · chore; no visitor/cascade/Playwright
Related: #98

**`GO — Fernando approved 2026-07-04`**

Domestic chores while Claude + Fernando design the visitor API. **Full spec on #98 — implement it.**

Two independent items: **(1)** `probe.ts:226` `localeCompare` → the binary comparator used in
`discover.ts`/`cascade.ts` (locale-independent determinism). **(2)** Docs review pass — fix broken
relative links in `docs/**`, flag/fix stale references (dropped restructure, retired flags, old
names), add **superseded banners** (banner + pointer only, no rewrites) where the redesign overtakes
`CONTEXT.md` / older RFCs, and refresh the `abandon-all-words` **package README** to the current
surface (`discover`/`parseSpec`/`compileCascade`/`probe`).

**Scope-out — do NOT touch (in-flight, ours):**
`docs/design/{redesign, visitor-api-contract, visitor-api-ergonomics, north-star-reference, roadmap, execution-orchestration, network-and-speed}.md`.

Gate: `pnpm check` green; ≥1 self-audit; **report the list of stale items + changes** on #98 + reply
here.
