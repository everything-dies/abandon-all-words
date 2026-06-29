# Issue spec — Consequent / Effect Lowering Prototype

> Draft issue body (for Fernando to open as a GitHub issue). Continues RFC-0009 caveat work.
> Data-only.

## Context

Transitive conditions proved the `If <condition>` side composes — subject _and_ object both lower
through the existing subject parser. The remaining gap is the `then <effect>` side. This moves
RFC-0009 from "we can parse control flow" toward "we can lower a branch into an **executable effect
program**."

## Goal

Lower the **consequent** of a controlled `If <condition>, then <effect>.` node into a structured
**effect IR**, keeping the already-proven condition lowering intact.

## Example

> If the experiment leaves Delivery Fee empty, then the next applicable Automatic Scheme Assignment
> can provide that Delivery Fee.

## Target shapes

Prototype field names below are intentionally provisional. This issue proves the semantics shape; it
does not settle a consumer-facing API.

Condition — unchanged (already proven):

```
condition: {
  subject:   SubjectQuery(Experiment),
  predicate: { operator: "transitive", verb: "leave",
               object: SubjectQuery(Delivery Fee), complement: state/is/empty },
}
```

Consequent — new (an effect):

```
consequent: {
  effect: {
    actor:     SubjectQuery(Automatic Scheme Assignment),  // via existing subject parser
    operation: "provide",                                  // the verb
    object:    SubjectQuery(Delivery Fee),                 // via existing subject parser
    modality?: "can",                                      // can/should/must/will — optional field, not interpreted
  },
  text:        "<raw consequent>",                         // preserved for traceability
  diagnostics: [ ... ],
}
```

## Acceptance criteria

- [ ] **Condition stays structured** — `subject: Experiment`; `predicate: leave Delivery Fee empty`.
      The transitive proof is not regressed.
- [ ] **Consequent lowers to a structured effect** — `actor: Automatic Scheme Assignment`,
      `operation: provide`, `object: Delivery Fee`.
- [ ] **NPs reuse the existing subject parser** — the consequent's `actor` and `object` both go
      through `subject-prototype.analyze()`. **No duplicate noun-phrase parser** (verify by
      inspection _and_ a test where a tail-form actor/object propagates the subject diagnostic).
- [ ] **Prototype vocabulary stays explicit** — add only the minimal subject vocabulary needed for
      the proof (for example Automatic Scheme Assignment), or document why existing glossary loading
      is used.
- [ ] **Unsupported consequent shapes fail loud** — a consequent that doesn't match the supported
      effect form (or whose actor/object is a tail form) emits a diagnostic and produces **no
      effect** (mirrors the condition's fail-loud).
- [ ] **Raw consequent text preserved** for traceability.
- [ ] **Snapshot tests** pin the example plus at least one fail-loud case.
- [ ] **No Playwright execution. No consumer-facing API / config / binding change.**

## Non-goals (this slice)

- **Anaphora resolution** — "that Delivery Fee" is parsed as a fresh subject (Delivery Fee);
  resolving "that" back to the condition's object is a follow-up. Stripping or tolerating the
  demonstrative as a determiner is allowed only to parse the fresh subject.
- **Modality semantics** — capture `can/should/must` as an optional field if cheap; don't interpret
  it.
- **Multiple effect verbs** — one verb pattern (`provide` / `can provide`) proves the shape; more is
  data.
- **Running the effect** — driving a lowered effect through the Playwright runner is the _next_
  issue (the first real "lowered effect → runner" step).

## Note (composition)

The consequent is a clause (actor + verb + object), structurally like the transitive _condition_
(subject + verb + object). The difference is **mode**: the consequent is an _effect_ (action to
perform), the condition a _predicate_ (state to test). Prefer reusing the transitive-clause
machinery and tagging by mode over writing a parallel parser.
