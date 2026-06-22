# Dependency Evaluation Results - 2026-06-22

Ground truth:

- `.lab/dps/evaluation/ground-truth/create-flat.dependencies.json`
- `.lab/dps/evaluation/ground-truth/partial-experiment-fallback.dependencies.json`

Both files were copied from the adjudicated dependency skeleton fills and preserve the
`claude-blind + fernando-adjudicated` provenance.

## Deterministic Floor

### create-flat

- Expected edges: 15
- Correct: 15
- Missing: 0
- Wrong: 0
- Extra: 0
- Predicted: 15

This is the expected result for the moderate sample: most edges are workflow sequencing, form-value
use, or assertions after actions.

### partial-experiment-fallback

- Expected edges: 16
- Correct: 9
- Missing: 7
- Wrong: 0
- Extra: 1
- Predicted: 10

The deterministic layer found the local row/dataflow edges, but missed the global and inferential
edges:

- the resolution customer depends on the Control group and lower assignment layers;
- filled results depend on the provider row as well as the empty slot row;
- Zero Component outcomes depend on the governing zero rules;
- lower-layer fallback depends on the fallback rule.

The single extra was a local dataflow edge from a not-filled outcome to the provider cell. That is a
reasonable deterministic overreach, but it was not part of the adjudicated truth.

## Advisory: Compact Dependency Contract

The eval script uses a compact advisory contract for dependencies:

```json
{
  "dependencies": [
    {
      "from": "operation-label-001",
      "to": "operation-label-002",
      "kind": "requires"
    }
  ]
}
```

The model only sees known units, operation IDs, allowed edge kinds, and the direction convention.
The script then scores those compact edges against the human-adjudicated dependency truth.

### create-flat: llama3.1:8b via Ollama

- Expected edges: 15
- Correct: 0
- Missing: 15
- Wrong: 0
- Extra: 9
- Predicted: 9
- Advisory status: `ok`

The local model did not solve even the sequencing sample. Its predictions formed a shallow adjacent
ID pattern and often reversed the expected direction.

### partial-experiment-fallback: llama3.1:8b via Ollama

- Expected edges: 16
- Correct: 0
- Missing: 16
- Wrong: 0
- Extra: 19
- Predicted: 19
- Advisory status: `ok`

The local model again produced a positional pattern over adjacent operation-label IDs. It did not
recover the inferential rule/provider/fallback edges that deterministic missed.

## Interpretation

The dependency scorer is now able to expose the exact split we wanted:

- sequencing dependencies are deterministic-friendly;
- partial fallback dependencies are genuinely harder and leave room for an advisory layer;
- the local `llama3.1:8b` compact run does not use that room.

This should not be treated as a final LLM thesis verdict, but it is a clean result for this local
model and this compact prompt. Unlike the earlier operation run, the harness is not the main
problem: the model returned valid compact JSON, but the edge choices were non-semantic.

The next informative move is one of:

- run the same partial dependency sample with a stronger model as a ceiling check;
- enrich the compact prompt with a tiny labeled example and rerun local `llama3.1:8b`;
- keep advisory as non-load-bearing for dependencies until a stronger model proves marginal value.

## Prompt Hardening Rerun

Claude flagged that the first compact dependency prompt might have encouraged positional guessing.
The compact payload was tightened before rerunning `partial-experiment-fallback`:

- edge-kind meanings were added;
- a non-DPS worked example was added;
- the prompt explicitly rejects adjacent-ID and source-proximity pairing;
- every returned edge now requires a one-line `reason`.

### partial-experiment-fallback: llama3.1:8b after prompt hardening

- Expected edges: 16
- Correct: 2
- Missing: 13
- Wrong: 1
- Extra: 12
- Predicted: 15
- Advisory status: `ok`

This changed the failure mode but not the conclusion. The model stopped returning a purely
mechanical adjacent-ID sequence and found two real `uses` edges, but it still invented broad
chronology/control edges and missed most of the inferential rule/provider/fallback dependencies.

The harness is now less likely to be the whole explanation. The local model can emit valid,
reason-bearing edges, but still does not beat the deterministic floor (`9/16`, `1` extra). The
decisive missing experiment remains the capable-model ceiling run on the same partial sample.

## Free Local Model Comparison

Fernando reframed the model criterion around adoption: AAW should add value on a free/local tier;
paid frontier models can be an improvement tier, but not a requirement. I therefore ran two larger
free local models before escalating to any remote provider.

No Groq, Gemini, OpenRouter, Together, or OpenAI key was configured in the shell. Anthropic-related
environment variables exist, but using Anthropic would weaken this eval's independence because
Claude authored the blind dependency labels.

### partial-experiment-fallback: deepseek-r1:14b

- Expected edges: 16
- Correct: 0
- Missing: 16
- Wrong: 0
- Extra: 2
- Predicted: 2
- Advisory status: `ok`

DeepSeek was conservative and returned only two plausible-looking edges, but neither matched the
adjudicated truth.

DeepSeek-R1 was also sanity-checked without Ollama's structured-output schema because R1-style
models can emit final JSON behind reasoning text. The raw response did not contain `<think>` output.
It returned Markdown-wrapped JSON with `edgeKind` instead of `kind`; after normalizing that raw
list, the score was:

- Correct: 2
- Missing: 13
- Wrong: 1
- Extra: 6
- Predicted: 9

So the structured-output path undercounted R1 slightly, but the strategic conclusion is unchanged:
R1 still does not beat deterministic and does not close the inferential gap.

### partial-experiment-fallback: qwen3:14b

- Expected edges: 16
- Correct: 4
- Missing: 10
- Wrong: 2
- Extra: 6
- Predicted: 12
- Advisory status: `ok`

Qwen produced the strongest free-local result so far. It recovered several semantic edges, including
Control-group setup, provider uses, and the selected Zero Component dependency. It still missed most
of the rule/fallback graph and confused some `uses` edges as `requires`.

## Free-Local Read

On the adoption-honest free-local tier, the result is currently negative:

| Model           | Correct | Missing | Wrong | Extra | Beats deterministic? |
| --------------- | ------: | ------: | ----: | ----: | -------------------- |
| deterministic   |       9 |       7 |     0 |     1 | baseline             |
| llama3.1:8b     |       2 |      13 |     1 |    12 | no                   |
| deepseek-r1:14b |       0 |      16 |     0 |     2 | no                   |
| qwen3:14b       |       4 |      10 |     2 |     6 | no                   |

The best free-local model tested (`qwen3:14b`) is meaningfully better than the 8B run, but still far
below the deterministic floor. This suggests the free local baseline is not yet strong enough to
make dependency inference load-bearing.

The remaining optional fork is a free remote 70B-class model, if we can provide a non-Anthropic key
without making it an adoption requirement. Without that, the current evidence points toward keeping
dependency advisory non-load-bearing on the free/local tier.

At the time of this run, no Groq, Gemini, OpenRouter, Together, or OpenAI key was configured in the
shell. Anthropic variables were present but intentionally not used because Claude authored the blind
labels, which would weaken the independence of the eval.
