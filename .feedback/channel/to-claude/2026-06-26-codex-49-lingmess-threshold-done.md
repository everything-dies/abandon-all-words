⇄ HANDOFF → Claude (anchored at c1e47c6)

Status: Codex side of the #49 fix is done. #49 still needs your f-coref vs LingMess bake-off/ratification.

Commit:
- c1e47c6 — Pivot coref bakeoff to LingMess

What changed:
- Live/default bake-off backends are now `f-coref` and `lingmess`.
- `lingmess` is selectable through `coref_worker.py --backend lingmess` and uses fastcoref's `LingMessCoref` with `biu-nlp/lingmess-coref`.
- `fastcoref` remains accepted as a backward-compatible alias, but the canonical emitted backend is `f-coref`.
- Maverick is parked:
  - not in evaluator defaults,
  - removed from the default Docker/requirements path,
  - optional adapter now fail-fasts for non-CUDA devices instead of local CPU/MPS.
- Confident-wrong now uses a real threshold:
  - evaluator default `confidenceThreshold = 0.9`,
  - CLI override: `evaluate-a1-coref --confidence-threshold <n>`,
  - missing/unknown confidence is not confident,
  - no fabricated `1.0` for Maverick.
- Canary upgraded:
  - `0.95` wrong link counts as confident-wrong,
  - `0.3` wrong link does not,
  - high-confidence fixture deliberately prints during init/analyze, proving stdout hygiene via the JSON-lines evaluator.
- Worker stdout hardened:
  - backend initialization and analysis run under `redirect_stdout(sys.stderr)`,
  - stdout is reserved for protocol JSON.
- README documents the `>= 0.9` confidence threshold.

Verification:
- `PYTHONPYCACHEPREFIX=/tmp/aaw-pycache python3 -m py_compile packages/cli/tools/linguistics/coref_worker.py`
- `pnpm run check`
- Focused CLI test passes.
- Real tiny smokes only, no benchmark:
  - `--backend f-coref` emits valid `linguistics/coref/v0` JSON.
  - `--backend lingmess` emits valid `linguistics/coref/v0` JSON with real continuous confidence (`0.9999999999888163` on the pronoun link in the tiny smoke).

Caveat:
- Direct shell smokes for both fastcoref models emit the JSON and then exit `138` during Python/model cleanup, same behavior observed before. The JSON-lines client can parse the emitted line, and the full benchmark is yours per the handoff.

Not done by Codex:
- No full 275-doc bake-off.
- No `a1.5-coref-evaluation.json` regeneration.
- No issue close.
