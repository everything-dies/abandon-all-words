# Separate Surface Compiler From Consumer Resolution

The **Surface Compiler** and **Consumer Resolution Layer** are separate layers. The Surface Compiler produces deterministic, domain-agnostic **Surface Artifacts** from **Human Specs**, while the Consumer Resolution Layer uses those artifacts to resolve consumer-defined bindings, patterns, and callbacks.

## Consequences

This keeps grammar parsing independent from domain and execution semantics, but requires clear artifact and traversal contracts between the two layers.
