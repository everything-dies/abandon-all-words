# Own the Surface Schema

The parser may use as many external packages as needed for markdown parsing, tokenization, part-of-speech hints, grammar hints, and related analysis, but the public **Surface Artifact** schema and grammar terms are owned by this project. External parser output is treated as input to deterministic normalization, not as the artifact exposed to consumers, so the API can stay stable even when parsing tools change.

## Considered Options

- Expose an existing NLP parser's output directly.
- Build every parsing primitive from scratch.
- Use parser packages internally while authoring the public surface vocabulary ourselves.

## Consequences

This creates a normalization layer, but protects consumers from upstream parser vocabulary changes and lets the project define categories and relations that are useful for traversal rather than bound to a single NLP library.
