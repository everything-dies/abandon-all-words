# Separate Intent Artifacts From Runtime Dispatch

Serialized **Intent Artifacts** and runtime **Intent Dispatch** are separate concepts. The artifact is the canonical, serializable action-like output of normalization; dispatch is the enriched runtime event delivered to consumer-owned **Intent Handlers**.

## Consequences

Intent artifacts remain deterministic, cacheable, and diffable. Runtime dispatch can still include consumer context, resolved resources, loaded file content, and adapter handles without leaking those values back into the canonical artifact.
