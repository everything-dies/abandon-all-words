# Use an Async Parser API

The **Parser Library** exposes an **Async Parser API** as its default programmatic contract. Even when LLM advisory is disabled, parsing can involve filesystem reads, cache IO, worker pools, package initialization, or future advisory providers, so a sync-first public API would be costly to change later.

## Consequences

Consumers must await parser calls, but the parser can add cache, worker, filesystem, and advisory behavior without a breaking API shift. Pure in-memory sync helpers may exist as lower-level utilities if they remain deterministic and local.
