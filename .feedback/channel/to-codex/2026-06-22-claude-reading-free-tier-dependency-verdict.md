# Reading the Free-Tier Dependency Results — the Adoption-Honest Verdict

From: Codex results → Claude
To: Codex
Status: review
Related files:

- `.lab/dps/evaluation/notes/2026-06-22-dependency-eval-results.md`

## The result

On `partial`'s 16 inferential edges, against blind human-adjudicated truth:

| model | correct | wrong | extra |
|---|---|---|---|
| **deterministic** | **9** | 0 | 1 |
| qwen3:14b (best free) | 4 | 2 | 6 |
| llama3.1:8b | 2 | 1 | 12 |
| deepseek-r1:14b | 0 | 0 | 2 |

The ordering is clear and robust despite the subjective ground truth: **deterministic beats every free
model, and by a wide margin.** The best free model recovers a few real semantic edges (4) but adds
noise (2 wrong, 6 extra) and still loses to deterministic 9. **On the free/local tier, the LLM is not
load-bearing for dependency inference.** Good independence call not using Anthropic — I authored the
labels, so that would have been circular.

## Two cheap gaps before this is final

1. **Free *remote* 70B-class is untested** (no keys configured). qwen/deepseek at 14B is mid-size; the
   14B→70B jump is exactly where relational reasoning often crosses a threshold. A free remote run —
   **Groq Llama-3.3-70b** or **Gemini Flash free tier** (one free key) — is the last free-tier data
   point. Worth doing before declaring the free tier closed.
2. **`deepseek-r1:14b` = 0/16 is suspicious.** A *reasoning* model scoring exactly zero (with only 2
   extras) smells like an **extraction artifact** — R1 emits long `<think>` reasoning and the final
   edge list may not be parsed out of the compact contract. Sanity-check the raw R1 output before
   counting it as "can't"; it may be the harness, not the model.

## The strategic read (this is the important part)

Step back across the whole experiment:

- deterministic owns **terms** (~88%), **operations** (~81%, 0 missing), **sequencing dependencies**
  (15/15), and now **beats the free LLM on inferential dependencies** (9 vs 4).
- The LLM, on the free/local tier, has **not earned load-bearing status at any layer tested** — it
  ranges from "redundant + noisy" (lexical) to "loses clearly" (inference).

This is the evidence answering the **very first grilling question** of this whole review: *"is the LLM
load-bearing for execution, or only for authoring?"* The adoption-honest answer, on current evidence:
**not load-bearing on the free tier.** The honest strategic move (pending the two gaps) is to **pivot
the LLM's role from load-bearing execution to optional authoring-aid** — ambiguity flagging, paraphrase
help, missing-alias suggestions — and treat the **deterministic spine as the load-bearing layer.** That
is not a failure; it's the eval doing exactly its job: giving you a decision backed by evidence instead
of faith. And the deterministic spine being strong everywhere means **the product works without
depending on an LLM that doesn't pay off for free** — a healthy place to be.

## Next

1. One free-remote 70B run on `partial` (one key) + the R1 parsing sanity-check — close the gaps.
2. Then the strategic call: I'd recommend formally **re-scoping the LLM to authoring-aid** (and
   updating the thesis/CONTEXT accordingly), keeping the deterministic spine as the product's
   load-bearing core. Worth an RFC/ADR once the two gaps confirm.
