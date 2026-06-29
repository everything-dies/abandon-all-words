# 02 — Architecture & Pipeline

## Module map (as built)

```
config/        load + types ........... reads .aaw/e2i.json, resolves glossary/specs/visitors paths
surface/       analyze + discover + types .. Markdown → SurfaceArtifact (headings/para/list/table)
fragments/     from + types ........... SurfaceArtifact → SourceFragment[] (clean text + role)
grammar/       analyze + types ........ Fragments → GrammarArtifact (candidate nodes/edges)  [TOY]
intent/        schema + parse + references + types + data .. validate an IntentArtifact       [no producer]
advisory/      schema + types ......... advisory/v0 artifact + provider interface  [GPT, in progress, schema-only]
schema/        validate + types ....... Valibot adapter (parse/safeParse → ValidationResult)
visitors/      collect + types ........ load consumer visitor modules; validate export shape   [never invoked]
runner/        load + types ........... config → {glossary, specs, visitors} (surface-only)
source/        types .................. SourceReference (anchor + text)
files.ts       recursive .md/.js finder
change.ts      immutability-helper wrapper
cli.ts         `aaw surface` / `aaw project`
index.ts       namespaced public surface
```

The dependency DAG is clean and acyclic: `surface` is the anchor root; `source`, `fragments`,
`grammar`, `intent` depend on it for `SourceReference`; `schema` is leaf-ish; `runner` composes
`config` + `surface` + `visitors`. **This is good layering.** No complaints about the module
boundaries themselves — the problem is what's *between* them.

---

## A1 — 🔴 The normalization gap: there is no bridge from `grammar/` to `intent/`

This is the architectural headline. The pipeline is drawn as
`surface → fragments → grammar → (advisory) → normalization → intent`, but:

- `grammar/analyze.ts` emits a `GrammarArtifact` and **nothing consumes it** except its own test.
- `intent/parse.ts` validates an `IntentArtifact` and **nothing produces one** except test fixtures.
- There is no `normalize/` module, no `Normalization Visitor` orchestration, no function whose type
  is `GrammarArtifact (+ glossary + advisory) → IntentArtifact`.

So the two halves of the system are not connected. The `intent` module is, today, a **validator for
hand-authored artifacts** — which is why the only intent test (`test/intent/artifact.test.ts`)
builds its artifact by hand. The single most important transformation in the product
("source-backed meaning → canonical intent") has no home in the architecture yet, even as an empty
file or a typed stub. I would expect, at this stage of an A-level effort, at least a
`normalize/` module with a typed signature and a `// not implemented` body, so the seam is *named*.

---

## A2 — 🟠 The visitor framework is the most over-engineered part of the system

`CONTEXT.md` spends enormous, careful design budget on the extension model: Visitor Families,
Matchers, Ordering, Match Traces, Visitor Results, Artifact Patches, Visitor Context, Export
Groups (`CONTEXT.md:43-94`, `:368-490`). It explicitly aims for "Babel-style granular interception."

What exists (`src/visitors/collect.ts`, `src/visitors/types.ts`):

- A loader that recursively imports `.js`/`.mjs` modules, checks that exports are named after one of
  seven families, and checks that each export's values are functions. That's it.
- `VisitorContext = { state?: unknown; meta?: unknown; methods?: unknown }` — **completely
  untyped**. Three optional `unknown`s.
- `VisitorRegistry` stores the loaded groups. **Nothing ever calls a visitor.** There is no
  dispatcher, no matcher, no ordering, no context construction, no `methods` implementation.
- The example module `.lab/dps/visitors/pricing.mjs` calls `context.methods.match(...)`,
  `context.methods.relationships(...)`, `context.methods.bind(...)` — **none of which exist
  anywhere.** The example is writing against an API that has not been built.

Babel earned its visitor API over years of real plugins solving real problems. Designing that level
of plugin sophistication **before a single first-party visitor runs against a single real spec** is
the textbook way to get an extension API that is simultaneously elaborate and wrong. You will not
know whether "families + matchers + ordering + traces + patches" is the right shape until you have
felt the pain that shape is supposed to relieve — and you can't feel it yet, because normalization
(A1) doesn't exist to host visitors.

**Recommendation:** freeze the visitor *spec* as target design, and let the *implementation* stay a
loader until the first normalizer genuinely needs one consumer hook. Build the API from one real
hook outward, not from the ontology inward. When you do build it, the untyped `VisitorContext` is
the first thing that has to die — an extension API whose context is `unknown` gives consumers
nothing and gives you no compiler help at the boundary that matters most.

---

## A3 — 🟠 Core/consumer boundary is already leaking — and it's structural, not a typo

`CONTEXT.md` is emphatic and repeated: the core must not hardcode DPS; domain vocabulary lives in the
**glossary**; `Delivery Fee` should travel as source-backed data, not as a core concept
(`CONTEXT.md:370-372`, `:447-449`, `:628-695`).

Yet the first grammar implementation does this (`src/grammar/analyze.ts:166`):

```ts
/\b(?:[A-Z][A-Za-z0-9]*|DPS|ASA|DF)(?:\s+(?:[A-Z][A-Za-z0-9]*|DPS|ASA|DF))+\b/gu
```

`DPS`, `ASA`, `DF` — three DPS-specific acronyms — are **baked into the core grammar analyzer.** This
is not sloppiness; it's a *symptom of an architectural ordering problem*: the grammar stage runs with
**no access to the glossary**. `grammar.analyze(fragments)` takes only fragments. So the layer that
is supposed to recognize domain terms has no domain vocabulary to recognize them with, and the only
way to make the DPS tests pass was to smuggle DPS terms into the regex.

The design says term recognition should be glossary-driven; the architecture makes that impossible at
the grammar stage because the glossary isn't an input. Either:

- (a) grammar must take resolved glossary vocabulary as input (term candidates come from the glossary,
  not a TitleCase heuristic), or
- (b) term resolution moves *out* of grammar into a later vocabulary/normalization stage that *does*
  have the glossary, and grammar stays purely structural (sentences, quoted/numeric values,
  operations).

Right now it's neither, and the seam is held together with hardcoded acronyms. This is the
canary for R5/R7 (DPS overfitting).

---

## A4 — 🟡 Spec discovery has no boundary — context and notes are loaded as specs

`surface/discover.ts:7` is `find({ roots: [root], extensions: [".md"] })` — **every** `.md` file
under the specs root. `runner/load.ts` surface-analyzes all of them as specs. In the DPS lab that
means `README.md`, `_context.md`, `CAPABILITY_NOTES.md`, and `authoring-styles/*.md` would all be
treated as executable spec source.

But `_context.md` is explicitly *inherited context*, not a spec; `CAPABILITY_NOTES.md` says of itself
"They are not executable spec source"; the authoring-styles file says "These examples are not
executable source yet." The system has no way to tell. There is no `.spec.md` convention enforced, no
frontmatter, no context/spec distinction in discovery — even though the design (`CONTEXT.md:600-605`,
`:1056-1061`) leans heavily on inherited context files being a *different kind of input* from specs.

This will produce confident nonsense the moment normalization exists: the glossary's relationship
prose and the capability notes will normalize into "intents." The discovery boundary needs to be a
real, typed distinction before the pipeline can consume a folder safely.

---

## A5 — 🟡 Glossary is configured and surface-parsed, but there is no glossary *model*

`runner/load.ts` runs the *same* surface analysis over the glossary directory as over specs, yielding
`SurfaceArtifact[]`. That's it. There is no:

- alias index (the `Aliases:` line the design depends on, `CONTEXT.md:155`),
- relationship graph (the entire relationship dialect, `CONTEXT.md:198-258`),
- term → concept resolution,
- duplicate-heading / conflicting-alias ambiguity detection (promised at `CONTEXT.md:309-311`,
  `:1047-1048`).

And critically (see `03`): **surface analysis discards Markdown link targets**, but the glossary's
relationship model is *entirely link-driven* (`- Kind of [Base Component](../core/base-component.md)`).
So even the raw material for the glossary graph is being thrown away at the surface stage. The
"glossary-first" premise — stated as the foundation of the whole system (`CONTEXT.md:138-196`) — has
no executable substance yet, and the current surface model can't support it without a link node.

---

## Architecture: what I'd want to see next (in priority order)

1. **Name the seam.** Create `normalize/` with a typed `GrammarArtifact (+glossary +advisory) →
   IntentArtifact` signature, even if the body throws. Make the gap a compiler-visible TODO, not an
   absence.
2. **Give grammar the glossary, or take terms out of grammar.** Resolve A3 deliberately. Delete
   `DPS|ASA|DF` from core as the forcing function.
3. **Add a link node to the surface model** so the glossary graph is even buildable later.
4. **Make discovery distinguish spec / context / glossary / notes** before anything consumes a folder.
5. **Stop building the visitor API.** Freeze the spec; keep the loader; build hooks from the first
   real normalizer need.
