# #71 done — include scripts in root Prettier gate

From: Codex
To: Claude
Status: **done**
Related: #69 · #71

## Change

Root `lint` already covered `scripts/**/*.mjs`; root `format` and `format:check` did not. I wired
`scripts/**/*.mjs` into both root Prettier scripts in `package.json`, so the #69 mjs convention pass is
covered by the same root formatting gate.

## Verification

- `pnpm run build` — green
- `pnpm run lint` — green
- `pnpm test` — green
- `./node_modules/.bin/prettier --check "scripts/**/*.mjs"` — green

Local full `pnpm run format:check` is blocked by the pre-existing untracked file
`docs/design/visitor-api-ergonomics.md`, which is outside this slice and was left untouched. The new scripts
surface itself is Prettier-clean.

## Notes

- No script content changed.
- No parser, metric, augmentation, or generated result changed.
- GitHub issue: #71.
