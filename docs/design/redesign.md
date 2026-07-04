# AAW — Redesign (living design notes)

Working design for the next version of the library. Fernando is reviewing and may change
terminology, APIs, and concepts **drastically**. The existing [`CONTEXT.md`](../../CONTEXT.md),
[`docs/adr/`](adr/), and [`docs/rfc/`](../rfc/) are **archive / accessory** — consulted for a
clearer past articulation when an idea is fuzzy, never the backbone. Nothing here is locked.

Status: exploratory, opened 2026-07-02. Grilling in progress (`/grill-with-docs`).

## Design philosophy — flexibility first _(Fernando; candidate ADR)_

The library pushes **flexibility and composability to their limits.** Anything can be composed,
extended, and overridden. Safety and consistency are **evangelized defaults + loud diagnostics**,
**never hard constraints.** Where a "safe" shape (e.g. global dialect, binding-only override) is
preferred, it is the _convention we shape teams toward_, not a rule the engine forbids you to break.
The engine's job is to make deviations **visible and explainable**, not impossible.

---

## 1. The filesystem as API

**Thesis.** The directory tree _is_ the interface. Where a file sits determines what applies to it.
There is no external configuration registry — **placement is configuration.**

_Accessory precedents (reference, not backbone):_ `.git` config layering (system → global → local,
`--show-origin`), `.editorconfig` (nearest-wins, `root = true`), `.htaccess` (per-directory,
`AllowOverride`); formal model: defeasible / nonmonotonic inheritance (Touretzky, _The Mathematics
of Inheritance Systems_, 1986).

**Inheritance from ancestors.** A node's effective settings = the **merge of its ancestor chain**,
root → … → parent, with the node's own local declarations layered last. Transitive: each parent
already carries its own ancestors' merged result. **Nearest declaration wins.**

**Merge is the strategy** _(Fernando, decided)_. A layer never whole-replaces its inheritance; it
**merges** onto the accumulated result. Merge is the single universal operation of the cascade.
_What_ merges is opaque to the mechanism.

**Uniform over concerns.** The same cascade carries every kind of inheritable thing — glossary,
grammar/dialect, context, state, … — and the mechanism does not know or care which. Per-concern,
only the **merge semantics** differ (union vs. override vs. deep-merge). One cascade, many payload
types.

**Two directions, same tree.** _Assembly_ runs top-down (root → leaf, merging). _Lookup_ runs
bottom-up (a reference resolves to its nearest-ancestor definition). Fernando's earlier "resolved
bottom-up and top-down, accumulative."

**Determinism + explainability** _(intended)_. Effective config is a pure function of `(path, tree)`
— fits the determinism contract. Every resolution is explainable: "why does X apply / mean Y here?"
→ the winning layer + what it overrode (cf. `git config --show-origin`, the CSS inspector). This
turns `.htaccess`'s action-at-a-distance weakness into an auditable strength.

### Open questions (grilling queue)

- **Q-A — Unit of declaration.** → **resolved (2026-07-04):** config is **glob-declared** (the
  consumer configures the globs; no hardcoded filenames). It lives as a tree of **per-term
  folders**, each with `index.md` (non-dev prose) + `handler.ts`|`handlers/index.ts` +
  `context.ts`|`contexts/index.ts`.
- **Q-B — Does grammar/dialect cascade, or is it global?** → **resolved (§2):** it cascades **with
  override**, uniform with the other concerns. The _writable shape_ is global; the _binding_ (shape
  → effect) is what cascades and can be overridden per subtree.
- **Q-C — Per-concern merge semantics.** Which concerns union, which override, which deep-merge?
- **Q-D — What does "state cascades" mean?** Initial/seed state inherited (runtime evolution
  separate)?
- **Q-E — Boundary.** → **resolved (2026-07-04):** the **invocation/config dir** is the boundary;
  the walk never climbs above it. Safe here because config is glossary-glob-resolved, not
  spec-ancestor inherited — running a spec subtree can't lose ancestor config.
- **Q-F — Explicit controls.** Do leaves need `inherit` / `reset` / `don't-inherit` overrides (cf.
  CSS `unset`/`revert`, Apache opt-in inherit)?
- **Q-G — Shape.** Strictly tree (single parent chain) vs. includes/mixins (multiple inheritance →
  ambiguity). Lean: tree-only to start.

_Decisions get promoted out of this queue into prose as they resolve._

**Resolved cascade model (2026-07-04).** The cascade no longer runs over the _spec_ ancestry — it
runs over the **glossary term-tree** (Q-A). A spec resolves the **terms it references**; each term's
effective config = its own folder + its **glossary-folder ancestors** (nearest/deepest wins). So a
test pulls only the reality it names, `compileCascade` folds a term's folder-ancestor chain, and the
explain-resolver reads _"this handler came from `/glossary/checkout/`."_ Boundary = the invocation
root (Q-E). Tree-only (Q-G). Network merge = union-of-routes + override-by-route (Q-C, network).

---

## 2. Grammar (the dialect layer) — _name provisional (see collision note)_

**What it is.** A set of **dev-authored contracts** that watch for grammatical structure in a spec
and trigger behavior. A contract is expressed structurally, through the API we build — e.g. "verb =
_Open_, object = _the page_ ⟨X⟩" — and fires an effect (navigate the browser).

**Two grammars — do not conflate.**

- **English grammar** = the prose-AST (the finished parser). Parses spec prose into a deep typed
  core (verb / object / subject / modifiers…). Style-normalizing, domain-agnostic. Answers _"what is
  the grammatical core of this sentence?"_
- **Dialect grammar** (this layer) = dev-authored contracts matched against that core, firing
  Playwright behavior. Answers _"does this sentence match an actionable contract, and what does it
  do?"_

The dialect grammar **sits on top of** the prose-AST. That is _why_ the same grammar works for all
styles: the prose-AST already collapses surface variety into core parts, and the contract matches
the **core**, not the phrasing.

**Domain / value-agnostic.** The grammar knows the verb's behavior (_Open_ → change URL) and the
contract shape, but **not** the domain values. `Open the page "About me"` and
`Open the page "Contact"` match the same contract; the grammar does not know `"About me"` →
`/the-company/about-us`. Resolving object → concrete resource is the **glossary/resource** layer's
job. Division of labor: **verb-level behavior + structural contract = grammar; object/noun-level
resolution = glossary.**

**It defines the contract (grammaticality-as-actionability).** A spec produces real Playwright
actions only if it **complies with the dialect**. Non-compliant prose → **shallow spec** (parsed,
but no action fires). The dialect is the boundary between _words_ and _behavior_.

**Scope (Q-B, resolved).** The dialect **cascades with override**, uniform with
glossary/context/state — _not_ a special no-override concern (an earlier over-refinement, corrected
by Fernando). Reality forces it: a messy app may need `Open page ⟨X⟩` to navigate-by-URL across most
of the UI but click a table or the pagination in one subtree. So a subtree can **override a
contract's binding**.

**Shape vs. binding (the footgun resolver).** Override is safe because the dialect splits in two:

- **Contract shape** (author-facing): the writable structure — `Open page ⟨X⟩`. **Global, stable.**
  Authors learn one dialect and write it everywhere; the shape never changes by folder.
- **Binding** (dev-facing): how a shape maps to a Playwright effect. **Cascades, overridable per
  subtree.** The only thing a messy app re-wires locally.

So "learn English once" holds — the shape is global; only the mechanism is re-wired, by devs,
locally.

**Convention, not enforcement** _(per the flexibility-first philosophy)_. "Shape global / only
binding cascades" is the **default and evangelized convention**, not an enforced rule. A consumer
_may_ push override all the way to author-facing **meaning** if they have a legit use — the engine
permits it. The guard is **loudness**, not prohibition: the deeper the override, the louder the
explain-resolver flags it.

**Overrides must be loud.** Every binding override is surfaced by the explain-resolver ("here,
`Open page` is re-bound to click-table at `checkout/…`, deviating from the global default") — never
silent. Fits the thesis: _make wrong-reason outcomes loud and detectable._

**Consistency is the evangelized ideal** _(design value; candidate ADR)_. A well-designed app ends
up with one grammar that works across its entire UI; override is the **escape hatch for inconsistent
reality** (DPS will need hacks), not the happy path. The library should shape teams toward
consistency — possibly reporting override density as a smell.

**Collision note (naming, unresolved).** "Grammar" is overloaded: (a) the prose-AST's _English_
grammar, (b) the retired experimental "Grammar Graph/Candidate," (c) ADR-0003's blessed term
**"dialect"** for exactly this layer. Options: keep "grammar" for this layer + call the parser layer
"English grammar"; or name this layer **"dialect"** and reserve "grammar" for the parser. Decision
pending.
