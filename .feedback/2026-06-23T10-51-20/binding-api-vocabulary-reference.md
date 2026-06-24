# Binding API Vocabulary — Reference (provisional, gated)

- **Status:** provisional design, co-designed with Fernando in the 2026-06-23 API-anatomy dialogue.
  **Not locked** — this is the API anatomy RFC-0011 v2 deferred. On **Effect-TS**.
- **Decision owner:** Fernando (consumer-surface ergonomics). Everything here is shape-to-feel, not
  a contract.
- **Relates to:** `rfc-0011-v2-binding-as-grammar-visitors.md` (the mechanism this is the surface
  of), issue #9 (runtime spikes), the experiment prompt's coherent scenario.

## Decisions locked in the dialogue

1. **Runtime: Effect-TS** (RxJS dropped). The point: a binding is `Effect<A, E, R>`, and **`R` is
   its _entire_ awareness** — reaching outside `R` is a _type error_. Ancestors fill `R` via
   `provide` ⇒ "resolved until me." So **colocation + no-outside-awareness are compiler-enforced**,
   not conventions.
2. **No privileged grammar.** Every particle is a binding — verbs, terms, determiners, prepositions,
   modality, guards, scopes. One mental model, no exceptions.
3. **(1a) Content is modifier-blind.** Verbs/terms act on the injected world only; **mood / polarity
   / modality / guard / focus all ride _in the world_**, put there by inspector handlers upstream.
4. **(2a) State rides forward; scope resets.** A statement can change the world for the statements
   _after_ it (state-like fields `append` across siblings); scope-like fields `replaceByDescent`.
   The Q2 per-field merge policy is the dial. The engine threads the world through a section's
   sequence.
5. **(4c) Role-mediated.** `.as(role)` is the _only_ contract between a verb and a term: the verb
   names an abstract role (container/input/toggle/surface/notice/control…), the term maps
   role→element. Neither sees the other's domain.
6. **Two API verbs:** **`present`** (resolvers — "I am a thing") and **`provide`** (handlers — "I
   reshape the world onward").

## The injected `$` (the contents of `R`)

`$.world` (already shaped by ancestors _and_ earlier siblings) · `$.provide(w⇒w′)` (reshape onward;
state-like rides to siblings, scope-like to children) · `$.subject` / `$.object` / `$.complement`
(resolved denotations — their bindings already ran) · `$.target` (the world's current focus;
defaults to `$.object`, re-pointed by prepositions) · `$.value` (literal) · `$.head` (my lexical
head) · `$.up(pattern)` / `$.owner` (ancestor queries — comonadic) · `$.onlyIf(w⇒bool)` (guard) ·
`.as(role)` on any denotation (the 4c request).

## The World (abstract; Playwright/MSW behind it)

modes set by inspectors: `w.seedMode()`, `w.negated()`, `w.willSucceed()` · anaphora:
`w.withReferent(id,x)`, `w.referent(id)` · focus: `w.targeting(x)`, `w.including(x)`,
`w.calling(host,name)` · guard: `w.requires(thing)` · lookups: `w.named(name)`, `w.entity(id)`,
`w.component(id)`, `w.surface(id)`. A **denotation** answers `.as(role)→element` and the action
verbs `.present()/.save()/.open()/.choose(v)/.set(v)/.add()/.on()/.create(v)/.shows(v)/.appears()`.

## Handlers — inspectors that only reshape the world

```ts
// scopes/given.ts              → seed mode (registers mocks; they persist)
export default ($) => $.provide((w) => w.seedMode());
// determiners/no.ts            → negative polarity
export default ($) => $.provide((w) => w.negated());
// determiners/the.ts           → resolve the established referent (anaphora)
export default ($) => $.present((w) => w.referent($.head));
// modality/expected-to-succeed.ts
export default ($) => $.provide((w) => w.willSucceed());
// prepositions/as.ts · for.ts  → re-point the focus onto my complement
export default ($) => $.provide((w) => w.targeting($.complement));
// prepositions/including.ts    → add my complement as an included value
export default ($) => $.provide((w) => w.including($.complement));
// modifiers/named.ts           → attach a name to my host
export default ($) => $.provide((w) => w.calling($.host, $.value));
// guards/if-needed.ts          → run my clause only if the world says it's needed
export default ($) => $.onlyIf((w) => w.requires($.subject));
```

## Resolvers — content that acts on the injected world (modifier-blind, role-mediated)

```ts
// verbs/exist.ts     "A X exists" · "There is [no] X"   (mode+polarity decide seed/assert · present/absent)
export default ($) => $.subject.map((t) => t.present());
// verbs/save.ts      "Saving … expected to succeed" · "Save the experiment"
export default ($) => $.subject.map((t) => t.save());
// verbs/open.ts      "Open Experiments"
export default ($) => $.object.as("surface").map((s) => s.open());
// verbs/select.ts    "Choose …" · "Select X as Y" · "Select AB Test" · "Select Zone Z"
export default ($) =>
  Effect.all({ f: $.target.as("input"), v: $.value }).map(({ f, v }) => f.choose(v));
// verbs/set.ts       "Set Hypothesis to X" · "Set Number of Variations to 1"
export default ($) =>
  Effect.all({ f: $.object.as("input"), v: $.value }).map(({ f, v }) => f.set(v));
// verbs/add.ts       "Add a vendor filter for Vendor IDs including 10040" · "Add Target Group [if needed]"
export default ($) => $.object.as("control").map((c) => c.add());
// verbs/activate.ts  "Activate the experiment"
export default ($) => $.object.as("toggle").map((t) => t.on());
// verbs/create.ts    "Create a new experiment named X"   (acts AND rides the referent forward — 2a)
export default ($) =>
  Effect.gen(function* () {
    const made = yield* $.object.as("entity").map((e) => e.create($.value));
    yield* $.provide((w) => w.withReferent($.object.head, made));
    return made;
  });
// verbs/contain.ts   "The Standard Experiment list contains X"
export default ($) =>
  Effect.all({ host: $.subject.as("container"), what: $.object }).map(({ host, what }) =>
    host.shows(what),
  );
// verbs/appear.ts    "A saved confirmation appears"
export default ($) => $.subject.as("notice").map((n) => n.appears());
```

## Terms — glossary, role→selector (verb-blind; selectors are theirs)

```ts
// glossary/terms/_any.ts                              default: the thing the world knows by my name
export default ($) => $.present((w) => w.named($.head));
// glossary/entities/standard-experiment/binding.ts   .as("container")→list · .as("entity")→form
export default ($) => $.present((w) => w.entity("standard-experiment"));
// glossary/components/delivery-fee/binding.ts         .as("container")→table · .as("input")→field
export default ($) => $.present((w) => w.component("delivery-fee"));
// glossary/surfaces/experiments/binding.ts            .as("surface")→/experiments
export default ($) => $.present((w) => w.surface("experiments"));
```

Hypothesis, Objective, Zone, Number of Variations, Participant Share, Vendor IDs, Target Group,
saved confirmation → all fall to `terms/_any`; only terms owning real selectors get their own file.

## Three assemblies (the proof)

- **"There is no Standard Experiment named X"** → `given ∘ no ∘ named ∘ exist(Standard Experiment)`.
  Inspectors made the world _seed + negated + named_; `exist` does `subject.present()`, which on
  that world _means_ "seed the mock absent." `exist` is blind to all of it. **(1a)**
- **"Select 'Conversion' as the Experiment Objective"** → `as(target=Objective) ∘ select`. `as`
  re-pointed focus; `select` reads `$.target` and chooses the value, never naming the Objective.
  **(4c)**
- **"Activate the experiment"** → `the(referent "experiment") ∘ activate`. `the` resolves the
  referent `Create` made three sentences earlier and rode forward; `activate` toggles it. **(2a)**

## What the engine must provide (instrumentation)

- **2a threading:** run a section as a fold carrying the world forward across siblings — state-like
  `append`, scope-like `replaceByDescent` (the Q2 merge policy).
- **4c negotiation:** `.as(role)` as the sole verb↔term contract.
- **handler-before-content:** a content word's governing inspectors sit above it in its `R`, so
  they've reshaped the world before it runs (what makes "modifier-blind" true).

## Next

1. **(After #9 lands)** make a runnable slice of this on the chosen runtime (Effect), so Fernando
   feels it execute on the real prompt.
2. Sharpen the vocabulary words (`present`/`provide`/`seedMode`/`targeting`/`as(role)`) against
   author taste.
