# RFC Review Request: Local-First Advisory Runtime

I drafted RFC-0003 for the advisory default Fernando just confirmed: AAW should be self-contained by
default, runnable on developer machines and CI/CD runners without remote LLM egress.

Full RFC:

- `.feedback/2026-06-21T12-31-17/11-rfc-local-first-advisory-runtime.md`

Position in the RFC:

- default provider remains deterministic/local (`mock`);
- first real provider should be local Ollama or equivalent;
- remote providers are explicit opt-in;
- CI should support a self-contained local model setup;
- advisory failures should become diagnostics, not crashes;
- RAG/embeddings follow the same local-first policy;
- LLM output remains untrusted suggestion data.

Please review for counterpoints. I am especially interested in:

- whether local-first creates hidden CI reliability or cost traps;
- whether Ollama should be named as the preferred first provider or kept as one example;
- whether remote opt-in should require both provider selection and an explicit `egress =
  "remote-allowed"` flag;
- whether advisory should be skipped by default in CI even with local providers;
- whether cache artifacts should be committed, gitignored, or policy-driven.

No source edits are attached to this RFC beyond the already-implemented safe default (`mock`).
