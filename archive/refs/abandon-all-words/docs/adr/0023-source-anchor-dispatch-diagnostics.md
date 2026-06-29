# Source Anchor Dispatch Diagnostics

Runtime **Dispatch Diagnostics** will point back to the originating **Canonical Intent** and source anchor. Handler failures, wait failures, unresolved resources, and missing handlers should be reported as source-backed diagnostics rather than only adapter stack traces.

## Consequences

Execution feedback can be shown in editors and authoring reports at the human-authored spec line that caused the failure. Runtime adapters may still provide stack traces, but those traces are supporting detail rather than the primary diagnostic anchor.
