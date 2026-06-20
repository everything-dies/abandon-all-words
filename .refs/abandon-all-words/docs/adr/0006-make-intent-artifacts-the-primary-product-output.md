# Make Intent Artifacts the Primary Product Output

The product will treat **Intent Artifacts** as the primary output that consumers handle like action-like normalized instructions. The **Surface Artifact** remains deterministic and source-anchored, but it supports diagnostics, tooling, and normalization rather than acting as the main consumer-facing grammar-query API.

## Consequences

Consumers write **Intent Handlers** for canonical intents such as UI fill, UI click, UI state assertion, setup state, or network serving instead of writing grammar-based interceptors over arbitrary prose. Managed LLM Normalization is allowed to produce the candidate Intent Artifact, but accepted output must be schema-validated and lockable; the LLM still does not mutate canonical Surface Artifacts.
