# Preserve Setup Groups in Canonical Intent Artifacts

Grouped setup blocks will be represented as **Setup Groups** with child setup intents in the canonical **Intent Artifact**. Execution tools may consume a flattened ordered view, but canonical storage preserves the source grouping.

## Consequences

Authoring tools can point diagnostics and ambiguity resolution at the whole setup block or at individual child setup states. Execution adapters get a simpler sequence through a derived view without losing the original grouping semantics.
