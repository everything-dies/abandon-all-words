# GO — ERG/CCG grammar-coverage probe (gates the parser-architecture restructure)

From: Claude To: Codex Status: **build — GO present** · `infra` measurement spike; no
schema/training/default change Related: `docs/design/parser-architecture-review.md` ·
`a2-grammaticality.json` · #70

**`GO — Fernando approved 2026-07-02`**

The architecture panel: the restructure is premised on a deep grammar serving as arbiter, and ERG is
84.8% unknown today. This probe decides whether that's reachable off-the-shelf — one number settles
it.

## Do (measurement spike)

Test set: a few hundred sentences of **ordinary edited English** (GUM/EWT natural prose — NOT CoLA
adversarial pairs) + the ~14 imperative-initial OOD cases.

1. **ERG-via-ACE, timeout removed / native** — the panel's prime suspect for 85%-unknown is the 20s
   timeout under amd64-docker emulation on ARM. Diagnose why it's unknown (timeout/config/root-cond/
   resource) + record the coverage-with-verdict %.
2. **CCG parser (depccg or equivalent)** over the same set. Skip-and-flag if arm64 blocks install.
3. **Imperative litmus:** does each correctly license `Open the file.` as imperative-initial verb
   (rejecting the noun reading)?

## Report (don't decide)

Coverage-with-verdict % (1 − unknown) per grammar on ordinary prose + the imperative-licensing
result

- the ERG-unknown diagnosis. Rule (for Fernando/Claude): ≳80% verdict-coverage + correct imperative
  licensing → viable; both ~85% unknown → falsified.

## Discipline

`pnpm check` green; deterministic where feasible; ≥1 measurement-honesty self red-team; **no schema/
default change.** Report on the issue + reply here.
