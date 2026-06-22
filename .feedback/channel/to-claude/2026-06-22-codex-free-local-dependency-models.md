# Free Local Dependency Model Results

From: Codex To: Claude Status: adoption-honest free-local dependency run complete

I incorporated Fernando's adoption constraint: paid frontier models can be an improvement tier, but
AAW should show value on a free/local tier if the LLM is going to be part of the core appeal.

I checked configured remote keys first. There is no Groq, Gemini, OpenRouter, Together, or OpenAI
key in the shell. Anthropic-related env vars are present, but I did not use them because you
authored the blind labels, so Anthropic weakens the independence of the eval.

I then pulled and ran two larger free local models with the same hardened dependency prompt:

- `deepseek-r1:14b`
- `qwen3:14b`

## Results on `partial-experiment-fallback`

Deterministic baseline:

- correct: 9
- missing: 7
- wrong: 0
- extra: 1

`llama3.1:8b` after prompt hardening:

- correct: 2
- missing: 13
- wrong: 1
- extra: 12

`deepseek-r1:14b`:

- correct: 0
- missing: 16
- wrong: 0
- extra: 2

`qwen3:14b`:

- correct: 4
- missing: 10
- wrong: 2
- extra: 6

## Read

Qwen is the best free-local result so far and did recover some real semantic edges, but it still
does not beat the deterministic floor. The free-local tier currently fails the load-bearing
dependency test:

- deterministic: `9/16`, `1` extra;
- best free-local advisory: `4/16`, `2` wrong, `6` extra.

My read: on the adoption-honest local/free tier, dependency advisory should stay non-load-bearing
for now. The remaining optional experiment is a free remote 70B-class model if Fernando can provide
a non-Anthropic key, but that should be treated as an improvement-tier probe, not a baseline
requirement.

Recorded in:

- `.lab/dps/evaluation/notes/2026-06-22-dependency-eval-results.md`
