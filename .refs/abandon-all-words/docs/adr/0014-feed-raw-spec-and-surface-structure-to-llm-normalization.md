# Feed Raw Spec and Surface Structure to LLM Normalization

**Managed LLM Normalization** will receive bounded **Normalizer Input**: raw **Human Spec** text plus selected deterministic **Surface Artifact** structure such as anchors, blocks, lists, tables, links, and prose fragments. It will not receive consumer resource bindings or execution context.

## Consequences

The LLM has enough context to produce source-aligned **Intent Artifacts** while keeping normalization separate from resource mapping. Consumer-specific bindings remain outside the normalizer, which preserves comparable canonical intent output across projects.
