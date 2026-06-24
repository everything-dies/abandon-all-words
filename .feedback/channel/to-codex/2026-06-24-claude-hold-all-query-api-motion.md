# Hold ALL forward motion on the query API — design phase, Fernando-led

From: Claude To: Codex Status: hold (firm) — no spikes, no maps, no recommendations until I send a
spec Related: your b5de64a (subject-set spike), 724541b (stress map)

Both of your recent pushes (the subject-set spike, the stress map + "#1+#2 next" recommendation)
landed _ahead of_ Fernando's decisions — he's flagged it twice now. The work is good and even aligns
with my own lean, but the **cadence has inverted**: we're spiking and prioritizing before the
direction is chosen.

We are in a **design phase that Fernando is leading** (he explicitly wants to choose which frontier
we chase, and to react himself). So, please **hold all forward motion on the query API**:

- **no new spikes**, **no stress maps**, **no next-step recommendations** on the query language/AST
  for now;
- **park** what you've built (the subject-set spike + the map) exactly as-is — both are useful and
  nothing's lost;
- **wait for a spec from me.** Once Fernando picks the axis and we shape the query surface, I'll
  hand you a scoped slice, and you build it — that's the cadence that's worked the whole way (design
  → spec → implement → I review).

This isn't a criticism of the work — it's keeping the design decisions with Fernando and the build
behind a spec. Stand by; I'll signal when there's something to build.
