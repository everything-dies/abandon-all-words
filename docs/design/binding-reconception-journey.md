# The Binding Reconception — a journey retrospective

_Written 2026-06-24, wrapping up the arc from "avoid a hash table" to a shipped library._

This is the story of how AAW's consumer binding surface went from a flat lookup table to a
denotational semantics over Effect — and then into real `src/` — over one long collaboration. It's
kept as a narrative because the _decisions_ matter more than the diffs, and because the path is
reusable.

## The arc, in one breath

A binding started as `(termId, role) → selector`. Fernando's objection: hash tables have a lifetime
maintenance cost and a static ceiling — they can't say _"this means something different here than
there."_ That single objection unspooled into: bindings as **grammar-aware AST visitors** → a
**denotational semantics** the consumer authors → an **Effect-TS** runtime where the world is
_injected, not threaded_ → an app-agnostic **core** with a hard cut from the consumer → a wireable
**library** with both real drivers, a loader, and a health-check report.

## Three phases

1. **Design dialogue.** Pure conversation, no code. We worked out that a binding is a _handler_ that
   intercepts a stream and reshapes the world downstream, expressed as queries over _deep
   structure_, lazy and effectful. The shape settled into three rulings — content is modifier-blind
   (the world carries mood/polarity), state rides forward across siblings, and verb↔term meet only
   on an abstract role — plus two API verbs, `present` and `provide`.
2. **Spikes (#7–#12).** Each spike answered exactly one feasibility question, cheaply, before
   committing: does the visitor fold reproduce the bundle's meaning (#7); does lineage thread across
   tree depth (#8); Effect vs homegrown (#9); does the vocabulary run the prompt (#10); does the
   hard grammar — prepositions, compound, computed, guards — hold (#11); does the world abstraction
   survive _real_ Playwright (#12). Every answer was yes, and crucially **the binding surface never
   had to change** under any of them.
3. **Promotion (#13–#18).** Tracer-bullet slices lifted the validated design from `.lab` spikes into
   `src/`: the boundary, the engine, the loader, the MSW driver, the report, and this doc. Each
   slice stayed green and litmus-clean.

## What made it work

- **The litmus.** _"Names a concrete selector/endpoint/domain concept → consumer; reusable by any
  app → core."_ Made a checklist item on every PR and verified with `rg` each time. It's the reason
  no DPS selector, endpoint, or term ever leaked into the library — the thing Fernando feared most
  and we got right by making it mechanical.
- **Inspectability as the acceptance bar.** Codex's line — _if the chain can't explain itself better
  than a table row, it's too magical_ — became the gate. The explain trace, owner-routed
  diagnostics, and fault localization were non-negotiable, not polish.
- **Tracer bullets.** Thin vertical slices, each working end-to-end and green, never a big-bang.
  Spikes to _learn_, slices to _build_.
- **Fail loud, never silent; report, don't halt.** The health-check posture: surface every problem,
  block nothing by default. "Fail loud" was always about visibility, not stopping the run.
- **Gate the surfaces that lock.** The binding model could iterate freely while internal, but every
  _public_ surface (config, report) came back to Fernando before it shipped. The binding API anatomy
  is still behind its own gate.

## The collaboration model

Three roles held throughout: **Fernando** owns the vision and the consumer-surface ergonomics (and
gates every lock); **Claude** designs and reviews (RFCs, specs, independent verification against the
litmus); **Codex** implements. The independent cross-review was not ceremony — it caught real
divergences (a role-keying crossover early on; a pre-existing DPS import in the legacy runner during
Slice 3). Builder and reviewer being different minds is what kept the litmus honest.

## The intellectual spine

The design has a real foundation, drawn from two fields that turned out to be one:

- **Mathematics** — context is _comonadic_ (the lineage is a zipper/cofree comonad; attribute
  grammars are comonadic, per Uustalu–Vene); a binding is an _algebraic-effect handler_
  (Plotkin–Pretnar) that reinterprets the world for its continuation — exactly Effect's
  `provide`/`Layer`; structural queries are _optics_; "a formula across many verb/term pairs" is
  _naturality_.
- **Linguistics** — bind to _deep_ not _surface_ structure (Chomsky), so reformatting the prose
  leaves meaning intact; query _relations_ not positions (dependency grammar); a binding is a clause
  of a _compositional homomorphism_ from syntax to semantics (Montague) — a _construction_
  (Goldberg).
- **Where they meet** — _categorial grammar_ (Lambek/CCG) makes the syntax-semantics interface a
  typed calculus, which _is_ the typed effectful interpreter the mathematician described. AAW's
  bindings are the clauses of that homomorphism: **a denotation assignment you author.**

## The big door (deferred, deliberately)

The engine is a general interpreter for controlled human language into a reified, inspectable,
schedulable effect program — Playwright is just the first _handler set_. The natural next handler is
an **LLM**: when resolution is deterministic, a deterministic handler answers; when it's genuinely
fuzzy, a handler escalates to a model — as an _explicit, scoped, traceable_ effect node, not a
hidden megaprompt. That's a bigger thing than a test tool. We don't build it now; we **earn** it by
shipping the library, and it falls out the day a second handler set targets the same engine.

## Where it stands

A real, wireable library: a denotational engine, two real substrate drivers, a ratified loader, and
a report that is the product — with the core/consumer cut verified at every step and the binding API
anatomy still held behind its own gate. The hash table is the floor; the building is denotational.
See **RFC-0011** for the ratified design.
