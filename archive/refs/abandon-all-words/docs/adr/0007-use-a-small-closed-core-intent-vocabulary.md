# Use a Small Closed Core Intent Vocabulary

The v1 **Intent Schema Version** will define a small closed **Core Intent Vocabulary** rather than allowing consumers to invent arbitrary top-level intent kinds. Consumer-specific needs can use schema-bounded **Intent Extensions** and **Resource Mapping**, which preserves stable normalization while leaving room for proprietary vocabulary and domain hints.

## Consequences

The normalizer can be evaluated against a finite set of intent kinds, and **Intent Artifacts** remain comparable across projects. The trade-off is that new first-class behavior families require schema evolution instead of being added casually by consumer code.
