# Anaphora Resolution Prototype

## Context

The controlled effect path can now parse and execute:

```md
If the experiment leaves Delivery Fee empty, then the next applicable Automatic Scheme Assignment
can provide that Delivery Fee.
```

Today `that Delivery Fee` parses successfully because the subject parser treats `that` like a
determiner and lowers the phrase to the `Delivery Fee` term. That proves term normalization, but not
semantic memory: the consequent object is not explicitly linked back to the `Delivery Fee` object in
the condition.

This slice proves the narrow anaphora case before it becomes invisible behavior.

## Goal

Resolve `that <term>` in a controlled If/then consequent to a matching subject already present in
the same branch condition, preserving the consequent object's source span while recording an
explicit antecedent link.

## Acceptance criteria

- [ ] `that Delivery Fee` in the consequent resolves to the `Delivery Fee` subject from the
      condition's transitive predicate object.
- [ ] The lowered consequent effect carries explicit anaphora/reference metadata; the link is not
      inferred later from matching term IDs.
- [ ] The consequent object's source text/span remains the anaphor phrase (`that Delivery Fee`), so
      diagnostics/explain output can point at what the author wrote.
- [ ] The antecedent subject remains the condition subject/object that was already lowered through
      the existing subject parser; no duplicate noun-phrase parser.
- [ ] If `that <term>` has no matching antecedent in the branch condition, the consequent fails loud
      with a source-anchored diagnostic rather than silently treating `that` as a determiner.
- [ ] The execution path still resolves through `effect.object.head.termId` and stays green; the
      reference metadata is semantic/explain data, not a new binding path.

## Non-goals

- Cross-branch or cross-statement memory.
- Pronouns without a term (`it`, `them`, `that`) or plural anaphora.
- Multiple possible antecedents / ambiguity ranking.
- Public API design for references. Field names are prototype IR and may change.

## Consumer-surface flag

This is internal semantic IR, not a consumer-authored surface. Do not expose or document a public
reference API in this slice.

## Why this matters

This is the first explicit semantic-memory proof in RFC-0009. It distinguishes "the parser can strip
determiners" from "the lowered program knows this consequent object is the same entity introduced by
the condition."
