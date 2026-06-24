# Query API Stress Map

Fernando proposed five deliberately hard DPS-flavored scenarios after the p206 subject-set spike.
This note maps them into an implementation sequence.

## What p206 Already Proved

`p206` forced the first jump:

- subject as traversal, not one denotation;
- set filters (`desired`, `empty`);
- cardinality boundary (`some` / `all`);
- fail-loud empty-set diagnostics;
- empty distinct from explicit zero.

The spike lives at `.lab/spikes/binding-subject-set-effect/`.

## The Five Hard Cases

### 1. Relational Variant Matrix

```md
| Variant | Delivery Fee | Participant Share | | Control | $2.50 | the remainder | | Variant A | 20%
below Control | 30% | | Variant B | the same as Variant A | 30% |

- The participant shares across all variants must sum to 100%.
- Every variant's Delivery Fee must stay above the Priority Fee floor.
```

Demands:

- table cells as addressable subjects;
- row/column/cell traversal;
- same-as and relative-value references;
- aggregate values over a set;
- comparatives against a floor.

This is the best next stress because it extends p206's set traversal into spatial/relational data.

### 2. Inheritance By Delta

```md
- Add a variant that is identical to Control except its Delivery Fee is doubled and it targets Zone
  B instead of Control's zone.
```

Demands:

- resolve another denotation as a template;
- clone/copy semantic state;
- patch specific facets;
- explain the diff.

This pairs naturally with #1: once a variant row is addressable, "copy Control except..." is the
write-side optic over the same structure.

### 3. Temporal / Conditional / Negative UI

```md
- If a draft named "Q3 Elasticity" already exists, open it; otherwise create it.
- While the editor is open, set the Hypothesis and pick a Zone.
- Before saving, every required field must be filled — until then the Save button stays disabled.
- After the saved confirmation appears, the experiment moves to "Pending Review", and it can no
  longer be edited.
```

Demands:

- if/else;
- while/before/after/until;
- negative UI state;
- state-machine transitions;
- universal preconditions over a required-field set.

This should come after #1/#2, because it reuses subject sets but adds time.

### 4. Property-Style Spec

```md
- No variant may use a zero Delivery Fee.
- Every variant has a distinct name.
- At most one variant is marked the winner.
- If two variants share a Zone, the system warns.
- The winning variant's share is never the smallest.
```

Demands:

- universal/existential/cardinality quantifiers;
- pairwise relations;
- distinctness;
- superlatives;
- property checks instead of step execution.

This is likely a separate "property program" mode over the same query algebra.

### 5. Fuzzy / Model-Escalated Resolution

```md
- Set a reasonable Hypothesis for testing delivery-fee elasticity.
- Pick a Zone appropriate for a high-density urban market.
- The resulting configuration should look plausible to a pricing analyst.
```

Demands:

- declared fuzzy terms;
- inspectable LLM handler as an effect node;
- model provenance in report;
- human/auditable rationale.

This is the big door, but should stay behind deterministic query semantics.

## Recommended Sequence

1. **Relational variant matrix + inheritance-by-delta spike** (#1 + #2).
   - Build a lab-only query algebra over a matrix: rows, columns, cells, references, aggregate.
   - Then add `copy(control).except(...)` as the write-side counterpart.
   - This tests whether subject traversal grows into relational/spatial addressing cleanly.
2. **Temporal state trajectory spike** (#3).
   - Reuse set queries for required fields.
   - Add time/modal operators only after the structural query layer is stable.
3. **Property program spike** (#4).
   - Treat a spec as invariants over a set, not a script.
   - Decide whether this is one report mode or a distinct program node kind.
4. **Fuzzy handler spike** (#5).
   - Add an inspectable model-backed handler only after deterministic gaps are clear.

## Why #1 + #2 Next

They force the next missing core without opening every frontier:

- address sets and cells, not just nodes;
- compute values from other values;
- apply semantic patches;
- explain all of it.

They are the smallest next step that can prove whether the query API is becoming a real relational
language rather than a tree walker with filters.
