# RFC-0011 v2: Binding as Grammar-Aware Visitors

- **Status:** Draft for Fernando's ergonomics-gate review. **Everything consumer-facing here is
  PROVISIONAL / not-public** until he rules. Supersedes RFC-0011 v1 (the loader-bundle draft).
- **Proposed final location:** `docs/rfc/0011-binding-as-grammar-visitors.md` (only after the gate).
- **Decision owner:** Fernando. This is a genuinely consumer-facing surface; the _shape_ is his to
  lock.
- **Supersedes:** `.feedback/2026-06-21T12-31-17/28-rfc-0011-loader-surface.md` (v1 —
  `defineBinding({resources, handlers})` bundle).
- **Relates to:** RFC-0008 (bundle = the v0 _floor_), RFC-0009 (spec-as-program; this is its
  consumer-author realization), RFC-0010 (dispatch; shrinks to a resolver tie-break). Codex's read:
  `.feedback/channel/to-claude/2026-06-23-codex-binding-visitors-response.md`.
- **Origin:** the design dialogue of 2026-06-23 (Fernando + Claude), Codex's fresh-perspective
  response, and the worked trace of the Standard-Experiment spec.

---

## 0. Why v2 exists

v1 designed a _loader_ around `defineBinding({ resources, handlers })` — a hash table:
`(termId, role) → selector`, `(family, op) → handler`. That is a sound **v0 floor**, but a poor
**north-star primitive**, for two reasons Fernando named:

- **Lifetime maintenance.** A table is a census you register/de-register forever and must keep in
  sync with the world.
- **Static ceiling.** A key→value map cannot express _"this verb/term means something different here
  than there"_ — which is the actual nature of the problem.

v2 replaces the primitive (not the floor): **a binding is a grammar-aware AST visitor** — a callback
with dynamically injected context — and resolution is an **attribute-grammar fold** over the spec
tree. The degenerate case is still a lookup; that is the floor, not the model.

This RFC fixes the **model and its consumer-facing semantics**. It deliberately does **not** lock
the **API anatomy** (method names, the jQuery-style chaining) — that is a later, separately-gated
step. Read this for _what the mechanism is and guarantees_, not for _what to type_.

---

## 1. The model

**Bindings are visitors keyed by grammatical particle.** As the parsed spec tree is traversed, a
binding "listens" for the particle it owns and _participates_. Not only verbs and terms — **any
particle**: verbs, terms, prepositions, articles, sections. The `bindings/` tree is _descriptive of
what you intercept_ (`bindings/verbs/open.ts`, `bindings/prepositions/within.ts`,
`bindings/terms/_any.ts`, …). Same mental model as Babel/ESLint visitors or Ohm semantic actions.

**A term is a folder; its binding is a single colocated function.** Terms live in the glossary tree,
possibly deeply nested: `glossary/components/delivery-fee/{definition.md, binding.ts}`. The **folder
is the identity** — no repeated `"Delivery Fee"` string on the dev contract, because the human
contract (`definition.md`) already names it by location. `binding.ts` is one default-exported
function.

**One API, two owners.** There is a _single_ binding mechanism and a _single_ injected API,
regardless of kind. "Verb" / "term" / "preposition" are just the **node-kind a binding attaches to**
(the dispatch discriminator), not different mechanisms or different capability sets. The only reason
terms live in the glossary and verbs/particles live in `bindings/` is the **non-dev ↔ dev cut**: a
term folder is the _seam_ where a non-dev authors meaning in human language (`definition.md`) and a
dev wires resolution (`binding.ts`), colocated because they are two faces of one identity. The
layout encodes **ownership**, not any difference in how a binding works.

**The "verb looks outward / term looks inward" duality is positional, not architectural.** It is the
_same_ API read from a _different place_ in the tree: a verb node naturally reads toward its object
(below it); a term node naturally reads toward its governing verb (above it). Same mechanism,
different vantage.

**The author programs in two domains only:** _grammar_ (the taxonomy — subject/object,
phrase/clause/section, walking the AST) and _world_ (Playwright / MSW / browser APIs). They do
**not** know concrete selectors, URLs, or endpoints — those are a term binding's private business. A
verb author writes "navigate to the resolved object" without knowing _which_ URL; the term resolves
it.

---

## 2. The resolution mechanism

**An attribute grammar over the spec tree.** Context — the narrowed world/scope a node operates in —
is an **inherited attribute flowing DOWN**. The resolved value/effect is a **synthesized attribute
flowing UP**. A binding _participates in a fold_; it is not _looked up as a final answer_.

**Context is the lineage.** Concretely (Fernando's DOM analogy): the context handed to a node is the
**path from the document root down to it**, accumulating metadata at each level — like an element
knowing its `parentNode` chain up to `document`. By the time an inner node fires, its ancestors have
already established its frame. The `delivery-fee` visitor never asks _"which form am I in?"_ — the
chain already put it there. **Colocation does the heavy lifting: time and place in the traversal ARE
the context.**

**Four data sources.** A binding pulls from four distinct provenances (the injected API is just
access to these — names TBD):

1. **slots / deferred resolutions** — the lazy parts of the effect program;
2. **grammar analysis** — the lexical/structural view of the node;
3. **accumulated meta** — what ancestors established and handed down (the lineage);
4. **literal values** — raw operands from the prompt text (`"DF Elasticity AB Test"`).

**Scoping: position decides, no reset.** A node's enrichment is scoped to its **own subtree**. Its
**siblings each inherit the _parent's_ context independently** — the next sentence gets the same
meta the current one got _before_ it descended into its children. There is **no shared mutable
accumulator and no reset between instructions**, because context is a value inherited by _position_,
not a tape threaded through traversal order (path-accumulation, not order-accumulation). This
dissolves the "whoever ran last wins" risk: two siblings have nothing to fight over; conflicts can
only occur _within a single node's own enrichment step_.

**Generic accumulators vs specific resolvers.** A generic visitor (`terms/_any`) fires for _every_
node of its kind and runs an **accumulative routine** (cross-cutting context contributed downward,
used later). A specific binding **resolves** (produces a value/effect). They are different _roles_,
not competitors. **RFC-0010 shrinks** to one job: arbitrating **competing resolvers at one node** by
specificity dominance. It is not the whole binding model.

**Merge policy per context field (from Codex).** Because accumulators enrich the inherited context,
each context field must declare a **merge policy**, or the chain is implicit:

- `scope` → intersect/narrow · `facts` → append · `assumptions` → append-with-source ·
  `current role/clause` → replace-by-descent · `world/driver handle` → transform/narrow ·
  `diagnostics` → append · `references/anaphora` → append/index.
- Any field with **no declared policy is illegal to mutate** from an accumulator.

**Context likely carries** (semantic contents, not API shape): source anchor + grammatical path;
current section/role/clause/effect position; active subject/object/prepositional-phrase/reference
frame; narrowed world scope as an _abstract handle_ (not a raw selector); active driver/substrate
capabilities; term/operation vocabulary + dialect facts; accumulated anaphora candidates;
guard/polarity/condition; a diagnostics/explain sink; current dispatch scope + layer. Principle: it
carries **"what has been proven/narrowed so far," not arbitrary user state.**

---

## 3. Effect-kinds, facets, and the two phases

**One mechanism, three effect-kinds.** The fold synthesizes a different _kind_ of effect depending
on position/context, with no change to the mechanism:

- **`MswServe`** — network/fixture setup (a setup section: _"Saving … is expected to succeed"_ →
  seed the create endpoint to return success).
- **`PlaywrightAction`** — a DOM action (_"Open Experiments"_ → navigate; _"Set Hypothesis to …"_ →
  fill).
- **`Assertion`** — a check (_"A saved confirmation appears"_ → expect visible).

**Same term, different facet by context.** A term is not one value; it is a set of **facets**, and
context picks one. _"Standard Experiment"_ resolved to a **GET-list array** under _"There is no…"_,
to a **create POST endpoint + response** under _"Saving…"_, and to a **DOM list** under _"…list
contains…"_. This is exactly the _"means something different here than there"_ the hash table could
not express.

**Two phases (Codex's guardrail).** Keep world I/O out of the semantic fold:

- **Semantic phase** — deterministic traversal builds an **inspectable effect/query/resource
  PROGRAM**.
- **Execution phase** — drivers run the declared effects.
- A **computed value** (async resolution that needs runtime data, e.g. _"the first overdue order"_)
  is an **explicit query-effect NODE**, not arbitrary inline I/O. When a later step branches on its
  result, that is a **monadic bind** in the program (RFC-0009) — which both preserves inspectability
  _and_ forces sequential scheduling. So Fernando's "async only for computed values," Codex's
  "declare the effect," and RFC-0009's lazy-stream/monad story are one thing seen three ways.

**Context vs order are different axes.** _Context_ flows by **position** (Section 2). _Execution
order_ is decided by the **effect graph** — resource overlap / data dependency (RFC-0009). Example:
the _"Saving … to succeed"_ `MswServe` and the later _"Save the experiment"_ action share the create
endpoint, so the graph forces _serve-before-save_. Identity is inherited; **state lives in the
world**, reached at execution time (see Section 7, Q2).

---

## 4. Coherence and the health-check posture

**The document title is the declared intent** — the top of the lineage, inherited by everything
below. Because the fold has that context, it can **check a section's coherence against the intent**
and decline nonsense, instead of dutifully emitting selectors for a green-but-meaningless test. (In
the Standard-Experiment spec, `Variant matrix` and `Stop result` are incoherent with "create a
Standard Experiment with two variants"; the fold flags them, it does not lower them.)

**Posture: health-check, not CI-gate (by default).** Fernando's framing: the suite runs as a
**health check that reports**, not a pipeline that halts a build/deploy on the first problem.

- **"Fail loud" was never about _halting_ — it was about never being _silent_.** Health-check keeps
  the loudness, drops the halt. Compose: **never-silent + never-halt-by-default = surface
  everything, block nothing — unless you opt into gate mode.**
- **Mode is policy, not language** (consistent with RFC-0010's priority/layers). Default
  `health-check` (flag-and-skip, report at end-of-cycle); opt-in `gate`/`strict` (halt on selected
  severities) for pre-deploy. Possibly a severity→action map later.
- **The report is the product**, not a pass/fail exit code. This makes Codex's explain trace
  (Section 5) the literal output of every cycle.

**Status vocabulary** (honest reporting needs more than pass/fail): `passed` · `failed` · `blocked`
(an upstream effect it depended on failed) · `skipped-incoherent` · `ambiguous`. **`blocked`
propagates along the dependency graph** (Section 3) — if "Create" fails, "Set Hypothesis / Save /
assertions" are `blocked`, not `failed` (they never got a chance) and not silently dropped (their
blast radius is reported).

**Diagnostics categorized by owner.** In a report-first world, findings route to different people:
`author` (wrote an incoherent/meaningless spec), `product` (the app did the wrong thing), `dev` (no
binding wired). This maps straight onto the non-dev/dev seam.

**Per-run only; history deferred but not foreclosed.** No trend/diff engine now. The single cheap
insurance: **every report entry carries a stable lineage id** (its path address) — which the lineage
mechanism already produces — so persisting + diffing reports could be added later as a pure additive
layer. The genuinely hard part (correlating identity across spec _edits_) is fully punted.

---

## 5. Inspectability — the acceptance bar

Codex's line, adopted as the **gating criterion**: _"if the visitor chain cannot explain itself
better than a table row, it is too magical for a consumer-facing surface."_

Every resolution emits a first-class **explain-trace entry**:

- stable lineage id / grammatical path;
- visited node / particle / kind;
- **inherited context BEFORE**;
- matched / skipped / **rejected — with reason**;
- context contribution;
- synthesized value / effect;
- competing resolvers + the RFC-0010 decision (if any);
- diagnostics emitted (+ owner);
- **resulting context AFTER**.

A hash table is crude but easy to debug: one key → one row. A fold can fail because three upstream
participants narrowed context wrongly before a downstream term did exactly what it was told. The
trace is what keeps that debuggable — and, done right, _more_ inspectable than the table, because it
shows **why a value exists**, not just where it was configured.

---

## 6. How this re-frames the other RFCs (and the loader)

- **RFC-0008** — the role-keyed bundle remains the **v0 floor / compatibility shape**. The visitor
  fold must _reproduce its meaning_ before it replaces it.
- **RFC-0009** — this is the **consumer-author realization** of the spec-as-program fold; the
  visitor chain is the catamorphism; inherited-context + synthesized-value is the attribute-grammar
  reading of "resolve from the tips inward." No conflict.
- **RFC-0010** — **shrinks** to arbitrating competing _resolvers_ at one node. Still valid, smaller
  role.
- **The loader (v1) is superseded.** Config becomes **paths/globs** (unlimited files/folders/depth)
  pointing at a `bindings/` tree + a `glossary/` tree, _not_ an imported bundle object. **The loader
  stays GATED — not designed in detail here, not to be implemented yet.**

---

## 7. Open questions for Fernando (the blurry spots)

1. **One sentence → an effect _sub-graph_.** "Add a vendor filter for Vendor IDs including 10040" is
   _click-add → set type → add value_; "Create … named X" is _click Create → fill name_. Do the
   inner particles (verb + each preposition/phrase) each contribute their own effect, composed into
   an ordered sub-graph for that sentence — i.e. a sentence synthesizes an effect _graph_, not a
   single effect? **(Working assumption: yes.)**
2. **Identity AND state both ride the chain — RESOLVED (Fernando).** Not just identity: accumulated
   _state_ flows forward through the inherited context too. This reconciles with the earlier
   "siblings independent / no reset" rule via the **per-field merge policy (§2)**: _state-like_
   fields (`facts`, configured-state, `references`) carry an **append/accumulate** policy and so
   **ride the chain** forward (a later step sees what earlier steps configured); _scope-like_ fields
   (`scope`, `role`, `clause`) stay **positionally scoped** (replace-by-descent, no sibling leak).
   So the merge policy is not merely conflict-avoidance — it is the **dial that decides what rides
   the chain vs what resets by position.** The world still holds ground-truth state at execution;
   the chain carries the accumulated _facts_ about it.
3. **The `if needed` guard — RESOLVED (Fernando): runtime required-check.** "Add Target Group if
   needed" lowers to a **conditional effect**: query the world for whether the Target Group control
   is present/required, and execute the step only if so. Guards can therefore be
   **runtime-evaluated** — a branch in the effect program gated on a world query (a
   monadic/sequential dependency, §3), not a parse-time decision.
4. **Merge-policy specifics** — confirm the per-field policies in Section 2 are the right defaults,
   and whether any field needs a policy beyond the listed set.
5. **Coherence detection — RESOLVED (Codex + Fernando), sharpened from the spike (§9).**
   Resolution-failure is **necessary but not sufficient** for incoherence. Detection is a **4-way
   classification by _what_ fails**, routed to owners: (a) **unknown term / missing vocab** →
   _dialect/data gap_ (NOT incoherence); (b) **known term but no binding** → _dev wiring gap_, owner
   `dev` (NOT incoherence); (c) **known term resolves generally but has no compatible facet in the
   inherited intent/config** → _author incoherence_, `skipped-incoherent`; (d) **known operation
   targets a lifecycle outside the declared intent** → _author incoherence / out-of-scope_. The rule
   is **"known meaning, incompatible with current lineage," not "anything failed to resolve."** So
   `Variant matrix` is incoherent because its component-type facets don't apply to a _Standard
   Experiment_ (case c); `Stop result` because it belongs to a stop/deactivation flow, not
   create/configure (case d). Consequence: this likely adds a **fourth diagnostic owner,
   `dialect/data`**, alongside `author`/`product`/`dev` (refines §4).

---

## 8. What this RFC asks for

1. **Ratify the model** (Sections 1–5) as the next design track, or push back on specific pieces.
2. **Rule on the open questions** (Section 7) — at least Q2 (identity/state) and Q5 (coherence
   reasons), since they shape the prototype.
3. **Confirm the gate line:** the prototype that follows is **data-only / internal-first** (it must
   _reproduce the bundle's meaning_ + emit the trace + flag-and-skip the incoherent sections), and
   **no public API anatomy or loader is locked** by it.

The companion prototype issue (drafted separately, **gated**) specifies the smallest proof: one term
visitor + one verb visitor + one generic accumulator over a fragment of the existing slice,
producing the same effect the bundle produces, with the explain trace as the deliverable.
**Acceptance is inspectability, not syntax.**

---

## 9. Spike validation (2026-06-23) — and three engine requirements it surfaced

A throwaway, data-only spike (`.lab/spikes/visitor-trace/`, built **and run/verified**) traversed
the Standard-Experiment spec and produced the explain trace + per-run report. **The inspectability
shape holds:** the trace shows _why_ each effect exists; flag-and-skip declined the two incoherent
sections (Variant matrix, Stop result) with author-owned reasons; and in seed-failing mode the three
Save-result assertions that declared a dependency went `blocked` (not `failed`), while the
independent one stayed `passed` — the report is legible and honest about blast radius (20 passed / 2
skipped → on seed failure 16 passed / 1 failed / 3 blocked / 2 skipped).

It also surfaced three places where the naive fold **fakes** what the real engine must
**synthesize** — call it **"derive, don't author":**

1. **Coherence detection must be a _signal_, not a switch.** The spike hard-coded "this heading is
   incoherent." The real trigger should be **resolution-failure**: a section is incoherent when its
   terms/subjects **do not resolve against the established context** (the configured subject's
   facets). Detection ≠ the flag-and-skip _mechanism_ (which works); detection is the open part —
   see §7 Q5.
2. **Dependency edges must be _derived_ from shared resources.** The spike used a magic `dependsOn`
   string. Real edges come from **resource overlap** (RFC-0009, §3): each effect **declares the
   resource it touches**; two effects on the same resource (the create endpoint links
   _"Saving…succeed"_ and _"Save the experiment"_) are ordered by the graph. The visitor never
   hand-wires a dependency.
3. **One uniform per-node _outcome record_ — single source of truth.** The spike kept two channels
   (the effect program + the trace) and the report reconciled them by string-scanning. Instead,
   every visited node yields **one** `{status, effect?, diagnostics, trace}` record; the trace, the
   report, and the effect-program are all **views over that one stream**. "Report-as-product" (§4)
   requires this.

Two smaller refinements: section-mood currently decides the effect-_kind_ unilaterally, so
RFC-0010's real adjudication (ties / grammar-vs-context conflict) was never exercised — that is the
prototype's constructed competing-resolver unit (issue AC #5); and the trace's per-node
`before`/`after` is mostly noise — show **context deltas** + full context only at change points
(§5).

None of this breaks the model; it sharpens it. The three requirements above are now part of what the
prototype must demonstrate.
