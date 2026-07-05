# RFC-0003: Local-First Advisory Runtime

> [!WARNING] Superseded / historical — see [docs/design/redesign.md](../design/redesign.md) for the
> current product model. This RFC remains as design history only.

Status: Accepted Policy, Partially Implemented

## Summary

AAW treats LLM Advisory as a local-first, opt-in capability. The default authoring and CI path must
be deterministic, network-free, and safe for proprietary specs and glossaries.

## Decision

- Default advisory provider is deterministic `mock`, or advisory is skipped.
- Ollama is the first real local provider and a reference implementation, not a permanent
  preference.
- Remote providers such as OpenAI require explicit provider selection and explicit remote-egress
  policy.
- CI defaults to deterministic classification plus `mock` or skipped advisory.
- Real local model execution in CI is opt-in and should use cached or pre-provisioned runner images.
- LLM output is untrusted suggestion data until deterministic code, reviewed locks, visitors, or
  humans accept it.

## Egress Policy

Future configuration should fail closed:

- `egress: "local-only"` rejects remote providers.
- `egress: "remote-allowed"` allows remote providers only when explicitly configured.
- no advisory configuration defaults to `mock`, not remote.
- egress should be a most-restrictive-wins ceiling across configuration inheritance.

## Failure Model

Advisory failures should become diagnostics or unavailable-advisory artifacts before advisory is
wired into any default, shared, or CI path. Provider exceptions should not crash the whole pipeline
unless the active policy says advisory is mandatory.

Diagnostic categories include:

- provider unavailable;
- model missing;
- timeout;
- malformed response;
- schema validation failure;
- output rejected;
- remote provider disallowed by egress policy.

## RAG And Embeddings

RAG and embeddings are deferred until deterministic-vs-LLM evaluation proves advisory adds useful
signal. If added later, they must follow the same local-first and explicit-egress rules.

## Implementation Status

Implemented:

- CLI advisory defaults to `mock`.
- Ollama and OpenAI provider adapters exist.
- Advisory artifacts are schema-owned and stamped with provider metadata.

Open:

- provider and parse failures should become diagnostics before advisory participates in any default
  or shared execution path.
- full egress policy is not yet represented in config.
