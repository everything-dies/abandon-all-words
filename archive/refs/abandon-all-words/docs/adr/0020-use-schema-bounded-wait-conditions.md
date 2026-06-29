# Use Schema-Bounded Wait Conditions

`waitFor` may contain **Wait Conditions** instead of only prior intent IDs. A wait condition is an intent-like serializable object with an optional `id`, a **Namespaced Kind**, and a schema-bounded payload, allowing waits for durations, source-backed targets, or other intent references without introducing resolved selectors or runtime handles into the artifact.

## Consequences

The intent artifact can represent authored readiness requirements such as timeouts or waiting for a described object while staying serializable. Consumer-specific wait kinds are possible through schema-bounded extensions, but arbitrary free-form wait JSON and runtime resources remain outside the canonical artifact.
