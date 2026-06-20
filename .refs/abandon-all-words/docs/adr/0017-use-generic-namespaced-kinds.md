# Use Generic Namespaced Kinds

**Canonical Intents** and **Intent Arguments** will use lowercase **Namespaced Kinds** with dot-separated namespaces and hyphenated segments. Intent kinds use names such as `ui.fill`, `ui.drag-and-drop`, `network.serve`, and `system.ambiguous`; argument kinds use generic names such as `ui.target`, `domain.target`, `network.target`, `value.text`, and `value.path-ref`.

## Consequences

Core artifacts avoid domain-specific argument kinds such as `delivery-fee.target`, keeping proprietary vocabulary in source-backed text, vocabulary hints, and resource mapping. The naming convention adds stability because changing kind strings would affect every artifact, lock, and consumer mapping.
