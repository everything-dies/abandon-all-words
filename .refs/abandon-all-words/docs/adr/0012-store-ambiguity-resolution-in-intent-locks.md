# Store Ambiguity Resolution in Intent Locks

Authoring choices such as **Ambiguity Resolution** will be persisted in **Intent Locks** rather than injected into the human-authored markdown. The human spec stays clean prose, while the lock is keyed to source content and anchors so edits invalidate stale resolutions.

## Consequences

Editors can offer candidate choices and preserve the selected intent without polluting the source document with hidden annotations. Generated or accepted intent artifacts must be managed alongside specs and refreshed when source spans change.
