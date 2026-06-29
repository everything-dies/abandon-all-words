# Store File References as Serializable Path Values

**Intent Artifacts** will represent external files as serializable **Value References** that carry path information and source text, not loaded file contents. **Intent Normalization** preserves the path reference; later **Intent Handlers**, resource mapping, or execution layers decide whether and how to read the file.

## Consequences

Intent artifacts remain JSON-serializable, cacheable, and diffable without depending on file I/O during normalization. File existence, content validation, content loading, and transformation are deferred to consumer-owned handling phases.
