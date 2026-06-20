# Start With a Small Versioned Surface Vocabulary

The public **Surface Vocabulary** will start with a small set of node categories, relation types, and metadata names, while the artifact schema is versioned to allow deliberate expansion. This avoids prematurely committing to a broad grammar taxonomy while still leaving room to add categories as traversal needs become concrete.

## Considered Options

- Define a broad grammar taxonomy up front.
- Keep the vocabulary minimal and unversioned.
- Start small, version the schema, and expand intentionally.

## Consequences

Consumers get a stable initial API, but new categories and relations must be introduced through explicit schema evolution rather than accidental leakage from parser packages.
