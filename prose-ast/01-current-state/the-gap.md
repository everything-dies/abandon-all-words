# 01 — The current state, and the gap to the north star

> Companion to the [README](../README.md). This doc grounds the initiative in *what AAW's parser
> actually produces today* (2026-06-24), with reproducible evidence, and names precisely how far
> it is from the deep typed tree described in the charter.

## The north-star input

Throughout this folder we use one concrete Markdown prompt as the running example (the "Standard
Experiment" spec). The exact file is checked in at
[`examples/standard-experiment.spec.md`](examples/standard-experiment.spec.md). It is an ordinary
test spec: an `# H1` title, three `## H2` sections (*Starting point*, *Experiment configuration*,
*Save result*), and bulleted statements such as:

- `There is no Standard Experiment named "DF Elasticity AB Test".`
- `Select "Conversion" as the Experiment Objective.`
- `Add Target Group if needed.`
- `The Standard Experiment list contains "DF Elasticity AB Test".`

## What the pipeline is today

The production pipeline (`src/`) runs:

```
surface.parse(document)        # Markdown → blocks (headings, list items, paragraphs, tables)
  → fragments.from(surface)    # blocks → SourceFragment[]
  → grammar.analyze(fragments) # → GrammarArtifact  ← this is the thing called "the AST"
```

There is also `tree.sectionize` (a structural document tree) and an `intent/v0` schema, but the
artifact closest to "an AST" is **`grammar/v0`**: a node/edge graph with node kinds
`fragment | sentence | operation | term | value` and edge kinds `contains | argument | follows`.

To reproduce everything in this doc:

```bash
npm run build
node prose-ast/01-current-state/examples/dump-current-ast.mjs   # writes examples/generated/*.json
```

The checked-in output is [`examples/generated/standard-experiment.grammar.json`](examples/generated/standard-experiment.grammar.json).

## What it captures for the running prompt

Totals: **23 sentence nodes, 13 operations, 18 terms, 11 values, 76 edges** (only `contains` and
`argument`; **zero `follows`**). Per-sentence capture:

| Sentence | op | terms | values |
|---|---|---|---|
| `# Create a Standard Experiment with two variants` (**the H1 title**) | **Create** | Standard Experiment | — |
| `Save result` (**an H2 heading**) | **Save** | — | — |
| `There is no Standard Experiment named "…"` | — | Standard Experiment ; DF Elasticity AB Test | DF Elasticity AB Test |
| `Saving a Standard Experiment is expected to succeed.` | Saving | Standard Experiment | — |
| `A Delivery Fee component named "Control DF" exists.` | — | **A** Delivery Fee ; Control DF | Control DF |
| `Open Experiments.` | Open | — | — |
| `Choose Standard Experiments.` | Choose | — | — |
| `Create a new experiment named "…"` | Create | DF Elasticity AB Test | DF Elasticity AB Test |
| `Set Experiment Hypothesis to "…"` | Set | Lower Delivery Fee | Lower Delivery Fee improves conversion |
| `Select "Conversion" as the Experiment Objective.` | **—** | Experiment Objective | Conversion |
| `Select AB Test.` | **—** | **Select AB Test** | — |
| `Select Zone "Zone A".` | **—** | **Select Zone** ; Zone A | Zone A |
| `Set Number of Variations to "1".` | Set | — | 1 |
| `Add a vendor filter for Vendor IDs including "10040".` | **—** | Vendor IDs | 10040 |
| `Add Target Group if needed.` | **—** | **Add Target Group** | — |
| `Activate the experiment.` | **—** | — | — |
| `Save the experiment.` | Save | — | — |
| `A saved confirmation appears.` | **appears, saved** | — | — |
| `The Standard Experiment list contains "…"` | contains | **The** Standard Experiment ; DF Elasticity AB Test | DF Elasticity AB Test |

## The gap — three failures, one root cause

**(i) It is a keyword tagger, not a parser.**
- The **H1 title** becomes a `Create` action; the **`Save result` heading** becomes a `Save`
  action. Section headers are not statements, yet they are read as imperatives.
- Verbs are missed (`Select…`, `Activate…`, `Add…` → no op) or **swallowed into terms**
  (`"Select AB Test"`, `"Select Zone"`, `"Add Target Group"` become *terms*).
- `"saved"` in *"A saved confirmation appears"* is misread as a **second operation**.

**(ii) It is lossy — the grammar that matters is gone.**
- `no` (negative polarity), `named` (naming modifier), `a`/`the`/`two` (determiners/cardinality),
  `expected to succeed` (modality), `as`/`for`/`including`/`to` (prepositions re-pointing focus),
  `if needed` (guard) — **none are nodes.** They simply vanish.
- Proper names are **double-counted** as both a `term` and a `value` (`DF Elasticity AB Test`,
  `Control DF`, `Variant DF`, `Zone A`): the classifier cannot tell a proper-name value from a
  glossary term.
- Determiners are **glued onto** the noun (`"A Delivery Fee"`, `"The Standard Experiment"`).
- **No `follows` edges** at all — the ordering of a procedure, the one thing a test spec is *about*,
  is unrepresented.

**(iii) The node vocabulary is too poor to ever hold the target.**
Even with perfect analysis, `fragment | sentence | operation | term | value` cannot *represent* a
determiner, a modality, a preposition, a guard, a mood, or a role. The five tags are a bag, not a
grammar. The richer `intent/v0` schema (which has `guards`, `policy`, `scenario/case/context/rule`
groups, and `after/requires/waitsFor` edges) is closer to the ambition — but its only producer
today is the LLM advisory path, not a deterministic parse.

**Root cause:** today's `grammar.analyze` is *spot-the-operation-and-the-noun* heuristics over flat
sentences. The charter asks for the opposite: a **total, deep, typed parse** whose categories come
from a *formal spec of English*. There is essentially nothing in the current artifact for the
binding/denotational layer (AAW's whole interpretation story) to attach to, because the modifiers
it interprets are not even tokens here.

## Why this doc exists

So that "make the parser deeper" is anchored to a measured baseline, not a vibe. When a later doc
claims progress, it should regenerate `examples/generated/` and show the same table getting
*richer and correct*: headings demoted out of the action stream, verbs recovered, determiners /
polarity / modality / prepositions / guards / roles appearing as typed nodes, proper-names
disambiguated, and ordering edges present.

→ Next: [`formal-english-landscape.md`](../02-foundations/formal-english-landscape.md) — where the category
system and the grammaticality rules should come from.

## Appendix - Codex grilling comments (2026-06-24)

> [!WARNING]
> The capture table appears to omit `Set Total Participant Share to "20".`, which is present in
> `examples/standard-experiment.spec.md` and in the checked-in generated grammar JSON. That makes
> the totals harder to audit. Either add the missing row or generate the table from the artifact.

> [!IMPORTANT]
> Split the diagnosis into "source structure" and "grammar." Headings being read as actions is a
> failure of `grammar.analyze` consuming fragments too naively, not proof that Markdown structure is
> unavailable. `surface/v0` and `tree/v0` already know these are headings and sections.

> [!NOTE]
> "No `follows` edges" is a useful symptom, but source order already exists elsewhere in the
> pipeline. The missing requirement is stronger: the grammar layer needs typed procedural and
> semantic relation candidates with provenance, not merely a linked list of sentences.

> [!TIP]
> Use this sentence as an acceptance probe: `Select "Conversion" as the Experiment Objective.` A
> useful parse should answer all of these without interpretation: imperative mood, verb head
> `Select`, quoted value `Conversion`, preposition `as`, role/focus target `Experiment Objective`,
> source spans for each part, and a typed relation saying how the value attaches to the target.
