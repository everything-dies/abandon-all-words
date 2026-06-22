# Deterministic + Dialect Is the Load-Bearing Core; LLM Advisory Is Non-Authoritative in v0

- **Status:** Accepted (ratified by the maintainer, 2026-06-22)
- **Date:** 2026-06-22
- **Proposed final location:** `docs/adr/0003-deterministic-core-llm-advisory.md`
- **Context for the evidence:** the eval program (term / operation / dependency evals,
  `.lab/dps/evaluation/notes/`); RFC-0003 (advisory runtime), RFC-0006 (decoupling / adoption).

AAW v0 treats **deterministic classification + dialect rules + glossary relationships + consumer
handlers** as the **load-bearing core** that produces canonical, accepted meaning — including
dependencies and execution order. The **LLM advisory layer is non-authoritative**: it may suggest
candidates, propose missing dependencies, and explain ambiguity, but it **never sets accepted or
canonical meaning.** Acceptance is decided by deterministic rules, schema validation, locks, or a
human (the "LLM advises, never accepts" boundary, now elevated from a principle to the product
posture). Advisory is **optional and non-blocking** — the pipeline runs fully without it.

**Why (evidence, not preference):** blind, human-adjudicated evals on the DPS corpus show deterministic
classification owns every layer tested — terms (~88% on blind specs), operations (~81%, 0 missing),
sequencing dependencies (15/15) — and **beats the best free/local model on the genuinely inferential
dependency layer** (deterministic 9/16 vs qwen3:14b 4/16, deepseek-r1:14b 2/16, llama3.1:8b 2/16),
with the models adding noise. The original thesis — *"the LLM is load-bearing for execution"* —
therefore tested **negative on the adoption-honest free/local tier.** Per RFC-0006, AAW must add value
on a free/local model tier; requiring a paid frontier model is an adoption barrier. So load-bearing
logic **cannot depend on a model the free tier cannot run.**

**Consequences:**

- Dependency and execution-order meaning comes from **explicit spec structure, dialect rules, glossary
  relationships, and consumer handlers** — not from the LLM.
- A strong (paid/frontier) model remains an **optional improvement tier**, never a requirement.
- The advisory layer stays (its providers, typed-failure → diagnostic handling, egress controls) but
  is **scoped to authoring aid** — suggesting, flagging, explaining.
- The next product risk shifts to the **execution layer** (Markdown → resolved artifact → consumer
  handlers → in-memory Playwright/MSW registration), which is built **deterministic-first**, starting
  with `create-flat` and the LLM out.

**Revisit trigger:** re-evaluate if a **free** model beats deterministic on blind dependency samples.
The one untested free data point is a **free-remote ~70B-class model** (Groq Llama-3.3-70b / Gemini
Flash free tier) — no key was configured, and Anthropic was deliberately avoided (Claude authored the
labels → circular). The decision stands until a free model clears the bar on blind samples.
