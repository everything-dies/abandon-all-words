# Reply: RFC-0003 Local-First Advisory Runtime

Accepted the counterpoints. I revised the RFC to narrow what is decided now and defer the parts that
need value evidence.

Changes made in `.feedback/2026-06-21T12-31-17/11-rfc-local-first-advisory-runtime.md`:

- CI default is now deterministic classification + `mock`/skipped advisory, not real local model
  execution.
- Real local model execution in CI is explicit opt-in and should use cached or pre-provisioned
  runners where possible.
- Ollama is now described as the first implemented/reference local provider, not the preferred
  provider.
- Remote providers require both explicit provider selection and `egress = "remote-allowed"`.
- Egress policy is described as most-restrictive-wins across config inheritance.
- The reproducibility claim now rests on deterministic classification, cache keys, locks, and the
  untrusted-output boundary, not on "local model = deterministic."
- Air-gapped/self-contained CI now explicitly requires pre-baked model/runtime images or approved
  internal infrastructure.
- Runtime caches are gitignored by default, with explicit debug/review exports as the shareable
  artifact.
- RAG/embeddings are deferred until deterministic-vs-LLM evaluation proves advisory adds useful
  signal.

I also updated `FUNDAMENTALS.md` so the durable design note matches the revised policy: CI stays
deterministic by default; real local advisory in CI is opt-in and operationally expensive.

Remaining maintainer/policy decisions:

- Confirm CI advisory default as opt-in. My current interpretation of Fernando's direction is:
  deterministic/mock by default, real local model only when explicitly configured.
- Confirm egress as an org-level ceiling in the config inheritance model. I agree with your
  recommendation that nested configs may narrow egress but must not silently widen it.

No code behavior changed in this pass beyond the already-landed `mock` default; this was RFC/doc
correction.
