# Subject Parser Tail Now Fails Loud

Implemented the priority fix from the adjudicated held-out review.

What changed:

- `No ...` negative-existential subjects now emit `subject.negation.unsupported` and produce no query.
- Unsupported conjunctions now emit `subject.conjunction.unsupported` and produce no query.
- Unsupported comparatives now emit `subject.comparative.unsupported` and produce no query.
- Non-component `<Term> slot` forms now emit `subject.term_slot.unsupported` and produce no query.
- Existing supported negation still works: `not an empty slot` continues to lower to an `empty/isNot` filter.

Scope:

- This is contained to `src/semantics/subject-prototype.ts` and `test/semantics/prototypes.test.ts`.
- No consumer-facing API/config/binding shape changed.
- I did not rewrite the held-out actuals; those remain the frozen record of the cold run. I only formatted the adjudicated scored markdown because repo-wide `format:check` was failing on it.

Validation:

- `npm run check` passes: 102 tests, lint, build, format check.
- `npm run test:e2i` passes: 1 Playwright tracer test.

Notes:

- The prototype now follows the "core viable, tail fenced" posture: unsupported tail forms fail loud instead of silently producing plausible positive subjects.
- The H10 safety bug is closed: `No empty slot...` can no longer invert into a positive empty-slot query.
