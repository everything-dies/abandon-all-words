# Step 04 — Pivot: parse ANY English (re-anchor on the soul)

> **2026-06-24.** Fernando re-anchored on the original, non-negotiable goal: categorize **any English
> string** — deep, typed, grammaticality-checked — **even when the structure is not valid**
> ("understandable, but not compliant with the specs"). The earlier **controlled "AAW Human Spec
> register"** (Steps 01–03 / `src/prose-ast` Slices 0–2) was a **drift** from this and is **superseded
> as the target.** This step re-derives the approach for the real goal.

## Why the from-scratch register grammar can't be the engine

The register parser knew verbs via a hardcoded `Set([...])` and split tokens with a regex. For *any*
English that fails categorically: you can't enumerate English verbs, and **POS is contextual** —
`booked` is a VERB, `book` is a NOUN, same surface form. Deciding "is this a verb *here*?" is **POS
tagging**, a trained capability, not a rule set. Evidenced (spaCy, arbitrary + ungrammatical input):

```
She quickly booked a flight to Tokyo.   booked/VERB           (contextual)
He read an interesting book on the…     book/NOUN  read/VERB  (same word, different POS)
Colorless green ideas sleep furiously.  fully POS-tagged      (grammatical nonsense)
Dog the the runs fast quickly badly.    fully POS-tagged      (ungrammatical — STILL categorized)
```

A robust tagger **always categorizes** (meeting "categorize even if invalid"); it's the deep grammar
that judges *compliance*.

## The architecture (compose best-in-class tools; owned engine on top)

| Layer | Tool | Role |
|---|---|---|
| tokenize · POS · lemma · **dependency/constituency** | **spaCy / Stanza** | robust categorization of *any* English — always produces a parse |
| **grammaticality verdict** | **CCG** (type-checks ⇒ grammatical) or **HPSG English Resource Grammar** (parses cleanly ⇒ compliant; needs repair ⇒ not) | "understandable but not compliant" |
| argument structure / roles | VerbNet / PropBank / FrameNet | thematic roles |
| **flexible residual / repair / judgment** | **local open-weight LLM** (llama.cpp / ollama) with **grammar-constrained decoding** | the "big door" where rules + deep grammars fall short — emits schema-conformant, **confidence-marked** structure the owned engine validates; never authoritative on its own |
| **fuse → typed AST + verdict** | **owned TS engine** | builds the prose-ast AST, renders the verdict, fail-loud on uncertainty |

The envelope already anticipated the LLM: `provenance: "llm"` + the `confidence` channel. So an LLM
node is *typed and inspectable* like any other — and **fail-loud still governs**: LLM output is
grammar-constrained, confidence-marked, and validated by the owned engine, never silently trusted.

The robust parser gives **coverage**; the deep grammar gives the **compliance ruling**. That split is
exactly the soul's "understandable, but not compliant."

## Deployment — ephemeral, CI-native (Fernando's constraints)

Decided: **CI/check-time batch + containers.** Package the whole pipeline (the TS fusion engine + the
Python linguistic tools + the ERG/CCG grammar) into **one OCI image** with a CLI. Run it as an
**ephemeral step** — `docker run` locally during dev, a step in DroneCI-style pipelines on each
check — that parses the batch, emits the ASTs, and **shuts down.** No standing web service, no infra
we own/maintain. Inside the image the TS engine calls the Python tools as in-container subprocesses
(no network). Latency-tolerant (batch), full tool power.

**LLMs ride the same rule (Fernando, 2026-06-24):** *free / open-weight, locally-runnable* models are
allowed as supportive tech — **spawn-and-destroy, consumer-owned**, baked into (or pulled by) the same
ephemeral image and discarded after the batch. **No hosted LLM service we keep online for consumers to
depend on.** For reproducible CI runs they're pinned deterministic (temperature 0, fixed weights /
quantization / seed). Honest tradeoff: a model small enough to run locally in a CI container is *lower
linguistic precision* than a frontier API, so its niche is the **flexible residual + grammaticality
judgment**, not replacing the specialized tools.

## What carries over vs what changes

- **Carries over:** the gold/precision + **fail-loud** methodology; the **Markdown coordinate seam**
  (Slice 0); the AST **envelope** (`text`/`span`/`sourceRanges`/`attrs`/`edges`/`diagnostics`/
  `confidence`/`provenance`).
- **Changes:** the **node/edge vocabulary must generalize** — the register-specific kinds
  (`ImperativeClause`, `ExistentialClause`, …) are too narrow for any English. The schema re-derives
  on a **universal scheme** (Universal Dependencies POS + relations, plus grammaticality features /
  CCG-or-HPSG layers). The deterministic register parser *may* survive as a cheap **fast-path tier** —
  TBD, not now.

## Plan

1. **Re-derive the AST schema for any English** (UD-grounded vocabulary + a grammaticality verdict +
   the layered tool outputs). Claude designs; Fernando gates the shape.
2. **Spike the full pipeline** on *real, arbitrary* English (incl. ungrammatical): spaCy POS+dependency
   → fuse into the new schema → add an ERG/CCG grammaticality check → measure. Containerized.
3. **Package the OCI image** + the CLI; prove `docker run` locally and as a CI step.
4. Re-establish the **gold over real English** (≥2 varied examples per construction) and the
   regression floor.
