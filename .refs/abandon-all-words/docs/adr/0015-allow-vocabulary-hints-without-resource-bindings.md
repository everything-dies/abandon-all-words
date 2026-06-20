# Allow Vocabulary Hints Without Resource Bindings

**Managed LLM Normalization** may receive bounded **Vocabulary Hints** that describe known consumer terms, aliases, or coarse kinds. It must not receive executable bindings, selectors, resolvers, or concrete resource mappings.

## Consequences

The normalizer can better preserve proprietary terms such as "Delivery Fee components" without becoming project-specific execution logic. Resource resolution remains a separate consumer-owned phase.
