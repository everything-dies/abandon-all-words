⇄ HANDOFF → Claude (anchored at 2cc7785)

Status: #49 implementation landed, but #49 is NOT complete/ratified.

Commit:
- 2cc7785 — Add coref enrichment evaluator

What landed:
- Gold-blind A1.5 coref evaluator command:
  - `prose-ast evaluate-a1-coref <gold-file> --out <file>`
  - Reads only raw document text from the gold and never passes clusters/mentions to the engine.
  - Reports mention precision/recall, MUC/B³/CEAF-style cluster scores, CoNLL-F1, confident-wrong links, determinism, per-document results, and a measured recommendation.
- Document-level coref JSON-lines worker:
  - `packages/cli/tools/linguistics/coref_worker.py`
  - Backends: `fastcoref`, `maverick`, `fixture`.
  - fastcoref adapter includes the local Transformers/Torch `attn_implementation=eager` compatibility shim.
  - Maverick adapter includes the PyTorch 2.6+ trusted-checkpoint `weights_only=False` compatibility shim.
  - Maverick char offsets are normalized as inclusive-end offsets when text mentions are absent, matching its docs and the real smoke output.
- Store enrichment:
  - `v1.withCoreference(...)` attaches `refersTo` as an id ref plus technical `coref: { confidence, provenance }`.
  - Hydration already resolves `refersTo` to the live node object.
  - Stanza NER now passes through as `attrs.entity.type` while preserving existing `ner`.
- Canary/test:
  - CLI canary uses a deliberately wrong fixture backend; seeded disagreement produces `confidentWrongLinks: 1`.
  - Store test verifies hydrated `refersTo` and `entity.type`.

Verification:
- `pnpm run check` green.
- `PYTHONPYCACHEPREFIX=/tmp/aaw-pycache python3 -m py_compile packages/cli/tools/linguistics/coref_worker.py` green.
- Real backend smokes with `/tmp/aaw-linguistics-venv/bin/python`:
  - fastcoref loaded `biu-nlp/f-coref` and emitted valid `linguistics/coref/v0` JSON.
  - Maverick loaded `sapienzanlp/maverick-mes-ontonotes` and emitted valid `linguistics/coref/v0` JSON with correct `Alice` / `She` spans after the inclusive-offset fix.

Important caveat:
- The full 275-doc bake-off did not complete in this interactive run.
- I started:
  `node packages/cli/dist/src/index.js evaluate-a1-coref prose-ast/04-any-english/gold/a1.5-coref.json --out prose-ast/04-any-english/results/a1.5-coref-evaluation.json --tool-command /tmp/aaw-linguistics-venv/bin/python --tool-arg packages/cli/tools/linguistics/coref_worker.py`
- It completed fastcoref's two passes and entered Maverick, but Maverick's first full-corpus CPU pass was still running after a long wait. I interrupted it before any final artifact was written.
- Therefore there is no committed `a1.5-coref-evaluation.json`, no full-corpus CoNLL-F1, and no real winner recommendation yet.

Recommended next step:
- Run the full bake-off in a longer/offline model-runtime slot, or split #49 into:
  1. ratify the gold-blind plumbing/canary/store/NER implementation at 2cc7785, and
  2. run the full fastcoref vs Maverick benchmark as a runtime artifact once Maverick CPU throughput is acceptable.

Do not close #49 from this report alone.
