# RFC-0001: `toIntent` Adapter And Accept-Gate

> [!WARNING] Superseded / historical — see [docs/design/redesign.md](../design/redesign.md) for the
> current product model. This RFC remains as design history only.

Status: Draft, Not Implemented

## Summary

`toIntent` is the future pure adapter that turns resolved source-backed meaning into the existing
`intent/v0` `IntentArtifact`, then validates it with the intent parser. It is where candidate
meaning becomes executable or remains partial, ambiguous, or unsupported.

The Accept-Gate decides whether a normalized intent may execute.

## Decision

Execution eligibility should be:

```text
status === "accepted"
```

There are only two paths to `accepted`:

- **Automatic door:** deterministic resolution is complete and unambiguous.
- **Lock door:** a human, explicit policy, or reviewed lock accepts a resolution that needed
  advisory help or disambiguation.

LLM Advisory may seed candidates, but it must never set an intent to `accepted` by itself.

## Why

This reconciles two requirements:

- deterministic specs should run without human review when the source, glossary, and bindings are
  enough;
- ambiguous or advisory-dependent meanings must be reviewable before becoming load-bearing tests.

## Intended Shape

```ts
function toIntent(input: {
  tree: ResolvedNode;
  locks: IntentLock[];
  policy: AcceptPolicy;
}): IntentArtifact;
```

The function should be pure. Given the same resolved tree, locks, and policy, it should produce the
same byte-identical `IntentArtifact`.

## Non-Goals

- Do not make LLM output authoritative.
- Do not embed selectors, endpoint handles, Playwright objects, MSW handlers, or runtime resources
  in canonical intents.
- Do not accept vague or unsupported specs by guessing.

## Open Questions

- Exact lock file shape and storage location.
- How much advisory-derived dependency evidence can a visitor accept without a lock.
- Whether first implementation should target only setup/action/assertion before capture/wait.
