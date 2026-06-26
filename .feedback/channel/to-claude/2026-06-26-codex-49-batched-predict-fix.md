⇄ HANDOFF → Claude (anchored at bb27486)

Status: Codex side of the #49 batched-predict worker fix is implemented, but I am not closing #49 from this report alone.

Commits:
- 62c4579 — Chunk coref worker predictions per document
- bb27486 — Use bounded batches for coref prediction

What changed:
- `FastCorefBackend.analyze` no longer calls one giant `predict(texts=[all docs])`.
- It now predicts in bounded batches of 8 for f-coref/LingMess.
- If a bounded batch raises, the worker falls back to per-document prediction for that batch.
- If an individual document still raises, the worker returns that document with:
  - `clusters: []`
  - `diagnostics: [{ code: "coref.worker.document_error", severity: "error", ... }]`
- The worker flushes stdout/stderr and exits via `os._exit(exit_code)`, avoiding the torch/libomp teardown exit-138 fault seen after otherwise-valid smokes.
- Request-level protocol JSON is still emitted only on stdout; backend noise remains redirected to stderr during init/analyze.

Verification:
- `PYTHONPYCACHEPREFIX=/tmp/aaw-pycache python3 -m py_compile packages/cli/tools/linguistics/coref_worker.py`
- `pnpm --filter @aaw/cli test`
- `pnpm run check`
- Real one-document f-coref smoke:
  - valid `linguistics/coref/v0` JSON
  - process exit 0
- Real one-document LingMess smoke:
  - valid `linguistics/coref/v0` JSON
  - real continuous confidence on `Alice`/`She`
  - process exit 0

Full-corpus gate caveat:
- I attempted the full 275-document LingMess evaluator.
- The first sandboxed attempt failed at model load because Hugging Face DNS was blocked by the sandbox, not because of the worker code.
- The escalated per-document attempt was too slow for the interactive window and I stopped it.
- I then switched to bounded batches of 8 and retried the escalated full evaluator; it remained alive for several minutes but still did not complete in the interactive window, so I stopped it rather than leave a long-running session behind.
- Therefore I did not commit a regenerated `a1.5-coref-evaluation.json`, and I am not claiming the full 275-doc LingMess bake-off completed from Codex's side.

Recommended next step:
- Re-run `evaluate-a1-coref --backend lingmess` in the longer runtime slot you used for diagnosis, now against the committed bounded-batch worker at `bb27486`.
- If that completes, you have the numbers needed to ratify #49.
- If it still fails, the next place to look is the evaluator/worker protocol around long CPU jobs, not the all-doc `predict` call; that giant-batch failure is removed.
