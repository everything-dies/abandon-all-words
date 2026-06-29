# Emit Partial Intent Artifacts for Ambiguity

When **Intent Normalization** cannot choose safely between supported interpretations, it will emit a **Partial Intent Artifact** with anchored ambiguity diagnostics rather than guessing or failing the whole artifact. Authoring tools can perform **Ambiguity Resolution** by offering candidate intents to the user, but execution should fail unless ambiguity is explicitly allowed.

## Consequences

The normalizer can preserve useful structure for editor validation and repair workflows. The execution path remains conservative because unresolved ambiguity is visible data, not an implicit model tie-break.
