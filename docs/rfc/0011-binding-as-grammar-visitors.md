# RFC-0011: Binding as Grammar-Aware Visitors

> [!WARNING] Superseded / historical — see [docs/design/redesign.md](../design/redesign.md) for the
> current product model. This RFC remains as design history only.

- **Status:** **Accepted / Ratified** (2026-06-24). The design was validated by spikes (#7–#12) and
  **built into `src/`** across promotion slices #13–#17 — engine, both drivers, loader, and report —
  all `e2i`-green and litmus-clean. Supersedes the v1 loader draft
  (`.feedback/2026-06-21T12-31-17/28-rfc-0011-loader-surface.md`).
- **Proposed final location:** `docs/rfc/0011-binding-as-grammar-visitors.md`
- **Relates to:** RFC-0008 (consumer execution boundary — the v0 _floor_ this supersedes as the
  model), RFC-0009 (spec-as-program — this is its consumer-author realization), RFC-0010
  (specificity-ranked dispatch — the resolver tie-break), RFC-0004 (Effect-TS evaluation — the
  chosen runtime).
- **Decision owner:** Fernando — the binding/config/report surfaces are consumer-facing ergonomics
  he owns. Each surface that locked (config, report) came back to him for ratification before it
  shipped.

## 1. Problem

RFC-0008 modelled a consumer binding as a hash table — `(termId, role) → selector`,
`(family, op) → handler`. That is a fine **v0 floor** but a poor primitive, for two reasons:

1. **Lifetime maintenance** — a census you register/de-register forever and must keep in sync with
   the world.
2. **Static ceiling** — a key→value map cannot express _"this term/verb means something different
   here than there"_, which is the actual nature of interpreting prose.

This RFC replaces the _primitive_ (not the floor): **a binding is a grammar-aware AST visitor**, and
resolution is a **denotational semantics** the consumer authors — an attribute-grammar fold over the
spec tree, interpreted into a world by algebraic-effect handlers.

## 2. The model

A spec is parsed into a tree. **Bindings are visitors keyed by grammatical particle** — verbs,
terms, prepositions, determiners, modality, guards, scopes. There is **no privileged grammar**:
every particle is a binding, one mental model.

- **A term is a folder** in the glossary
  (`glossary/components/delivery-fee/{definition.md, binding.ts}`); the **folder path is the
  identity**, `binding.ts` owns the concrete selectors/endpoints. `bindings/` is particle-organized
  (`verbs/`, `prepositions/`, …).
- **Two API verbs:** **`present`** (a resolver — "I am a thing in the world") and **`provide`** (a
  handler — "I reshape the world for everything downstream of me").

### 2.1 Three rulings that make it cohere

- **(1a) Content is modifier-blind.** Verbs and terms act only on the world they're handed. Mood,
  polarity (`no`), modality (`expected to succeed`), focus (`as`), and guards (`if needed`) all
  **ride in the world**, placed there by inspector _handlers_ upstream. _"There is no X"_ =
  `given ∘ no ∘ exist(X)`: `exist` does only `subject.present()`; the negated fixture world makes
  that _mean_ "seed absent." `exist` never reads "no."
- **(2a) State rides forward; scope resets.** A statement can change the world for the statements
  _after_ it. A per-field **merge policy** is the dial: _state-like_ fields (referents, facts)
  `append`/ride forward across siblings; _scope-like_ fields `replaceByDescent`/reset. Anaphora
  (_"the experiment"_ referencing an earlier _"Create … named X"_) rides forward; remove the
  establishing sentence and it **fails loud**.
- **(4c) Role-mediated.** `.as(role)` is the _only_ contract between a verb and a term: the verb
  names an abstract role (`container`/`input`/…), the term maps role→element. Neither side knows the
  other's domain.

## 3. The runtime — Effect-TS

A binding is `Effect<A, E, R>`, and **`R` (the environment) is the binding's entire awareness.**
Reaching outside `R` is a _type error_, not a convention — so **colocation and "no outside
awareness" are compiler-enforced**. Ancestors fill `R` via `provide` ("resolved until me"). The
division proven by spike #10 and built in #14:

- **Within a sentence**, Effect's `provideService` gives colocation for free — binding bodies never
  thread the world.
- **Across sentences**, an AAW **sentence-fold** threads the world forward (a `reduce` + `settle`
  applying the merge policy). Effect owns injection; AAW owns the across-sentence state fold.

(Effect was chosen over RxJS — spike #9 — because the world stays _injected_, not _threaded_; the
moment a binding composes, a Reader-less stream leaks the world back into the surface.)

## 4. The core/consumer cut (first principle)

The library is app-agnostic; **nothing DPS-shaped enters it.** The **litmus**, applied on every
promotion PR:

> _names a concrete selector / URL / endpoint / domain concept → **consumer**; reusable by a totally
> different app unchanged → **core**._

- **Core (`src/`)** — the engine (visitor fold, sentence-fold + merge policy, effect-program,
  RFC-0010 dispatch, report), the API primitives (`binding`/`present`/`provide`/`$`, the **`World`
  interface**), the substrate **drivers** (Playwright, MSW) — endpoint/selector-agnostic, and the
  always-on **English grammar pack**.
- **Consumer** — the glossary (terms + their concrete selectors/endpoints), the specs, app-specific
  bindings, `aaw.config.ts`. The driver receives a selector/handler the _consumer_ hands it; it
  never names one of its own.

This held across all five build slices, verified by `rg` each time.

## 5. The world & drivers

The **`World` interface** is the abstract capability contract bindings call (`present`, `shows`,
`.as(role)`, `seedMode`, `targeting`, …). Drivers implement it per substrate:

- **Playwright (DOM)** — `.as("container")`→a real locator from the _consumer-supplied selector_;
  actions/assertions on a real `Page`.
- **MSW (network)** — `seedMode` registers _consumer-supplied_ `http.get` handlers (via Playwright
  routing) to intercept the real app's requests.

Both proven against a real browser (#12, #13, #16) with the binding bodies unchanged — the
abstraction survives reality.

## 6. The config (public surface)

```ts
export default defineConfig({
  specs: "specs/**/*.spec.md", // glob → the prompts
  glossary: "glossary", // root → term folders (definition.md + binding.ts), nestable
  bindings: "bindings", // root → particle dirs
  drivers: { dom: playwright(), network: msw() }, // substrate drivers, named by capability
});
```

The loader discovers the trees, loads colocated bindings, registers drivers, layers the always-on
English grammar pack (consumer bindings override per-particle via the RFC-0010 layer policy), and
emits **load-time diagnostics** (config / coherence / coverage / driver) before the browser opens.
(There is no `defaults` field — English is the only language, so the pack is simply always on.)

## 7. The report (public surface) — the product

The posture is **health-check, not CI-gate**: _never silent_ (every problem surfaces as a
diagnostic) and _never halt by default_ (the run returns a report rather than throwing). The report
is a **view over the outcome stream** — no new IR:

- **rollup** by status (`passed`/`failed`/`blocked`/`skipped`/`ambiguous`);
- per-spec **outcomes**, each with a stable `lineageId`, a **`traceDelta`** (this node's
  contribution, not a cumulative snapshot), `effect`, `blockedBy`;
- **diagnostics grouped by owner** — `author` (incoherent spec), `product` (app wrong), `dev` (no
  binding), `dialect-data` (unknown term) — so findings route to the right person.

Per-run only; the stable lineage ids keep history a future additive layer.

## 8. Inspectability — the acceptance bar

Adopted from Codex's review of the concept: _"if the visitor chain cannot explain itself better than
a table row, it is too magical for a consumer-facing surface."_ Every resolution emits an explain
trace; the report makes a wrong result debuggable, localizing a fault to the node (and, across
depth, the ancestor) that caused it. This was the gating criterion for every slice.

## 9. As-built & deferred

**Built (`src/`, slices #13–#17):** boundary (`World` interface + Playwright driver); 2a
sentence-fold + effect-program (uniform outcome record); the loader + grammar pack; the MSW driver;
the report. Public surfaces: **config + report**. The binding API **anatomy**
(`present`/`provide`/`$`) remains **internal** pending its own ergonomics gate.

**Deferred (knowingly):** full unification of the AST visitor-fold and the sentence-fold (today a
common-shape adapter); a single `run(config) → Report` entry (the report assembler currently takes
an internal `ExecutionProgram`); `gate`/`strict` mode + a severity→action map (mode is policy);
history/trends; and **non-Playwright drivers** (LLM/CLI/API) — the general "framework for the
prompt" that _emerges_ once a second handler set targets the engine. We earn the framework by
shipping the library.

## 10. Decision

**Accepted.** The hash-table binding is the degenerate floor; the model is a denotational semantics
over Effect, with an app-agnostic core, consumer-owned concretes, and inspectability as the bar. The
cut held end to end.
