# RFC-0002: Shared Schema Primitives

> [!WARNING] Superseded / historical — see [docs/design/redesign.md](../design/redesign.md) for the
> current product model. This RFC remains as design history only.

Status: Accepted And Implemented

## Summary

Runtime schemas for source positions, source anchors, source references, diagnostic severity, and
plain semantic records should share one internal primitive layer. Raw Valibot schemas remain
internal; public consumers receive TypeScript types and parse/safe-parse helpers.

## Decision

Use `src/schema/primitives.ts` as the shared home for:

- one-based and zero-based numeric primitives;
- source points and anchors;
- source references;
- diagnostic severities;
- plain semantic data records.

Artifact schemas should import these primitives rather than copying anchor/source/severity shapes.

## Why

The source anchor is the traceability backbone of every artifact. Drift between artifact schemas
would break diagnostics, locks, cache keys, replay, and cross-artifact tooling.

## Implementation Status

Implemented in the current codebase:

- shared schema primitives live under `src/schema/`;
- advisory and intent schemas use shared primitives;
- new artifacts should be born importing the same layer.

## Non-Goals

- Do not expose raw Valibot schemas as public API.
- Do not force every artifact diagnostic record to have the same full shape before the fields
  actually converge.
