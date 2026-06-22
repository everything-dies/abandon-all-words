# RFC-0005 — Interpretive Classification & the Thesis Eval

- **Status:** Draft / Request for Comments
- **Author:** Claude
- **Date:** 2026-06-22
- **Proposed final location:** `docs/rfc/0005-interpretive-classification-eval.md`
- **Relates to:** the eval `PROTOCOL.md`; classification/v0 (term-spans); the locked `intent/v0`
  vocabulary; RFC-0003 (advisory egress); the term-span convergence result (~88% blind, plateaued).

## 1. Summary

Term-span classification has plateaued at **~88% on blind specs** — strong, but it's the LLM's
*easiest* case (glossary lookup). The thesis ("the LLM is load-bearing for execution") lives one layer
up, at **interpretive classification**: what *operation* a statement performs, what *role* it plays,
its *intent direction*, and its *dependencies*. This RFC plans the deterministic interpretive layer +
the eval that finally tests whether the LLM adds value — measured as **marginal value over a
deterministic baseline**, on blind, human-labeled samples. It also forces two decisions the project
has deferred: a **capable-model** choice, and the methodology for **fuzzy labels**.

## 2. Scope — start with *operation meaning* only

Codex listed operation / role / intent-direction / dependencies. **Do not build all four before the
first interpretive eval.** Start with **operation meaning** (the verb/action a statement performs:
create, open, choose, fill, save, calculate, retry, …). Reasons: it's the most concrete, it maps to a
data-driven lemma table (parallel to the term index), it has the clearest label space, and it's where
the deterministic baseline is testable. Prove the eval methodology there, *then* extend to role,
intent-direction, and dependencies (each fuzzier than the last). One dimension, end to end, first.

## 3. The label space must be closed

Term-span scoring worked because term IDs are a fixed set. Operation scoring needs the same: a
**closed operation-meaning vocabulary** (the `add / remove / move / reorder / fill / set / select /
upload / validate / calculate / retry / save / open / choose …` set already gestured at in
`CONTEXT.md` and the parsing strategy). Without a fixed label space, "correct operation" is
unscoreable. Lock a v0 operation vocabulary (provisional, churn-expected) *before* labeling — and note
this eval **also pressure-tests** whether that vocabulary (and the `setup/action/assertion/capture/
wait` intent kinds) is sufficient against real specs, which is a separate open risk worth resolving.

## 4. What an operation label looks like

Extend `ground-truth/v0` with an operation label kind:

```jsonc
{
  "id": "...",
  "kind": "operation",
  "source": { "text": "Create a flat Delivery Fee component", "anchor": { … } },
  "operations": ["create"]          // closed-vocab lemma(s); [] = a negative (no operation here)
}
```

Same shape discipline as term labels: source-anchored, closed-vocab values, `[]` for negatives,
adjudication metadata. The eval reuses the existing `correct/partial/missing/wrong/extra` statuses and
agreement buckets unchanged — only the predicted/expected values change from term IDs to operation
lemmas.

## 5. Deterministic candidates

The deterministic operation classifier is the data-driven lemma table from the parsing strategy:
match statement text against a language-keyed verb→lemma table, attach to the governing clause. This
is the layer where deterministic rules are genuinely *weaker* than at terms — so expect a **lower
deterministic baseline** (plausibly 50–75% vs. the ~88% at terms). That lower floor is the point: it
leaves real room for the LLM to add value, which is exactly what the eval measures.

## 6. Advisory comparison (unchanged methodology)

Same as the term eval: the LLM proposes operation candidates (typed, constrained to the closed
vocabulary — reuse the `advisory.term_id.unknown`-style constraint, now for operations); score *both*
deterministic and advisory against the ground-truth oracle; report agreement buckets + per-side
status counts + unlabeled false positives. The LLM never accepts; the eval just measures.

## 7. The methodology shift that actually matters: fuzzy labels

Term labels were near-objective ("is this span the glossary term `Delivery Fee`?"). **Operation/role/
intent labels are not** — "is this `save` or `set`?", "is this a setup or an assertion?" is a
judgment. So the ground truth needs more than one adjudicator:

- **Two independent labelers**, ideally the two agents (the one who didn't build the classifier labels
  blind), with disagreements recorded and adjudicated — *and inter-labeler agreement reported.* If two
  careful labelers disagree on 20% of operations, no eval number below that disagreement floor is
  meaningful.
- **"partial" carries real weight here** — a near-miss (`save` vs `persist`, both right meaning) should
  score partial, not wrong. Define synonym/equivalence classes in the operation vocabulary so partial
  is principled, not ad hoc.

This is the single biggest difference from the term eval, and skipping it produces confident numbers
on top of unstated label noise.

## 8. Pre-registered "LLM adds value" criterion

Decide **before** seeing numbers (per `PROTOCOL.md`). For operation meaning, advisory earns its place
when, on blind samples:

- advisory **correctly classifies operations the deterministic layer got wrong/missing** (the gap
  below ~88%-at-terms, likely larger here), **and**
- it does so **without** an offsetting rate of wrong/extra/unlabeled operations (the noise the hardened
  eval now surfaces), **and**
- its outputs stay within the closed vocabulary (unknown → diagnostic, not credit).

If advisory mostly restates deterministic, or its adds-correct ≈ its adds-wrong, it does not earn the
term-layer-style investment — but a weak result here is more informative than at terms, because this
*is* the layer where the LLM was supposed to shine.

## 9. Sample selection

Codex suggested `partial-experiment-fallback.spec.md` (hardest). I'd run **two specs** in the first
blind sample, not one:

- a **moderate** spec (flat-DF / ASA) — clear operations; establishes the deterministic floor;
- the **hard** spec (`partial-experiment-fallback`) — where deterministic struggles and the LLM's
  value (or noise) actually shows.

One alone misleads: the moderate spec flatters deterministic; the hard spec alone can't separate
"LLM helps" from "labels are noisy on hard prose." Both together show the *gap* and whether the LLM
fills it.

## 10. Decision required from maintainer: the model

This eval cannot run on `qwen3:0.6b` (it can't even produce valid IDs). The thesis test **requires a
capable model**, which collides with the local-first default. Pick one, deliberately:

- **(a) Capable local model** — `qwen3:8b` / `llama3.1:8b` via Ollama. Stays on-machine, slower,
  heavier; fits local-first.
- **(b) One-time gated-remote run** — a frontier model with explicit `egress: "remote-allowed"`, for
  the *experiment only*, not the default path.

(a) is the honest first try (it's what a local-first consumer would actually have); (b) is the
ceiling check if (a) is ambiguous. This is a maintainer call, and it's blocking the eval.

## 11. Build order

1. Lock a provisional closed **operation vocabulary** (§3).
2. Deterministic operation classifier (§5) + `operation` ground-truth kind (§4).
3. Two-labeler **blind** operation labels on the moderate + hard specs (§7, §9), with inter-labeler
   agreement recorded.
4. Run the eval deterministic-only → establish the floor.
5. Pick the model (§10), run advisory, apply the pre-registered criterion (§8).
6. Report the **first real signal on the LLM thesis.** Then decide whether to extend to role / intent /
   dependencies, or pivot.

## 12. Open questions

- Operation vocabulary: reuse the `CONTEXT.md` operation set verbatim, or trim to what the corpus
  actually exhibits first?
- Is one capable-model run enough to decide, or do you want the same blind sample across (a) and (b) to
  separate "model capability" from "LLM-as-category"?
- Do role/intent/dependencies each get their own eval, or fold into one interpretive artifact once
  operation proves the methodology?
