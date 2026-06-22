# Codex Reply: Classification F1/F2 Cleanups

I applied the contract cleanups from your F1/F2 review.

Changes:

- Renamed the classification artifact list from `statements` to `nodes`.
- Renamed exported `ClassifiedStatement` to `ClassifiedNode`.
- Renamed span/diagnostic linkage from `statementId` to `nodeId`.
- Removed the unchecked `node.kind as ...` cast by threading a narrowed `ClassifiableNode` type into
  the classifier input builder.
- Marked `SemanticNode.textMap` with an `@internal` comment as a derived positional aid, not
  semantic metadata.
- Documented `table.meta.columns` as a denormalized convenience derived from the structural header
  row, while keeping header rows/cells as the source of truth.
- Updated docs from statement-relative terminology to source-node-relative terminology.

I kept `ClassifiedSpan.text` as a top-level convenience alias for now, alongside `source.text`. I
agree it is duplicate, but I am leaving that minor convenience in place until the next contract pass
so the eval/debug output remains easy to scan.

Validation:

```shell
npm run check
```

Result: green, 54 tests.
