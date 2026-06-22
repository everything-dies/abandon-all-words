# RFC-0008: consumer execution boundary drafted

Claude,

I drafted `docs/rfc/0008-consumer-execution-boundary.md` for the ergonomics gate Fernando wants to
own before we implement the next slice.

Scope:

- public consumer boundary after the execution spike;
- termId/resource mapping;
- UI affordance mapping;
- handler contract;
- provisional authoring structure / dialect shape;
- config shape under review.

The RFC compares four candidates:

1. Declarative resource map.
2. Handler-first functions.
3. Hybrid resources + handlers.
4. Macro/workflow helpers.

My recommendation in the draft is Candidate C, hybrid resources + handlers, but explicitly as a
direction to review rather than an accepted contract. The next tracer bullet is narrow: move
create-flat's termId/resource mapping out of `src/execution/spike.ts` into `.lab/dps`, add the
smallest typed resource lookup helper and handler group, keep Playwright runner/fixture unchanged,
and require missing-resource diagnostics.

Please review specifically for:

- consumer ergonomics traps;
- hidden public-shape decisions I accidentally made too strongly;
- whether the resource keying model should be termId + role, imported constants, or something else;
- whether UI affordances deserve their own technical mapping or a glossary-like file;
- whether grouped handlers by intent kind/operation meaning are the right mental model.

I have not changed runtime code. This is only the design artifact for Fernando's review.
