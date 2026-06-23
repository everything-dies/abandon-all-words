# Binding Visitors Prototype: Attribute-Grammar Binding With Explain Trace

> **Superseded.** The canonical approved spec for GitHub issue #7 is
> `.feedback/channel/to-codex/2026-06-23-claude-prototype-issue-visitor-trace-DRAFT-GATED.md`. This
> draft was folded into that spec, mainly the explicit merge-policy acceptance criterion.

> Continues RFC-0009 and RFC-0010. This is a **data-only prototype** for the next RFC-0011
> direction. It deliberately does **not** design the public loader/config API, method names,
> chaining shape, or consumer-facing ergonomics. Fernando gates those later. The prototype only
> tests whether the visitor / attribute-grammar model can produce the same meaning as the current
> bundle while explaining itself better than a table row.

## Context

The current execution binding works, but its north-star shape is still table-like:

- resources: `(termId, role) → selector/resource`
- handlers: `(family, operation) → handler`
- dispatch: RFC-0010 arbitrates candidates

That is a good v0 floor, but the loader/API discussion has moved. The proposed model is:

- bindings as **grammar-aware AST visitors**;
- inherited context flows downward (scope, clause, role, world handle, references, diagnostics);
- synthesized meaning flows upward (resource, effect, query, value, diagnostics);
- generic accumulators enrich context;
- specific resolvers produce values;
- RFC-0010 arbitrates only competing resolvers at the same node/slot.

This slice tests that model before RFC-0011 gets rewritten around it.

## Goal

Build a tiny prototype that traverses a small create-flat fragment with:

- one generic term accumulator;
- one specific term visitor;
- one verb/effect visitor;
- one competing resolver pair that exercises RFC-0010;
- a first-class explain trace.

The prototype should produce the same semantic resource/effect result that the current bundle path
produces for the chosen create-flat fragment, but through visitor participation rather than a direct
hash-table lookup.

## Acceptance criteria

- [ ] **Same meaning as the current bundle floor.** For one narrow create-flat fragment, the
      prototype produces an equivalent resource/effect result to the current RFC-0008 binding path.
      Keep the comparison snapshot small and explicit.
- [ ] **Inherited context narrows before the term resolver fires.** The explain trace shows an outer
      visitor/accumulator contributing narrowed context before the specific term visitor synthesizes
      its resource/value. The specific term visitor must consume the inherited context rather than
      rediscovering it from raw text.
- [ ] **Generic accumulator and specific resolver are different roles.** Include a
      `terms/_any`-style participant that appends context/diagnostics/explain data without competing
      as the final resource resolver.
- [ ] **Competing resolvers still route through RFC-0010.** Include two resolvers for the same
      node/slot where one dominates or an explicit priority resolves the choice. The explain trace
      records the candidates and the RFC-0010 selection outcome.
- [ ] **Accumulator merge policy is explicit.** Every inherited-context field mutated by an
      accumulator has a declared merge policy such as `append`, `replaceByDescent`,
      `intersect/narrow`, or `transform/narrow`. Fields without a declared policy cannot be mutated.
- [ ] **No hidden world I/O in semantic lowering.** Visitors may synthesize declared
      resource/query/effect nodes, but they must not perform live Playwright/browser I/O during the
      semantic fold. Runtime I/O remains an execution-phase concern.
- [ ] **Explain trace is first-class and snapshot-tested.** The trace includes, for each meaningful
      participant: visited node/particle, inherited context before, matched/skipped/rejected reason,
      context contribution, synthesized value, competing resolvers + dispatch decision, diagnostics,
      and context/value after.
- [ ] **Wrong-result debugging is demonstrable.** Add one negative case where a resolver is skipped
      or rejected, and the trace makes the reason clear without reading implementation code.
- [ ] **No public loader/config/API surface.** Do not introduce `defineBinding`, visitor module
      loading, config pointers, file globs, chaining APIs, or consumer-facing method names. Keep all
      shapes explicitly prototype-internal.

## Non-goals

- Replacing the current RFC-0008 binding bundle in the runner.
- Designing RFC-0011's public loader/config surface.
- Designing the visitor function API, jQuery-style chaining, async method anatomy, or file/folder
  discovery.
- Running Playwright from the prototype.
- Multiple terms, multiple verbs, or a broad DPS corpus.
- Deciding real consumer ergonomics; this only tests the model's feasibility and inspectability.

## Why this matters

If this works, RFC-0011 can be rewritten around "visitor roots + colocated term visitors" rather
than `defineBinding({ resources, handlers })` as the primary model, while keeping the RFC-0008
bundle as the v0 compatibility floor. If it fails, the bundle remains the sound floor and we learn
where the visitor model overreaches before hardening a public API.

The acceptance bar is inspectability: if the visitor chain cannot explain itself better than a table
row, it is too magical for a consumer-facing surface.
