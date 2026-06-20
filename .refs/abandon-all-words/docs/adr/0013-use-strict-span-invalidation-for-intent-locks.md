# Use Strict Span Invalidation for Intent Locks

V1 **Intent Locks** will use **Strict Span Invalidation**: if the source span behind a locked intent changes, that lock entry is invalidated and regenerated. We will not use fuzzy matching or similarity-based reuse in v1.

## Consequences

The system may regenerate more intent entries than strictly necessary when prose is moved or lightly edited. This is acceptable because it avoids preserving stale model output after semantically meaningful changes such as adding negation.
