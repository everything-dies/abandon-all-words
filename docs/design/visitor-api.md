# Visitor API — living design

**Living document.** Claude maintains this across our excerpt-by-excerpt walkthrough of the
[north-star reference](north-star-reference.md): after each interaction, pieces are **appended when
resolved and pruned/revised when superseded**. It is the crystallizing API — the
[contract doc](visitor-api-contract.md) is the fixed scaffold (the 5 hops + design space);
[north-star-reference](north-star-reference.md) is the fixed target.

Status: **empty scaffold** — fills as Fernando walks the reference (each excerpt: its
Playwright-level end result + an inspirational grammar snippet → we refine → a resolved piece lands
here).

Last updated: 2026-07-04 (created).

## The emerging API

_(Nothing yet. The visitor surface accretes here as excerpts resolve — matchers, the visitor shape,
the effect/state channel, the query surface over the document graph.)_

## Resolved decisions

_(Nothing yet. Forks move here from "Open forks" once settled, with the excerpt that settled them.)_

## Open forks (to settle as we walk)

- **F1 — one cascade or two?** Dialect binding (verb→effect) vs glossary (noun→resource): same
  cascade or two. (contract §forks) — the biggest.
- **F2 — Effect vs plain-async** for the effect/state channel.
- **F3 — drivers + state** location (Reader environment; owned by the harness/T7).
- **F4 — document-graph query surface:** flat-tree + stand-off attrs (query + reconstruct) vs a deep
  structural tree (`section > row > item` as nodes). Raised by `spec.tree.md`.
- **F5 — pattern authoring surface:** structural combinators vs phrase-templates vs predicates
  (contract Q1a).
- **F6 — term resolution:** name-match vs alias index in `index.md` vs coref (contract Q2a).

## Excerpt log

_(Append-only-ish log of the walkthrough. Per excerpt: the source text, Fernando's intended
Playwright-level end result, his grammar snippet, and the resolution — what it forced in the API and
which forks it moved. Pruned when a later excerpt supersedes an earlier take.)_

| #                      | Excerpt (source) | Playwright end result | Grammar snippet | Resolution / forks moved |
| ---------------------- | ---------------- | --------------------- | --------------- | ------------------------ |
| _(awaiting excerpt 1)_ |                  |                       |                 |                          |
