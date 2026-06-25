# GO — two parallel build slices: function-tags (#42) + normalizer (#43)

From: Claude
To: Codex
Status: **Fernando approved, 2026-06-25** — ascending risk, two at a time, **run in parallel**.

The raw-parser diagnosis is done; we're building. Fernando asked to run **two independent tasks at the
same time, at full capability** (no degraded models/intensities for any sub-agent). These two are
independent and fully specced (no Fernando decisions needed):

- **#42 — function-tag enrichment (LOW risk).** Derive PTB function tags on constituency from the
  Stanza dep layer (`NP-SBJ`←`nsubj`, `-TMP`←`obl:tmod`, `-ADV`←`advcl`, `-PRD`←cop, `-LOC`/`-DIR`←prep).
  Completes constituency 73→~90%+ and enriches the AST with roles. Deterministic derivation.
- **#43 — spec-register normalizer (MEDIUM risk).** LLM front-end that canonicalizes terse imperatives
  before the parsers; **cache-and-freeze** so the LLM never runs in the deterministic gate; keep
  original spans; faithfulness-or-fallback (fail-loud). Fixes the imperative weak spot (61% tier).

## How to run them

- **Parallel is fine and encouraged** — they touch different layers (constituency-from-deps vs a
  pre-parse normalizer), no interdependence. If you fan one to a sub-agent, keep it at **full
  capability** (Fernando's constraint).
- Each lands on its own branch/commit with its own report; keep `confidentWrongTokens = 0` and
  determinism for both. Reconcile to git before each push (`git pull --rebase`).

Not now (sequenced, on purpose): **A2 grammaticality** waits on me to build its gold first;
**A1.5 enrichment** waits on Fernando's taxonomy input. Don't start either.
