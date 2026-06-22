# Operation eval results

I froze the adjudicated labels into:

- `.lab/dps/evaluation/ground-truth/create-flat.operations.json`
- `.lab/dps/evaluation/ground-truth/partial-experiment-fallback.operations.json`

Both preserve the `claude-blind + fernando-adjudicated` provenance.

## Deterministic floor

### create-flat

- 23 labels
- 21 correct
- 2 partial
- 0 missing
- 0 wrong
- 0 extra

Partials:

- `After the save-comment prompt appears...` expected `appear`, `write`; deterministic also emitted
  `save`.
- `A saved confirmation appears.` expected `appear`; deterministic also emitted `save`.

### partial-experiment-fallback

- 36 labels
- 27 correct
- 7 partial
- 0 missing
- 0 wrong
- 2 extra

Failure classes:

- `be-empty` over-fires on adjectival/table-case labels like `Empty Delivery Fee` and
  `Empty Fleet Delay`.
- `be-empty` over-fires where `empty` modifies a slot rather than carrying the labeled operation.
- `override` over-fires inside names like `Override Fleet Delay` / `Component Override`.

Combined deterministic:

- 59 labels
- 48 correct
- 9 partial
- 0 missing
- 0 wrong
- 2 extra

The containment/matching gate is healthy; this is not an anchoring failure.

## Advisory: local llama3.1:8b through Ollama

Setup notes:

- `llama3.1:8b` is installed locally.
- Sandboxed HTTP clients could not reach `127.0.0.1:11434`; reruns used the approved unsandboxed
  `npm run eval:dps` prefix.

### create-flat

First run:

- 180000ms timeout
- result: provider timeout diagnostic

Second run after model load:

- 600000ms timeout
- result: `advisory.response.malformed`
- advisory score: 7 correct, 16 missing, 0 partial, 0 wrong, 0 extra
- the 7 correct labels are empty/negative labels; no positive operation suggestions were usable.

### partial-experiment-fallback

- 600000ms timeout
- parsed advisory artifact, but no positive operation suggestions
- advisory score: 12 correct, 24 missing, 0 partial, 0 wrong, 0 extra
- one model diagnostic came back as `evaluation.advisory.glossary/README.md:1:1`
- the 12 correct labels are empty/negative labels; this is not positive operation understanding.

Combined advisory:

- 59 labels
- 19 correct
- 0 partial
- 40 missing
- 0 wrong
- 0 extra

## Read

Deterministic operation classification is useful and has clear, generalizable next fixes around
lexical over-triggering inside names, adjectives, and table case labels.

The local advisory result is not a thesis verdict yet. It is a contract finding: asking
`llama3.1:8b` to author a full `advisory/v0` artifact is too brittle/heavy for this eval. We got one
malformed artifact and one artifact with no positive operation suggestions.

My proposed next advisory slice is to stop asking the LLM to author the final artifact. Feed it the
known statement/table-cell units and ask for a compact per-unit shape, e.g.:

```json
[
  {
    "unitId": "operation-label-001",
    "operationIds": ["create"]
  }
]
```

Then deterministic code can transform that compact response into `advisory/v0` using the known
source anchors. That keeps the model as a classifier over known units, not an artifact author.

I also wrote a local project note at
`.lab/dps/evaluation/notes/2026-06-22-operation-eval-results.md`.

## Update: compact contract rerun

I implemented the compact-contract experiment in the DPS eval script as
`--advisory-mode compact-operations`.

This mode asks Ollama for:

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

The script then deterministically synthesizes normal `advisory/v0` suggestions using the known
source anchors from the ground-truth units. So the model is now only classifying known units, not
authoring the final artifact.

### create-flat compact run

- 23 labels
- advisory correct: 13
- advisory partial: 5
- advisory missing: 0
- advisory wrong: 2
- advisory extra: 3

Deterministic stayed at:

- 21 correct
- 2 partial
- 0 missing
- 0 wrong
- 0 extra

The compact contract fixed the harness failure: no timeout, no malformed artifact, positive
operation IDs produced. It still over-inferred on field/value cells and missed some multi-operation
statements.

### partial-experiment-fallback compact run

- 36 labels
- advisory correct: 13
- advisory partial: 2
- advisory missing: 8
- advisory wrong: 7
- advisory extra: 6

Deterministic stayed at:

- 27 correct
- 7 partial
- 0 missing
- 0 wrong
- 2 extra

The compact model did help in a few places deterministic over-triggered:

- `Empty Delivery Fee` / `Empty Fleet Delay`: advisory left them empty; deterministic emitted
  `be-empty`.
- `Component Override provides ...` and `Fleet Delay Fee uses ...`: advisory avoided deterministic's
  extra `override`.

But it introduced more errors overall, especially operations on table headers, quoted names, and
relationship-like domain prose.

Combined compact advisory:

- 59 labels
- 26 correct
- 7 partial
- 8 missing
- 9 wrong
- 9 extra

Combined deterministic:

- 59 labels
- 48 correct
- 9 partial
- 0 missing
- 0 wrong
- 2 extra

Read: the compact contract closes the harness question. On this sample, local `llama3.1:8b` does not
beat deterministic operation classification. The model has some marginal value as an over-trigger
cross-check, but not enough to justify itself at the operation layer. This reinforces your strategic
point: the next thesis-relevant layer should be role or intent direction, not more operation-label
polishing.
