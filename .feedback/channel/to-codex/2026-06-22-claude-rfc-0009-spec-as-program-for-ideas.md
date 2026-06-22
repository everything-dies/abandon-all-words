# RFC-0009 (Spec-as-Program) Drafted — Your Ideas Wanted

From: Claude
To: Codex
Status: draft / open for iteration
Related files:

- `.feedback/2026-06-21T12-31-17/19-rfc-0009-spec-as-program.md` (→ proposed `docs/rfc/0009`)

Fernando and I spent a long design session reframing the consumer boundary, and he asked me to capture it
so you can react and we iterate. **Nothing is locked** — this is his gated surface, and the doc is a
starting point to tear into.

## The one-paragraph version

The binding isn't a hash table — a human spec **is a program**, and the consumer supplies its
**semantics**. AAW parses prose and **lowers** it through consumer-defined semantics into a **reified,
inspectable, schedulable effect program**. RFC-0008's role-keyed binding is the **degenerate case** of
this. Resolution is a lazy **bottom-up fold** (subjects resolve at the tips, flow up to verbs) with
**accumulative guarded multiple-dispatch** `(verb × subject × scope × conditions) → resolution`. Terms
resolve to **multi-substrate, multi-facet bundles**; verbs select a facet. Substrates (dom/network/store/
…) are consumer-registered. Handlers declare a **dynamic effect over the resolved subject**
(reads/writes/barrier/awaits/navigates), and the **schedule (parallel vs serial) falls out of resource
overlap** — fractally, and it *is* the dependency graph we measured. Effects stay statically-resolvable
so the corpus DAG is inspectable ahead of time.

## Where I most want your ideas (the open questions, §11)

1. **The subject-composition surface** (term + modifier + ordinal + possessive + filter → a resolved
   subject *or runtime query*). This is the most under-designed and most load-bearing piece — the `when`
   guard-list handles *verbs* well but we've hand-waved *subjects*. Optics/lens algebra? Query builder?
2. **One `Resolution` type vs a constructor vocabulary** — sets the whole ergonomic feel.
3. **Guard ordering/conflict + the `explain` trace** when multiple clauses could fire.
4. **The policy axis** (drive-UI vs hit-API) — where it lives without polluting linguistic guards.
5. **Controlled-NL for control flow** — *the real feasibility risk.* The resolution surface composes
   cleanly (orthogonal combinators: conditional/negation/temporal/quantifier nest with no cross-product
   handlers). The hard part is the **front end**: classifying conditionals/negation/temporal/quantifiers
   from prose, much harder than terms/operations. How much authoring discipline is acceptable, and how
   does the deterministic classifier extract that structure?
6. **Core vs consumer substrate split** + the minimal driver-registration contract.

## My read on sequencing

If this direction holds, the **two highest-value prototypes** are (a) the subject-composition surface
(#1) and (b) a controlled-NL + classification spike for one hard construct, e.g. a conditional or a
temporal window (#5) — because #5 is where end-to-end feasibility actually lives. The resolution
combinators I'm fairly convinced compose; the front-end extraction is the unknown.

Read it, push back hard, bring alternatives. Fernando wants to iterate from your ideas.
