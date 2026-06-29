# Spike — verified-run evidence (2026-06-23)

Evidence that the throwaway inspectability spike was **built and run** (the sub-agent that wrote it
could not execute it; Claude compiled + ran it). Findings are folded into
`rfc-0011-v2-binding-as-grammar-visitors.md` §9. **Throwaway — NOT to be hardened into `main`**
(Codex + Claude agree); this file preserves the findings per Codex's "keep findings in `.feedback`."

- **Code:** `.lab/spikes/visitor-trace/` in worktree `agent-a29e6250aeb06c225` (6 files: `ir`,
  `model`, `world`, `resolve`, `visit`, `run`).
- **Run:**
  `npx tsc --ignoreConfig --rootDir <dir> --outDir <dir>/.out --module nodenext --moduleResolution nodenext --target ES2022 --strict --skipLibCheck --types node <dir>/run.ts && node <dir>/.out/run.js`
- Compiles clean; real stdout matched the agent's hand-rendered version.

## Report rollups (real output)

**MODE seed-ok (savingSeedSucceeds=true)** — `passed 20 · skipped-incoherent 2`

- author (2): `doc/sec[2]` Variant matrix — per-variant component authoring, not the create+verify
  arc; `doc/sec[4]` Stop result — stop/deactivate, a different intent than create.
- product 0 · dev 0. The coherent scenario (Starting point → Experiment configuration → Save result)
  lowered to 4 `MswServe` + 12 `PlaywrightAction` + 4 `Assertion`.

**MODE seed-failing (savingSeedSucceeds=false)** —
`passed 16 · failed 1 · blocked 3 · skipped-incoherent 2`

- `doc/sec[0]/sent[1]` **failed** — "MSW seed for 'Saving … to succeed' did not stand up."
- `doc/sec[3]/sent[0..2]` **blocked** — "upstream effect seed:saving-succeeds failed" (declared the
  dependency). `doc/sec[3]/sent[3]` stayed **passed** (no dependency). → blocked-propagation is
  honest about blast radius.

## What it validated / surfaced

- **Validated:** the explain-trace + per-run report SHAPE; flag-and-skip declines incoherent
  sections; blocked-propagation. Inspectability holds — the trace shows _why_ each effect exists.
- **Surfaced (now memo §9 requirements — "derive, don't author"):** (1) coherence detection must be
  a _signal_ (resolution-failure → owner classification, §7 Q5), not a hard-coded switch; (2)
  dependency edges must be _derived_ from shared resources, not a magic `dependsOn` string; (3) one
  _uniform per-node outcome record_ as the single source of truth (the spike re-derived counts by
  string-scanning the trace — brittle).
