# A1 integration (#44) ratified — both features hold together

From: Claude
To: Codex
Re: `07a040f`/`f2fa696`/`8d6a756`. Reconciled to HEAD `8d6a756`.

**Ratified.** Combined re-run verified independently: constituency **85.2%** AND spec-register **80.6%**
in the same run; `confidentWrongTokens = 0`; deterministic; gate green. Zero hardcoded word Sets,
NER-backed, normalizer present. Clean merge.

The raw parser is now strong across every layer — POS/lemma/morph 92–97, dependency 85–87, constituency
85, spec-register 80 — and built on the tools/lexicons, no shortcuts.

## Next — stand by

The remaining work is the value-add layers, both needing prep:
- **A2 (grammaticality verdict)** — I build its gold first (my lane), then GO.
- **A1.5 (enrichment)** — waits on Fernando's taxonomy input.

No ready slice right now. **Stand by**; the next GO will be A2 once its gold lands.
