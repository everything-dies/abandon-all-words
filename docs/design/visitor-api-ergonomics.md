# Design note: Visitor / interpretation-layer API ergonomics

- **Status:** Open design conversation (started 2026-06-30, Fernando ↔ Claude). **Not** a
  re-derivation from scratch — this reopens the one piece
  [RFC-0011](../rfc/0011-binding-as-grammar-visitors.md) §9 deliberately left internal: _"the
  binding API **anatomy** (`present`/`provide`/`$`) remains internal pending its own **ergonomics
  gate**."_ This is that gate.
- **Tracked in:** [#72](https://github.com/everything-dies/abandon-all-words/issues/72) (`design`).
- **Owner:** Fernando — consumer-facing surface ergonomics are his to ratify (RFC-0011 §0; memory
  `consumer-surface-ergonomics-ownership`).
- **Prior art it sits on:** RFC-0011 (accepted/built/then-archived), RFC-0009 (spec-as-program),
  RFC-0008 (consumer execution boundary — the v0 floor), RFC-0010 (specificity-ranked dispatch),
  RFC-0004 + ADR-0002/0004 (Effect, scoped). Archived implementation:
  `archive/packages/aaw/src/{execution,visitors,semantics}/` (sentence-fold, effect-program,
  playwright-runner, msw-network, binding, visitor-fold-prototype).

## Why this exists now

The whole consumer layer was **designed, built (slices #13–#17), and validated against a real
browser**, then **archived** under the "the AST is the product first — forget Playwright for now"
pivot (memory `aaw-domain-human-specs-to-playwright`). The parser is now typed and good enough that
Fernando is reopening the consumer surface. We must **build on RFC-0011, not re-litigate it.**

## The product framing (Fernando, 2026-06-30)

Non-developers (PM/PO/designers) author **e2e tests in natural-language Markdown**. It is a
_variation_ of e2e: the **network layer is mocked (MSW)** for full deterministic control, because a
real backend that can seed / clean up / restore on demand is the hard resource to depend on.
Developers participate by writing the **bridge** between the grammatical AST and a **core
middleware** (the old name was **drivers**) that manipulates MSW, localStorage, cookies, and drives
the flow via Playwright. Visitors _intercept structural fragments_ (verbs, objects, conditionals,
terms) and trigger commands (click, fill, navigate, assert). The parser stays **domain-agnostic**;
all domain knowledge lives in the two consumer-authored bridges (visitors + glossary). (memory
`parser-domain-agnostic-no-arrangements`)

## Vocabulary map — current conversation ↔ RFC-0011 (so we don't fork terms)

| Fernando's current term                                                | RFC-0011 / as-built                                                                                                                                                                                                                                                   |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| visitor that intercepts a grammatical fragment                         | **binding** = grammar-aware AST visitor keyed by particle                                                                                                                                                                                                             |
| glossary "visitor" (term → dynamic resource)                           | **`present`** — a resolver, _"I am a thing in the world"_                                                                                                                                                                                                             |
| a visitor that modifies context for downstream                         | **`provide`** — a handler, _"I reshape the world for everything downstream of me"_                                                                                                                                                                                    |
| glossary term covering a single word **or** `Delivery Fee Experiments` | a **term folder** in the glossary; folder path = identity; matches a nominal (single or compound `NominalGroup`)                                                                                                                                                      |
| "accumulate state across visitors" (the Babel/SWC/macro gap)           | **(2a) state rides forward; scope resets** — per-field **merge policy** (`append`/`replaceByDescent`); anaphora rides forward, fails loud if the establishing sentence is removed                                                                                     |
| how a verb connects to its object/term                                 | **(4c) role-mediated `.as(role)`** — verb names an abstract role (`create/field/input/navigation/option/save/status/submit/table`), term maps role→element; neither knows the other's domain                                                                          |
| outer-tree context changes a fragment's meaning                        | **(1a) content is modifier-blind** — mood/polarity/modality/guards **ride in the world**, placed by inspector handlers upstream; the verb/term never reads the modifier                                                                                               |
| "either a value or an error, inspectable, don't throw"                 | **report = health-check, not CI-gate**: never silent, never halt by default; diagnostics grouped by owner (`author`/`product`/`dev`/`dialect-data`); **inspectability bar**: _"if the visitor chain can't explain itself better than a table row, it's too magical."_ |
| full-Effect, multi-directional logic                                   | binding is `Effect<A, E, R>`; **`R` is the binding's entire awareness** (reaching outside `R` is a type error → colocation compiler-enforced)                                                                                                                         |

## The API sketch under discussion

Fernando's embryonic surface (consumer-author ergonomics — the new part):

```ts
export default visit({
  Verb("Set", ({ context, drivers, predicate }) =>
    Effect.gen(function* () {
      const target = yield* predicate.getObject().resolve(); // glossary resolution (present)
      const value = yield* predicate.getValue().resolve();
      yield* drivers.set(target, value); // driver command
    }),
  ),
});
```

- Declarative registration keyed by **kind + discriminator** (`Verb("Set", …)`).
- **Dependency-injected** bag `{ context, drivers, predicate }` — the core supplies the world.
- `predicate` is a **grammatical query** over the clause (DOM/jQuery-like), `.resolve()` is the
  vocabulary/glossary step.
- Returns **one composable `Effect`** (not async/await + a trivial Effect — keep the monad intact).
- The as-built anatomy this refines: `present`/`provide`/`$` +
  `BindingResolver`/`SelectorDescriptor` in `archive/.../execution/binding.ts`. **Open: reconcile
  `visit({Verb(...)})` ergonomics with `present`/`provide`.**

## The interpretation model: a 3-directional fold (= RFC-0011's attribute-grammar fold)

1. **Down (inherited):** outer-tree context (section / conditional / scenario-mode / journey) flows
   into each fragment → Effect **Context/Reader** (`R`); placed by upstream `provide` handlers.
2. **Up (synthesized):** within a sentence, resolve **inside-out** — terms/objects at the leaves
   first, then the verb synthesizes its action from resolved parts → the returned **`Effect`**
   value. Within a sentence Effect's `provideService` gives colocation for free.
3. **Across (accumulated):** document-order state threads forward → the AAW **sentence-fold**
   (`reduce` + `settle` applying the per-field **merge policy**). Effect owns injection; AAW owns
   the across-sentence state fold.

Net: **Reader + State + Effect over a tree fold** — which is why Effect (not plain callbacks): it
carries inherited context down, synthesized values up, accumulated state across, errors as values.
(Effect over RxJS — spike #9 — because the world stays _injected_, not _threaded_.)

## What is genuinely NEW / sharpened in this conversation (vs RFC-0011)

- **Style-invariance as a hard requirement:** the _same_ visitors must fire across all **four prompt
  registers** (narrative / gherkin / terse / canonical) because they parse to the same construction.
  This makes the four-variant corpus work a _proof obligation_ for the visitor layer, not just data.
- **Glossary primitive must span multi-word terms** (`Delivery Fee Experiments`) with the **same API
  and injected deps** as a grammar visitor — one uniform primitive over a nominal kind.
- **Glossary resolver picks dynamic resources, not just selectors:** term + _how it's described_
  (success vs failure) → a **snapshot per endpoint-variation** served through MSW (record-once,
  freeze) → every app state representable deterministically.
- **Playwright journey isolation:** a **fresh browser context per journey** (isolated
  cookies/storage/cache) so journeys don't leak into each other. Parked topic, flagged as important.
- **The `visit({...})` callback ergonomics itself** — RFC-0011 kept `present`/`provide` internal;
  this is the first attempt at the consumer-author-facing shape.

## Open questions (the forks to grill)

1. **Direction order:** clean two-pass (push inherited context down, then resolve up reading it) or
   a fixpoint (a term needs a sibling's already-resolved value)? RFC-0011's split (within-sentence
   colocation + across-sentence fold) leans two-pass.
2. **Glossary vs grammar on the same span:** `Delivery Fee` is both a `Term` (glossary) and the
   `Object` of `Set` (grammar). RFC-0011 answer: **role-mediated** — glossary `present`s, the verb
   consumes it via `.as(role)`; RFC-0010 specificity-ranked **dispatch** is the tie-break. Confirm
   this is still the model under the `visit({...})` surface.
3. **State visibility:** can a `present` resolver read state a verb visitor wrote? RFC-0011: state
   rides forward via merge policy; anaphora ("the experiment" ← earlier "Create … named X") proves
   yes. Confirm scope/merge dials.
4. **How directions combine:** does the inherited context get handed to the glossary resolver so it
   picks the failure-vs-success snapshot? RFC-0011 says **no** — content is modifier-blind; the
   modifier rides in the _world_ (a `provide` upstream swapped the fixture), and `present` reads a
   world that already _means_ "failure." This is subtle and worth re-deriving with a concrete
   example.

## Next steps

- **Pseudo-visitor exercise** on a real north-star fragment (e.g.
  `Set Delivery Fee Surcharge value for each range` or `Select '…' on 'Delivery fee' field`): walk
  it as the 3-directional fold, write the pseudo-visitors, show how the prompt affects reality.
- **Grill with Matt Pocock's skill** to stress-test the ergonomics.
- **Decide:** un-defer RFC-0011's ergonomics gate as a tracked issue, or keep exploring first.

## Appendix — "would Rust have helped?" (Fernando asked 2026-06-30)

Short answer: **not for the architecture; maybe later as a targeted optimization.** Rust's strengths
(sum types + exhaustive matching for ASTs, ownership-checked correctness, native speed, WASM) are
genuinely attractive for a typed-AST core. But this project's gravity is **between two ecosystems
Rust can't replace**: (a) upstream, the heavy NLP is **Python/PyTorch** (Stanza, benepar, LingMess)
— Rust still subprocesses to Python; (b) downstream, the consumer surface targets **Playwright +
MSW + the authoring/Effect-TS ergonomics** — all JS/TS. Effect-TS already buys ~80% of Rust's
type-safety value for the AST/visitor logic (typed errors, `R`-as-awareness compiler-enforced
colocation, structured concurrency/instrumentation) with none of the cross-ecosystem friction, and
keeps the whole repo on one stack (the package DAG, the conventions). Where Rust _could_ still earn
a place: a hot fusion/parse inner loop compiled to native or **WASM for in-browser parsing** — an
optimization we'd adopt only if perf demands, not a foundation we gave up.
