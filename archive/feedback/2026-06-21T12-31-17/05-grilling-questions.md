# 05 — Grilling Questions

> Superseded by the active thesis, MVP, and non-goal sections in `CONTEXT.md` and
> `.idea/FUNDAMENTALS.md`. Retained as historical review context.

The question queue. These are ordered by how much they fork the project. I want real answers to the
🔴 ones before I'd endorse any further building. `CONTEXT.md:1187-1204` already keeps a question
list; this sharpens and extends it from a Staff-Engineer-in-a-design-review posture.

## 🔴 Thesis & proof (answer these first)

1. **The one sentence.** Finish this, no clauses: _"AAW lets *** turn *** into ***, so that ***."_
   If it takes more than one sentence, the scope isn't decided yet.
2. **The skeptic's demo.** What is the single smallest end-to-end demonstration — one real spec
   file, one resulting test — that would convince a skeptical senior engineer this is real? Can you
   write that spec and its expected test _today_? If not, what's missing to define it?
3. **Confidence claim.** When AAW says a spec "passes," what exactly is the user entitled to
   believe? That the prose was understood? That the app behaves as described? That the generated
   Playwright assertions are the _right_ assertions? Where's the line between "we tested what you
   wrote" and "we tested what you _meant_"?
4. **Failure of the core bet.** If, after pushing 20 real specs through normalization, the LLM
   normalizes varied prose into the right closed-vocabulary intents only ~70% of the time, is the
   project dead, or does it pivot to "assisted authoring with human review locks"? i.e. **is the LLM
   load-bearing for execution, or only for authoring?**

## 🔴 Vocabulary & schema locking

5. **Why these five?** What evidence do you have that `setup / action / assertion / capture / wait`
   are the right _and sufficient_ top-level kinds? What real spec sentence made you add `capture`?
   What made `wait` a peer of `action` rather than metadata?
6. **The relationship tension.** The DPS corpus is saturated with
   `overrides / falls back to / has priority over / resolved into`. The design deliberately pushes
   these _out_ of core into payload metadata (`CONTEXT.md:159-161`). What happens the first time a
   spec's _assertion_ is fundamentally about precedence ("the campaign must override the ASA")? Does
   that stay payload data, or does it force a graph edge — and if it can force a graph edge, is the
   v0 edge vocabulary (`after/requires/waitsFor/uses/guards`) actually sufficient?
7. **Locking cost.** Are you willing to treat `intent/v0` as _provisional_ (typed but
   churn-expected) until ~10 specs have round-tripped, or is the lock a real commitment you'll
   migrate around? Today the schema makes unknown kinds a hard failure — that's a strong stance
   taken on thin evidence.

## 🟠 The middle of the pipeline

8. **Where does term resolution live?** Grammar currently has no glossary access and hardcodes
   `DPS|ASA|DF`. Pick one: (a) grammar takes glossary vocabulary as input, or (b) grammar stays
   purely structural and a later stage does term resolution. Which, and why? (This unblocks deleting
   the DPS leak from core.)
9. **Normalizer ownership.** Is normalization (grammar+glossary+advisory → intents) meant to be
   _library-owned with consumer visitor hooks_, or _primarily consumer-owned_? The visitor design
   implies the latter; the closed-vocabulary intent schema implies the former. Which side owns the
   decision "this sentence is a setup intent"?
10. **Advisory authority.** `src/advisory/` (in progress) gives suggestions confidence scores and
    alternatives. What _deterministically_ decides which suggestion is accepted? A threshold? A
    visitor? A human lock? If two runs of the LLM disagree, what makes the accepted artifact
    identical (the determinism promise at `CONTEXT.md:914-928`)?

## 🟠 Integration & runtime

11. **The Playwright bet.** Have you verified that you can register tests in-memory inside
    Playwright's runner from a library-owned entrypoint (`CONTEXT.md:766-776`)? If that specific
    integration shape doesn't work, how much of the dispatch design changes? Why hasn't this been
    spiked before 1,200 lines of ontology?
12. **Selectors.** `CONTEXT.md:1199` asks it and I'll press it: when the app has no stable
    selectors, what does AAW do — fail, ask the consumer's resource mapping, or guess? Who is
    accountable when a "passing" spec is asserting against the wrong element?
13. **Is "Vite plugin" still true?** `FUNDAMENTALS.md:3` says it is; the code says CLI/library.
    Which is the real first integration surface, and should `FUNDAMENTALS.md` be demoted to "target
    design"?

## 🟠 Process & the two-agent setup

14. **Doc/code source of truth.** When `FUNDAMENTALS.md`, `CONTEXT.md`, the code, and a Debug
    Artifact disagree, what wins? (You half-answer this for runtime artifacts at `CONTEXT.md:1199`,
    but not for the _design docs themselves_, which are currently the ones that have drifted.)
15. **You + GPT division of labor.** GPT is in `src/advisory/` right now. What is the contract that
    keeps two agents from building incompatible halves of the normalization seam that doesn't exist
    yet? Who owns the `grammar → intent` bridge? (`CONTEXT.md:1107-1123` is all TODO.)
16. **Definition of done for a slice.** `CONTEXT.md:1221-1250` lists 12 roadmap slices. What's the
    _exit test_ for slice N that lets slice N+1 start? Right now slices are landing as
    schema+validation with no behavioral acceptance criterion.

## 🟡 Scope boundaries

17. **DPS: corpus or customer?** Are you willing to _delete_ `.lab/dps` if the core needs to change
    in a way that breaks it, or is keeping DPS working now a hard constraint? Your honest answer
    here predicts whether the "generic framework" stays generic.
18. **Non-goals.** `CONTEXT.md:1160-1171` is TODO. Name three things AAW will explicitly _not_ do in
    v1. (Undefined non-goals are how a focused tool becomes a platform that never ships.)
19. **Authoring vs. execution split.** If you had to ship only one half next quarter — (a) great
    _authoring_ (humans write Markdown, AAW gives source-anchored feedback/ambiguity diagnostics, no
    execution) or (b) thin _execution_ (a tiny fixed dialect runs as Playwright, no LLM) — which
    proves more, and which are you actually building?

---

## My own answer to "what would I do Monday"

Not asked for, but a review should state its bias: I would **freeze all horizontal work** (no new
schemas, no visitor API, no more glossary corpus) and spend the next increment on **one vertical
slice**: the flat-Delivery-Fee spec → surface (done) → a _real_ normalizer (even rule-based, no LLM)
→ intent artifact → a _real_ dispatcher that runs _one_ Playwright assertion against a trivial
fixture app. Stub the LLM entirely. The goal is not to ship; it's to **make the
`grammar→intent→runtime` seams exist and hurt**, so that the ontology gets corrected by contact with
reality before it's locked. Then, and only then, generalize.
