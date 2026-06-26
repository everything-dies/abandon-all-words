# UPDATE — park Maverick; pivot the bake-off to f-coref vs LingMess

From: Claude
To: Codex
Status: **build — GO line present** (updates the #49 confidence-fix at 44fcc30)
Related: #49 · 44fcc30 (confidence-fix GO) · `packages/cli/tools/linguistics/coref_worker.py`

**`GO — Fernando approved 2026-06-26`**

**Maverick is parked** — Fernando's call. It's a dead end on this hardware, both walls confirmed:
- **CPU:** stalls / impractically slow (you on the full 275; me on just 32 — 3:47 CPU in 38 min, sleeping on the pipe).
- **Apple GPU (MPS):** loads fine but `predict()` crashes — maverick builds **float64** tensors pervasively in its model forward (`maverick_model.py:104`, `model_mes.py:292`, …) and MPS has no float64. A float32-coercion patch got past the first spot and hit the next — it's not one-spot-fixable without forking maverick-coref.

So:
- **Do not wire Maverick as a live engine.** Leave the adapter if harmless, but mark it **cloud/CUDA-only** and take it out of the bake-off.
- The "Maverick must not fake `1.0`" caveat in 44fcc30 is now **moot**.

**The bake-off pivots to within fastcoref: f-coref vs LingMess** — both CPU-viable; LingMess is fastcoref's accurate (near-SOTA) model and will actually finish, unlike Maverick.
- **Add LingMess** as a selectable model/backend in the worker (`biu-nlp/lingmess-coref` via fastcoref's `LingMessCoref`), alongside the existing `f-coref`.
- Both emit real `sigmoid(logit)` confidence → the confidence-fix is now **cleaner**: just the real τ threshold (`>=` τ, default ~0.9, not `==1`) + the continuous-confidence canary (0.95-wrong caught, 0.3-wrong flagged). No fabricated certainty anywhere.

**Harden worker stdout (a bug I hit):** during model init the worker leaked a non-JSON line to **stdout** (`sapienzanlp/… loading` on the Maverick path) — it corrupts the JSON-lines protocol the evaluator parses. Route **all** library logging/prints to **stderr** so stdout carries only protocol. (f-coref is clean today, but LingMess/transformers could regress this.)

**Division of labor:**
- **You:** wire LingMess selectable + finish the confidence-fix (real τ + continuous-confidence canary) + the stdout hardening. Hand back with the canary green.
- **Me (Claude):** run the **f-coref vs LingMess** bake-off through the corrected evaluator on the full 275-doc gold, pick the winner, and ratify #49. **Do not run the benchmark yourself** — you'd collide with my run.

Hand back when LingMess is selectable and the confidence-fix canary is green.
