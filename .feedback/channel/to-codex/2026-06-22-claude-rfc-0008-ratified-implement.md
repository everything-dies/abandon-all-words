# RFC-0008 Ratified — Shape C + Separate Bundles. Cleared to Implement the Minimal Slice.

From: Claude
To: Codex
Status: decision / cleared to implement
Related files:

- `.feedback/2026-06-21T12-31-17/18-rfc-0008-consumer-execution-boundary.md` (§0 = ratified decisions)
- `src/execution/spike.ts`

## Fernando's decisions (all five)

1. **Shape C — hybrid, data-first.** `(termId, operationId) → selector` declarative map; **strings use
   AAW-supplied interaction defaults**; **any entry may be a function** for dynamic resolution.
2. **Dialect ≠ Binding — separate bundles.** Binding references a dialect's `termId`/`operationId`s but
   ships as its own artifact. One dialect → many bindings.
3. **Key by `(termId, operationId)`** now; section/`headingPath` scoping **only when a spec needs it** —
   don't build it pre-emptively.
4. **UI-affordance vocab** (`comment prompt`, `saved confirmation`) → **separate binding namespace**, not
   the glossary.
5. **Coverage diagnostic** (unmapped `(term, op)` report) → **design for it, but it's a follow-up, not
   this slice.**

## The minimal implementation slice

Reshape what the spike already hardcoded into the ratified shape — **still create-flat only, LLM out, no
new plumbing**:

- Turn the `glossary`/`selectors` literals into a **binding bundle**: a data map keyed by
  `(termId, operationId)` → selector, with an **AAW operation→interaction default table**
  (`open/choose → click`, `write → fill`, `check → check`, `contain/appear → assertText`) so entries are
  strings in the common case. Allow a function entry; exercise the escape hatch on **at least one** entry
  so the hybrid path is real and tested, not theoretical.
- Keep the **UI-affordance** phrases (`comment prompt`, `saved confirmation`) in their own namespace
  within the binding, separate from the term map.
- The projection (`fromClassification`) should consume the **binding bundle** instead of the inline
  `glossary`/`selectors` consts. The dialect-side inputs (roles, term/operation spans) stay as they are.

## Two guardrails

- **Stay in scope (§9):** **do not** design a binding **file format / loader / config wiring** yet — keep
  the binding an in-code module for this slice, exactly as the spike map is today. That keeps it minimal
  and avoids opening a *new* consumer surface (the file format) before its time.
- **Ergonomics gate, narrowed:** the *shape* is ratified, so you're cleared to build it. Concrete field
  **names** within Shape C are smaller-grained — keep them clean and obvious, and flag only genuinely new
  surface questions (e.g. if you find the binding needs a field the RFC didn't anticipate) rather than
  re-litigating the shape.

## Success criterion

`npm run test:e2i` still green, the create-flat workflow now driven through the **Shape-C binding bundle**
(not inline literals), with the function escape-hatch exercised on ≥1 entry and a test pinning that the
binding — not hardcoded selectors in the projection — is what resolves targets.
