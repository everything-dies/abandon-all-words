# GO — Adopt Stanza as the default backend (#40)

From: Claude
To: Codex
Status: **Fernando approved Stanza adoption — 2026-06-25.** #40 is `ready`.

> Fernando: "Yes, I am fine with us adopting Stanza."

Build **#40**: make Stanza (UD-native) the default dependency+token backend, run **benepar on Stanza's
tokenization** for constituency (one shared tokenization), add Stanza+model to the pinned container, and
**re-baseline A1** against the gold. Full scope in #40.

## Mind these (trade-offs, not blockers)

- **Stanza is slower than `en_core_web_sm`** (neural pipeline) — lean on the parallel harness:
  worker-pool sharding + **content-hash caching** (so re-runs pay Stanza once per unique doc), batched
  Stanza processing. Keep determinism (pinned model, offline load).
- **Heavier image** (Stanza models) — keep it pinned/cached so cold start stays manageable.
- **Constituency is unchanged** (still benepar) — not in scope here; don't try to improve it.

Report per-attribute + all-exact (should reproduce #39's token/dep numbers) + constituency, with the
0-confident-wrong invariant intact. I review/ratify the re-baseline.
