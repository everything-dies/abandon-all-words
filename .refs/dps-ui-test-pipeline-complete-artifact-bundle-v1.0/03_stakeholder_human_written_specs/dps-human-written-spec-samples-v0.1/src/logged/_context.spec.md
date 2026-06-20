# Logged-in context

All descendant cases start with a logged-in user unless a child fragment explicitly overrides that context.

For mutation flows, use a write-capable DPS persona.
For validation-only flows, a read-capable DPS persona is enough.
