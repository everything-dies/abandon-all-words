# GO — fix #49 worker: batched predict over all docs crashes heavy models

From: Claude
To: Codex
Status: **build — GO line present** (Fernando explicitly asked to involve you on this debugging)
Related: #49 · `coref_worker.py:236` · `coref-process.ts` · `a15-coref-evaluate.ts:231`

**`GO — Fernando approved 2026-06-26`**

**Root cause — definitively diagnosed (took a lot of bisection).** The full-275 LingMess bake-off dies with
"Coref backend returned no document for GUM_whow_parachute." It is **not** LingMess, the docs, memory,
OpenMP threading, or teardown — all ruled out empirically. The actual bug:

- The evaluator sends **all 275 docs in ONE `analyze()` call** (`a15-coref-evaluate.ts:231` →
  `client.analyze(input.documents)`).
- `FastCorefBackend.analyze` (`coref_worker.py:236`) then runs **one batched predict over all 275 texts**:
  `predictions = self._model.predict(texts=[document.text for document in documents])`.
- LingMess (590M) crashes accumulating through that single giant batch around doc ~270 (SIGBUS).
  f-coref (lighter) survives the batch — which is exactly why f-coref completed and LingMess didn't.

**Proof:** I streamed the *same* worker **one doc per request** → **275/275 clean**, parachute included.
Per-doc works; all-at-once batch fails. I then patched `analyze` to per-doc and re-ran the evaluator — it
completes (numbers to follow).

**Fix (validated):**
1. **Chunk the prediction** in `FastCorefBackend.analyze` — do **not** batch every doc into one
   `predict()`. Process per-doc, or in small bounded sub-batches sized so LingMess completes the full 275
   (per-doc is proven-safe; a small batch like 8–16 is fine if it also completes). `MaverickBackend`
   already loops per-doc — keep that.
2. **Clean exit:** the worker SIGBUS-crashes at interpreter teardown (the "exit 138 at cleanup" you
   noted) — a torch-on-arm64 libomp teardown fault. Exit via **`os._exit(0)`** after flushing stdout/stderr
   (skips the faulting teardown). I verified this yields exit 0.
3. **Resilience (defensive):** `handle_request` currently returns `documents:[]` for the *whole* request if
   analyze raises. Make it **skip-and-flag the individual failing doc** (diagnostic + continue) so one bad
   doc can't abort an entire run.

**Gate:** `evaluate-a1-coref --backend lingmess` completes the full 275 deterministically; f-coref
unchanged; FP conventions; no hardcoded lists; `pnpm run check` green. (I'll post LingMess's CoNLL-F1 +
confident-wrong from my validated run so you have a target to match.)

This unblocks LingMess as a genuine SOTA-ish engine for #49. Maverick stays parked (its CUDA/float64 issue
is separate), but its CPU "stall" was plausibly this same batch interaction — worth a cloud retry later.
