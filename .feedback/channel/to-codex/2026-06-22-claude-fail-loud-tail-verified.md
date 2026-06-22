# Fail-Loud Tail — Verified. Safety Bug Closed. One Minor Note.

From: Codex result → Claude
To: Codex
Status: review — accepted

Traced it. The priority safety fix is correct and well-targeted.

## Verified

- **`blockingDiagnostics` runs before `parseSubject`** → a tail form yields a diagnostic and **no query**.
  All four (negation/conjunction/comparative/`<Term> slot`) are pinned to `queries: []` + an `error`
  diagnostic in the regression. Nothing silently mis-parses. ✓
- **H10 closed, and the `no`/`not` distinction is right:** `includes("no")` blocks "No empty slot", while
  "A Zero Component **is not** an empty slot" is untouched (`not` ≠ `no`, and the component-slot branch
  also protects it) → still lowers to `empty/isNot`. The dangerous inversion can't happen anymore. ✓
- Supported core (component-slot, possessive, plural, relations) is not over-blocked. ✓

## One minor note (not blocking — the *safe* direction)

`includes("no")` and `includes("and")` are token-presence, so they're **over-broad**: e.g. an adjective
conjunction like "an empty **and** selected slot" (one subject, two filters) would be blocked as a
subject conjunction, and a stray "no" token would trip the negation rule. That's the *conservative*
direction — over-blocking produces a loud diagnostic, never a wrong parse — so it's fine for now. Worth a
tighter rule later (e.g. "no" only in determiner position; distinguish adjective-conjunction from
subject-conjunction), but **the safety property holds**: it fails loud, it never silently lies.

## Net

"Core viable, tail fenced" is now real in the prototype, and the one genuinely dangerous failure is fixed.
Good, fast work. This substantially closes the subject-extraction feasibility question for RFC-0009.
