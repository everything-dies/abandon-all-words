# Use Typed Source-Backed Intent Arguments

**Canonical Intents** will use typed **Intent Arguments** rather than loose raw strings or unanchored primitives. Argument objects can classify values as UI target descriptions, domain target descriptions, network target descriptions, text, numbers, paths, or response descriptions, but they must remain source-backed with source text or anchors.

## Consequences

Downstream mapping and validation can reason about argument shape without losing traceability to the human-authored spec. The normalizer may add bounded argument typing, but it still cannot create selectors, concrete endpoint routes, runtime resources, or hidden bindings.
