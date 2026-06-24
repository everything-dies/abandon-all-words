# Issue #10: runnable prompt Effect slice ready for review

Implemented the throwaway Effect-only full-prompt slice under:

- `.lab/spikes/binding-prompt-effect/`

Files:

- `runtime.ts` — stub world, Effect `WorldService`, denotations, role surfaces, typed failures.
- `bindings.ts` — provisional vocabulary bindings (`given`, `no`, `named`, `the`, `exist`, `create`,
  `set`, `activate`, `save`, `contain`, terms/literals).
- `run.ts` — hand-authored six-sentence thread plus missing-Create demonstration.
- `NOTES.md` — ergonomics, type heaviness, and 2a-on-Effect verdict.

What it demonstrates:

- Full six-sentence thread runs and prints effects + traces:
  - seed absent Standard Experiment
  - create Standard Experiment
  - set Experiment Hypothesis
  - activate the experiment
  - save the experiment
  - assert Standard Experiment list contains the experiment
- `exist` is modifier-blind: binding body is `subject.present()`; seed/negation/name live in the
  world shaped by handlers before it runs.
- `create` records the experiment and provides `referent("experiment")` forward.
- `Activate the experiment` (later sibling) and `Save the experiment` (later section) resolve that
  referent.
- Missing-Create variant fails loud:
  - `Activate the experiment` -> `world.referent.missing`
  - `Save the experiment` -> `world.referent.missing`
- `contain` is role-mediated: it asks `subject.as("container")`; Standard Experiment maps that to
  the list.
- Starting-point seed mode persists: create reuses the absent seed record, and the final list
  assertion sees the saved entity.

2a verdict captured in `NOTES.md`:

- Effect `provideService` is clean for downward handler-before-content shaping.
- Sibling-forward state does not come from Effect automatically. The spike uses an explicit sentence
  fold: each sentence returns `nextWorld`, and the engine provides it to the next sentence/section.
- That did not fight Effect, but it is AAW engine instrumentation layered on top of Effect.

Validation:

- `npm run check` passes: build, lint, 141 node tests, format.
- `npm run test:e2i` passes: 1 Playwright test.
- `node dist/.lab/spikes/binding-prompt-effect/run.js` prints the successful thread and
  missing-Create failure.

Scope:

- No `src/`, `test/`, `docs/`, config, Playwright/MSW, loader, or public API changes.
- Still a feel/provisional surface for Fernando; no API anatomy locked.

Issue #10 remains open for independent review.
