# Deterministic + Dialect Is the Load-Bearing Core; LLM Advisory Is Non-Authoritative in v0

- **Status:** Accepted
- **Date:** 2026-06-22
- **Context for the evidence:** the archived eval program (term / operation / dependency evals,
  `archive/lab/dps/evaluation/notes/`); RFC-0003 (advisory runtime), RFC-0006 (decoupling /
  adoption).

AAW v0 treats deterministic classification, dialect rules, glossary relationships, and consumer
handlers as the load-bearing core that produces canonical, accepted meaning, including dependencies
and execution order. The LLM advisory layer is non-authoritative: it may suggest candidates, propose
missing dependencies, and explain ambiguity, but it never sets accepted or canonical meaning.
Acceptance is decided by deterministic rules, schema validation, locks, or a human. Advisory is
optional and non-blocking; the pipeline runs fully without it.

## Evidence

Blind, human-adjudicated evals on the DPS corpus show deterministic classification owns every layer
tested:

- terms: approximately 88% on blind specs;
- operations: approximately 81%, with 0 missing;
- sequencing dependencies: 15/15;
- inferential dependency sample: deterministic 9/16 versus qwen3:14b 4/16, deepseek-r1:14b 2/16, and
  llama3.1:8b 2/16.

The tested free/local models add noise and do not beat deterministic on the adoption-honest free
tier. Per RFC-0006, AAW must add value without requiring a paid frontier model. Load-bearing logic
cannot depend on a model the free tier cannot run reliably.

## Consequences

- Dependency and execution-order meaning comes from explicit spec structure, dialect rules, glossary
  relationships, and consumer handlers.
- A strong paid/frontier model can remain an optional improvement tier, never a requirement.
- Advisory providers, typed-failure diagnostics, and egress controls stay in the system, but
  advisory is scoped to authoring aid: suggesting, flagging, and explaining.
- The next product risk shifts to the execution layer: Markdown to resolved artifact to consumer
  handlers to in-memory Playwright/MSW registration.
- Execution work should proceed deterministic-first, starting with `create-flat` and the LLM out.

## Revisit Trigger

Re-evaluate this decision if a free model beats deterministic on blind dependency samples. The one
untested free data point is a free-remote 70B-class model such as Groq Llama-3.3-70b or Gemini Flash
free tier. No such key was configured during the eval, and Anthropic was deliberately avoided
because Claude authored the labels.
