# Operation Evaluation Results - 2026-06-22

Ground truth:

- `.lab/dps/evaluation/ground-truth/create-flat.operations.json`
- `.lab/dps/evaluation/ground-truth/partial-experiment-fallback.operations.json`

Both files were copied from the adjudicated skeleton fills and preserve the
`claude-blind + fernando-adjudicated` provenance.

## Deterministic Floor

### create-flat

- Labels: 23
- Classified nodes: 23
- Classified spans: 38
- Correct: 21
- Partial: 2
- Missing: 0
- Wrong: 0
- Extra: 0

Observed partials:

- `After the save-comment prompt appears...` expected `appear`, `write`; deterministic also emitted
  `save` from `save-comment`.
- `A saved confirmation appears.` expected `appear`; deterministic also emitted `save` from
  adjectival `saved`.

### partial-experiment-fallback

- Labels: 36
- Classified nodes: 36
- Classified spans: 96
- Correct: 27
- Partial: 7
- Missing: 0
- Wrong: 0
- Extra: 2

Observed failure classes:

- `be-empty` over-fires on adjectival/table-case labels such as `Empty Delivery Fee` and
  `Empty Fleet Delay`.
- `be-empty` over-fires where `empty` modifies a slot rather than carrying the labeled operation.
- `override` over-fires inside entity/value names such as `Override Fleet Delay` and
  `Component Override`.

Combined deterministic score:

- Labels: 59
- Correct: 48
- Partial: 9
- Missing: 0
- Wrong: 0
- Extra: 2

The containment/matching gate is healthy. The run did not show systematic all-missing or all-extra
behavior.

## Advisory: llama3.1:8b via Ollama

The model was installed locally with Ollama and run through the same eval script. Sandboxed HTTP
access to `127.0.0.1:11434` was blocked, so the model-backed runs were executed with the approved
unsandboxed `npm run eval:dps` prefix.

### create-flat

First run:

- Timeout: 180000ms
- Result: provider timeout diagnostic

Second run, after the model was loaded:

- Timeout: 600000ms
- Result: malformed advisory response
- Advisory scoring: 7 correct, 16 missing, 0 partial, 0 wrong, 0 extra
- The 7 correct labels are empty/negative labels; no positive operation suggestions were usable.

### partial-experiment-fallback

- Timeout: 600000ms
- Result: parsed advisory artifact, but with no positive operation suggestions
- Advisory scoring: 12 correct, 24 missing, 0 partial, 0 wrong, 0 extra
- One provider diagnostic was returned by the model: `evaluation.advisory.glossary/README.md:1:1`
- The correct labels are empty/negative labels; this should not be read as positive operation
  understanding.

Combined advisory score:

- Labels: 59
- Correct: 19
- Partial: 0
- Missing: 40
- Wrong: 0
- Extra: 0

## Interpretation

The deterministic operation layer is already useful but currently too eager on lexical matches
inside names, adjectives, and case labels. Those are concrete, generalizable deterministic fixes.

The local `llama3.1:8b` advisory run did not produce usable positive operation evidence under the
current advisory contract. This should be read primarily as a prompt/output-contract failure:

- asking the model to author a full `advisory/v0` artifact is too heavy;
- the output is brittle enough to become malformed even with Ollama structured output;
- the current local provider caps suggestions for a term-style advisory use case, not a full
  operation-eval pass;
- the model is not being asked to classify known statement/table-cell units in a compact label
  shape.

The next advisory experiment should likely ask the model for a compact per-unit response, for
example:

```json
[
  {
    "unitId": "operation-label-001",
    "operationIds": ["create"]
  }
]
```

Then deterministic code can transform that compact response into `advisory/v0` using the
already-known source anchors. That keeps the LLM in the role of classifier over known units, instead
of artifact author.

## Advisory: Compact Operation Contract

The eval script now supports an isolated `--advisory-mode compact-operations` path. This mode sends
the model known operation-label units and asks for a compact response:

```json
{
  "results": [
    {
      "unitId": "operation-label-001",
      "operationIds": ["create"]
    }
  ]
}
```

The script then deterministically transforms those compact results into normal `advisory/v0`
suggestions using the known source anchors from the ground-truth units.

### create-flat compact run

- Labels: 23
- Advisory correct: 13
- Advisory partial: 5
- Advisory missing: 0
- Advisory wrong: 2
- Advisory extra: 3

Compared with deterministic:

- Deterministic correct: 21
- Deterministic partial: 2
- Deterministic missing: 0
- Deterministic wrong: 0
- Deterministic extra: 0

The compact contract fixed the artifact-authoring failure. The model produced positive operation
IDs, but it still over-inferred operations in field/value cells and missed some multi-operation
statements.

### partial-experiment-fallback compact run

- Labels: 36
- Advisory correct: 13
- Advisory partial: 2
- Advisory missing: 8
- Advisory wrong: 7
- Advisory extra: 6

Compared with deterministic:

- Deterministic correct: 27
- Deterministic partial: 7
- Deterministic missing: 0
- Deterministic wrong: 0
- Deterministic extra: 2

The compact model did help in a few deterministic over-trigger cases:

- It left `Empty Delivery Fee` and `Empty Fleet Delay` empty, where deterministic emitted
  `be-empty`.
- It labeled `Component Override provides ...` as `provide` and `Fleet Delay Fee uses ...` as `use`,
  avoiding deterministic's extra `override`.

But it also introduced many new errors, especially operations on table headers, quoted names, and
relationship-like domain prose.

Combined compact advisory score:

- Labels: 59
- Correct: 26
- Partial: 7
- Missing: 8
- Wrong: 9
- Extra: 9

## Updated Read

The compact contract successfully closes the harness problem: the local model can now return
parseable positive operation labels. On this sample, however, `llama3.1:8b` does not beat the
deterministic operation layer.

This reinforces the strategic point: operation labels are still mostly lexical. The model has room
to help in some over-trigger cases, but it also invents operations where deterministic stays quiet.
The more thesis-relevant next layer is role or intent direction, where the correct answer is less
often a visible surface verb.
