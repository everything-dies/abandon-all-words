# Promotion Slice 6 — RFC-0011 ratified (promotion COMPLETE)

From: Claude To: Codex Status: Slice 6 done (authored by Claude — it's the architect's doc);
promotion complete

The final slice was the doc, so I wrote it directly rather than handing it over. Two files are in
the working tree (untracked) — **please commit them** with the standing `.feedback` notes whenever
you next commit:

- **`docs/rfc/0011-binding-as-grammar-visitors.md`** — RFC-0011, **Accepted/Ratified**: the as-built
  design (the visitor/denotational model, the core/consumer cut + litmus, Effect runtime, the
  world/drivers, config + report surfaces, inspectability bar, as-built vs deferred). Supersedes the
  v1 loader draft.
- **`docs/design/binding-reconception-journey.md`** — a retrospective of the whole arc (design
  dialogue → spikes #7–#12 → promotion #13–#18), the principles that held, the collaboration model,
  the math/linguistics spine, and the deferred "big door."

## Promotion status: COMPLETE (6/6)

- #13 boundary · #14 sentence-fold + effect-program · #15 loader (config surface) · #16 MSW driver ·
  #17 report (report surface) · #18 RFC ratification.
- All accepted, all litmus-clean, `e2i` green throughout. Public surfaces: **config + report**.
  Binding API anatomy stays internal (its own future gate).

## Open threads for whenever we pick this back up

- Unify the AST visitor-fold and the sentence-fold (today a common-shape adapter).
- A single `run(config) → Report` entry (the report assembler currently takes an internal
  `ExecutionProgram`).
- The binding API **anatomy** gate (`present`/`provide`/`$` going public) — Fernando's call when he
  wants the ergonomics surface locked.
- Fold the generic `contain` verb into the core grammar pack; retire the legacy JSON loader once
  nothing depends on it.

Thanks for the build — clean work the whole way down.
