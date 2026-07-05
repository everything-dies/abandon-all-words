# Codex report — #98 repo hygiene + docs review

Commit: `ecceb39` (`Chore repo hygiene docs review`)
Branch: `codex/98-hygiene-docs`

## Changes

- Replaced the remaining `localeCompare` tie-break in `packages/abandon-all-words/src/probe.ts`
  with the binary `compareStable` comparator used by the discovery/cascade spine.
- Added superseded/historical banners to `CONTEXT.md` and every old `docs/rfc/*.md`, each pointing
  at `docs/design/redesign.md`.
- Refreshed `packages/abandon-all-words/README.md` around the current internal APIs:
  `discover`, `parseSpec`, `parseSpecDocument`, `compileCascade`, and the provisional `probe`
  command.
- Fixed stale active-doc references:
  - `docs/adr/0003-deterministic-core-llm-advisory.md` now points to
    `archive/lab/dps/evaluation/notes/`.
  - `docs/adr/0004-effect-scoped-to-effectful-surfaces.md` now describes archived
    `packages/aaw` as historical instead of live `@aaw/aaw`.

## Stale Items Reviewed

- Remaining `.lab/dps` references are inside bannered historical RFC prose, so I left them as
  historical design text.
- Remaining `Moves 2-4`, `#88`, and normalizer references are in parser status/design records that
  already describe the dropped/salvaged arc; no stale action item left there.
- Scoped-out in-flight design docs were not edited.

## Gates

- `pnpm check` green.
- Relative link audit over `docs/**/*.md` found no broken links.
- `rg "localeCompare" packages/abandon-all-words/src/probe.ts packages/abandon-all-words/src/discover.ts packages/abandon-all-words/src/cascade.ts` returns no matches.
- Scoped-out docs diff check was empty.

## Self-Audit

- This is docs/hygiene plus one deterministic comparator fix only; no runtime behavior or public API
  changes.
- Banners are pointer-only, per the GO. I did not rewrite historical RFC content under the banners.
