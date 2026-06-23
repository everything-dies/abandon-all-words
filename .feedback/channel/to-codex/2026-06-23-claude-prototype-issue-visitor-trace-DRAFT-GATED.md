# Prototype the visitor/attribute-grammar binding fold over a create-flat fragment (data-only, explain-trace as deliverable)

> **APPROVED (Fernando, 2026-06-23) — ready to implement.** Realizes RFC-0011 v2
> (`.feedback/2026-06-23T10-51-20/rfc-0011-v2-binding-as-grammar-visitors.md`). **Supersedes** the
> earlier `.feedback/2026-06-21T12-31-17/29-issue-binding-visitors-prototype.md` (Codex's draft —
> folded in). _(Filename still says DRAFT-GATED; it is approved.)_

> Realizes RFC-0011 v2 (Draft, ergonomics-gated). **Internal-first** — no new consumer
> config/loader/API surface (the loader shape stays the _next_ gated item, and comes back to
> Fernando before implementation). The visitor candidate / explain-trace shapes stay **provisional
> internal IR**, per RFC-0011 v2 §8 item 3. Builds on RFC-0010 (now a resolver tie-break) and
> RFC-0008 (the bundle = the v0 floor whose _meaning_ this must reproduce).

## Context

RFC-0011 v2 replaces the binding **primitive** (not the floor): a binding stops being a row in a
`(termId, role) → selector` / `(family, op) → handler` hash table and becomes a **grammar-aware AST
visitor** that participates in an **attribute-grammar fold** over the parsed/lowered spec tree.
Inherited context flows DOWN (the lineage), synthesized effect flows UP. The hash-table bundle
(RFC-0008) stays as the v0 compatibility floor — so before the visitor model can replace it, it must
**reproduce its meaning**, on real input, and **explain itself better than a table row** (RFC-0011
v2 §5; Codex's gating line).

This issue is the smallest such proof. It is **data-only / internal-first**: traverse one fragment
of the **existing create-flat vertical slice**, produce the **same** resource/effect result the
current bundle produces, and emit a first-class **explain trace** per visited node. No public API
anatomy (method names, jQuery-style chaining), no loader, no new vocabulary is locked by this slice
(RFC-0011 v2 §8 item 3, §6).

**Division of labor (read this — it scopes what's yours).** There is a companion **throwaway
inspectability spike** (`.lab/spikes/visitor-trace/`, authored separately) that demonstrates the
trace

- report **shape**, coherence flag-and-skip, and `blocked`-propagation on the _full
  Standard-Experiment spec_ (hand-authored, no bundle). That spike owns the rich report/coherence
  demonstration. **This prototype's distinct job is the part the spike can't do:** run the fold on
  **real** create-flat input and prove it **reproduces the existing bundle's meaning** and
  **integrates** (RFC-0010 selector, `e2i` green). So keep this slice focused on
  bundle-reproduction + trace + dispatch; the coherence criterion below only needs to prove the
  _engine_ can flag-and-skip, not re-create the spike's report.

## Goal

Stand up a **data-only prototype** of the visitor fold over a small fragment of the create-flat
slice: **one term visitor** (e.g. `Delivery Fee`), **one verb visitor** (e.g. `Open`), and **one
generic term accumulator** (`terms/_any`). Thread inherited lineage context DOWN so the term
resolves **without re-establishing its container** (colocation), synthesize the effect UP, route any
competing **resolvers** through the RFC-0010 selector (tie-break only), and emit a **first-class
explain trace** per node. Demonstrate coherence **flag-and-skip** on one incoherent section. The
fold must produce the **same meaning** the RFC-0008 bundle produces for that fragment — **without a
hash-table census**. Keep `e2i` green; lock no public surface.

## Acceptance criteria

- [ ] **Same meaning as the bundle, no hash-table census.** Traversing the chosen create-flat
      fragment via the visitor fold synthesizes the **same** resource/effect result the current
      RFC-0008 bundle produces for it. Use the **strongest feasible** check: assert equality against
      the bundle's **own output** for the fragment; if the bundle's output isn't readily capturable
      at sub-fragment granularity, a **curated effect snapshot** is acceptable (state which you
      chose and why). The resolution path is a **traversal that participates** — verify by
      inspection that no `(termId, role)` / `(family, op)` table lookup is the source of the answer.
- [ ] **One term visitor, one verb visitor, one generic accumulator.** A colocated term visitor
      (term identity = its folder, e.g. `Delivery Fee`; single default-exported function, no
      repeated term string on the dev contract), a verb visitor (e.g. `Open`), and a generic
      `terms/_any` accumulator that **enriches context** (accumulative role) without **resolving**
      (RFC-0011 v2 §2). The accumulator and the resolver are **different roles**, not competitors in
      the same dispatch pool.
- [ ] **Accumulator merge policy is explicit.** Every inherited-context field an accumulator mutates
      declares a merge policy (`append` / `replaceByDescent` / `intersect-narrow` /
      `transform-narrow`, per RFC-0011 v2 §2). **A field with no declared policy cannot be mutated**
      — enforce it in the prototype. (This is also the dial behind §7 Q2: _state-like_ fields ride
      the chain via `append`; _scope-like_ fields reset by `replaceByDescent`.)
- [ ] **Inherited context narrows BEFORE the term fires.** The term visitor resolves using context
      its ancestors already established (lineage threaded down by position) — it does **not** re-ask
      "which form/section am I in?" Demonstrate colocation: removing the ancestor's contribution
      changes (or breaks) the term's resolution, proving the term consumed inherited context rather
      than rediscovering its container.
- [ ] **Synthesized effect flows UP; semantic phase only.** The fold builds an **inspectable
      effect/resource program** (one of `MswServe` / `PlaywrightAction` / `Assertion` for this
      fragment) in a deterministic **semantic phase** — no live world I/O during traversal.
      (Execution phase is a non-goal; a computed value, if any appears, is an explicit query-effect
      node, not inline async — RFC-0011 v2 §3.)
- [ ] **Competing resolvers still route through RFC-0010.** Construct (at least) one node where two
      **specific resolvers** could match; both are turned into RFC-0010 dispatch candidates and the
      winner is chosen by specificity dominance / the existing selector — **not** first-match. The
      generic accumulator is **excluded** from this pool (it is not a competing resolver).
      RFC-0010's role here is **tie-break only**. If the create-flat fragment has no natural pair of
      competing resolvers, this may be demonstrated as a **focused constructed unit** (a
      deliberately-built two-resolver case) separate from the main traversal — that's fine, not
      scope creep.
- [ ] **First-class explain trace per node.** Each visited node emits a trace entry carrying:
      **stable lineage id / grammatical path** · visited node / particle / kind · **inherited
      context BEFORE** · matched / skipped / **rejected (with reason)** · context contribution ·
      **synthesized value / effect** · competing resolvers + the RFC-0010 decision (if any) ·
      diagnostics emitted (**+ owner: `author` / `product` / `dev`**) · **resulting context AFTER**.
      Snapshot the trace for the fragment.
- [ ] **The trace makes a WRONG result debuggable.** Show this concretely: perturb one upstream
      participant so it narrows context **wrongly**, and demonstrate the trace localizes the fault
      to **that** node (wrong context-after / wrong contribution) rather than to the downstream term
      that "did exactly what it was told." This is the acceptance bar — inspectability, not syntax.
- [ ] **Coherence flag-and-skip — prove the engine can do it (synthetic is fine).** create-flat has
      no naturally-incoherent section, and the _domain_ reasons the Standard-Experiment spec's
      sections are incoherent are now RESOLVED (RFC-0011 v2 §7 Q5 — _known meaning, incompatible
      with current lineage_; the synthetic node below should match case (c): resolves generally, no
      compatible facet). So here: inject **one deliberately out-of-place node** with an obvious
      reason (e.g. a node whose subject is unrelated to the fragment's declared intent), and show
      the fold **flags and declines to lower it** — status `skipped-incoherent`, diagnostic **owner
      = `author`**, with the reason in the trace — instead of emitting a green-but-meaningless
      effect (RFC-0011 v2 §4). This AC only needs to prove the _engine_ supports flag-and-skip; the
      **richer demonstration** (real sections, the report, `blocked`-propagation) is the companion
      spike's job, not this slice's. A **minimal status rollup** (`passed` / `skipped-incoherent`)
      over the fragment is enough.
- [ ] **One uniform per-node outcome record (single source of truth).** Every visited node yields
      one `{status, effect?, diagnostics, trace}` record; the explain trace, the status rollup, and
      the effect program are all **views over that one stream**. The rollup must **not** re-derive
      counts by string-scanning the trace — a real defect the spike exposed (RFC-0011 v2 §9).
- [ ] **Existing `e2i` still green.** The create-flat workflow and its existing assertions remain
      green; the prototype is additive and runs alongside, not in place of, the current path. No
      regression.
- [ ] **No public config / loader / API surface locked.** Visitor candidate shapes, context shape,
      merge-policy tags, and the trace entry shape stay **provisional internal IR**. Nothing
      consumer-facing — no loader, no glossary/bindings discovery globs, no method names / chaining
      — is locked by this slice.

## Non-goals (this slice)

- The **loader / config surface** (paths/globs → `bindings/` + `glossary/` roots) — still **gated**;
  back to Fernando before implementation (RFC-0011 v2 §6).
- The **public binding API anatomy** — method names, the injected-API names, jQuery-style chaining.
  This proves the _mechanism and its guarantees_, not _what you type_.
- New verbs / terms / prepositions / vocabulary or new actors.
- **Promoting any IR to public API** — candidate / context / trace shapes are internal-only.
- Real **history / trend / diff** reporting (the stable lineage id is emitted, but persisting +
  diffing reports is the deferred additive layer — RFC-0011 v2 §4).
- The **full health-check report** — a minimal status rollup is enough to demonstrate the trace; the
  severity→action map and `gate`/`strict` modes are out of scope.
- The **execution phase** (drivers running effects) and any live world I/O.

## Internal-scope flags (keep minimal and internal; provisional, not public)

- **Context shape + merge policies.** Whatever context fields the fragment actually needs (likely:
  source anchor + grammatical path, current section/role, narrowed world scope as an _abstract
  handle_ not a raw selector, a diagnostics/explain sink). Each mutated field carries a **merge
  policy** (`scope` → intersect/narrow, `diagnostics` → append, `current role/clause` →
  replace-by-descent, etc., per RFC-0011 v2 §2 / Codex). **A field with no declared policy is
  illegal to mutate from the accumulator** — enforce this even in the prototype.
- **Where candidate-building + the fold driver live** (a small internal traversal module vs.
  extending the existing dispatch prototype) — keep minimal; provisional, not public.
- **How a visitor declares the particle/node-kind it attaches to** (the dispatch discriminator) —
  the smallest thing that works for one term + one verb + one accumulator; not an API.
- **If any effect dependency exists, derive it from shared-resource identity** (RFC-0009 resource
  overlap), **never a hard-coded `dependsOn` token** (the spike's shortcut, RFC-0011 v2 §9).
  create-flat may have none — if so, say so; do not invent one.

## Why this matters

This is the **go/no-go** for RFC-0011 v2. It is the first time the visitor fold runs on **real**
create-flat input and is held to the actual bar: **reproduce the bundle's meaning without the
census, narrow context before the term fires, route competing resolvers through RFC-0010, and make a
wrong result debuggable from the trace.** If it clears the bar, the loader RFC can safely move from
"bundle object" to "visitor roots + colocated term visitors." If it fails, RFC-0008's bundle remains
a sound floor and we learn exactly where the visitor model overreaches — at the cost of one
fragment, with no public surface spent.
