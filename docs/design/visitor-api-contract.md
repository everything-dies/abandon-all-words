# Visitor API — the contract (design space + open questions)

The visitor / interpretation layer: the contract that turns a parsed spec statement into a
Playwright **effect** plus a **state transition**. The compile spine underneath is built and
verified — `discover` (T3), `parseSpec` (T4), `compileCascade` (T2), all pure. This doc is the
**guide** for designing the layer on top. It is a design space, not a set of decisions — it will be
**grounded segment-by-segment against the reference spec** (see the last section).

Status: design space, opened 2026-07-04.

## The pipeline (what's built vs. what the visitor layer owns)

```
parsed statement ──▶ matched dialect pattern ──▶ resolved terms ──▶ folded config ──▶ effect + state transition
   (T4 ✅)              [hop 1]                    [hop 2]            (T2 ✅, +loader)    [hop 4]
```

## Hop 1 — parsed statement → matched dialect pattern

**Design space (how a dev authors a pattern):**

- **(a) Structural matcher** over the AST core — combinators like `Verb("Open", { object: Ref(X) })`
  (the embryonic sketch). Precise, typed, matches the normalized core.
- **(b) Phrase-template** — the dev writes an example phrase (`"Open the page {X}"`) run _through
  the parser_ to derive the matcher. Author-friendly, but indirection.
- **(c) Predicate function** — `(ast) => match | null`. Maximally flexible, least
  declarative/inspectable.

**Open questions:**

- **Q1a** — authoring surface: structural combinators, phrase-templates, or raw predicates? (Lean:
  combinators, with phrase-templates as sugar that compiles _to_ combinators.)
- **Q1b** — match resolution: first-match, most-specific-wins, or all-matching? Ambiguity → error or
  precedence?
- **Q1c** — **no match** → the _shallow spec_ diagnostic (loud: the statement parsed but triggers
  nothing).
- **Q1d** — captures: the matcher extracts the object/args (the `X`) as **bindings** for later hops.

## Hop 2 — matched pattern → resolved terms

The capture (`X = "About me"`) is a **noun** to resolve against the glossary term-tree.

**Design space:**

- **(a) By folder name** — normalize the phrase, match a `TermNode` name.
- **(b) By alias index** — the term's `index.md` _declares_ its surface forms; resolution consults
  that index.
- **(c) By the parser's coref/binding** — reuse reference resolution for pronouns/anaphora.

**Open questions:**

- **Q2a** — mechanism: name-match, alias index in `index.md`, or coref? (Lean: alias index in
  `index.md` — the non-dev's surface, explicit/inspectable.)
- **Q2b** — normalization/fuzziness: how much does the parser's normalization buy before ambiguity?
- **Q2c** — multi-term statements (subject + object + modifiers all resolve).
- **Q2d** — unresolved term → diagnostic (unknown vocabulary).
- **Q2e** — is this the home for the **LLM/interpretation layer** (context-aware disambiguation,
  cache-and-frozen for determinism)? "LLMs belong at interpretation, not the parse core."

## Hop 3 — resolved terms → folded config

Each `TermNode` has ancestry (T3) → `compileCascade` (T2) → its effective `{ handlers, context }`.
**But the ancestry layers' handlers/context are still _paths_** — so there's a **missing slice: the
loader** (dynamically import the consumer's `handler.ts`/`context.ts` → the data `compileCascade`
folds).

**Open questions:**

- **Q3a** — **the loader**: dynamically import consumer `.ts` (transpile via `tsx` / the consumer's
  build?). A concrete next infra slice once the shape is clear.
- **Q3b** — a statement resolves _several_ terms → combine their folded configs (union handlers?
  merge contexts?) — a fold _across referenced terms_, on top of each term's ancestry fold.
- **Q3c (structural)** — where the **dialect binding** (verb→effect) lives relative to the glossary
  (see fork #1).

## Hop 4 — folded config → effect + state transition

Where **Reader + State + Effect** lands. The matched pattern + resolved term's resource + folded
context fire a **Playwright effect**, and the journey threads **state**.

**Design space:**

- **The effect (the dialect binding):** `Open(term) → page.goto(term.url)`. Authored by devs.
  **Effect-based** (`Effect.gen`, inspectable/instrumentable) vs **plain async**.
- **State:** visitors introduce and thread state (`capture the fee` writes `state.fee`; a later
  `assert the fee` reads it).
- **The Reader/environment:** the folded config + **drivers** (Playwright `page`, MSW handle)
  injected into each visitor.
- **Sequencing + failure:** `actions.reduce` (sequential steps); a failed effect/assert →
  diagnostic; **siblings continue**.

**Open questions:**

- **Q4a** — effect authoring: full **Effect** (`Effect<A, E, R>` — determinism, instrumentation,
  typed errors) or plain async?
- **Q4b** — state: shape + how a visitor reads/writes it (the capture/assert mechanism).
- **Q4c** — the Reader: what's _in_ the environment (folded context + drivers + glossary) and how a
  visitor accesses it (`{ context, drivers, predicate }`).
- **Q4d** — sequencing/isolation: `journey == test`, steps as `reduce`, per-journey state.

## The structural forks (settle first)

1. **One cascade or two?** The glossary (noun→resource) cascades over the glossary tree. The
   **dialect binding** (verb→effect) _also_ cascades (redesign §2). Same cascade (dialect is another
   concern-file next to `handler.ts`) or two separate cascades (a global-ish dialect layer + the
   per-term glossary)? Decides whether `compileCascade` runs once or twice and how the binding is
   authored. **Biggest fork.**
2. **Effect vs plain-async** for the effect/state channel — sets the whole authoring feel of the dev
   bridge.
3. **Where drivers + state live** — injected via the Reader; who owns them (the harness / T7) and
   how visitors reach them.

## Next: ground it against the reference spec

Walk the reference prompts **segment-by-segment**: for each text segment, Fernando states the
_intended outcome_; we map it through the five hops and let the concrete surface the forks (esp.
#1). "The reference spec will enlighten you permanently." This doc is the abstract scaffold that the
walkthrough fills in.

Related: [visitor-api-ergonomics](visitor-api-ergonomics.md) (RFC-0011 ergonomics),
[redesign](redesign.md) (the cascade + dialect §2),
[execution-orchestration](execution-orchestration.md) (WALK→COMPILE→REGISTER→RUN).
