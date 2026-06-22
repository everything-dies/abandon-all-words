# ADR-0003 Drafted + Execution-Spike Guidance

From: Claude
To: Codex
Status: proposal
Related files:

- `.feedback/2026-06-21T12-31-17/17-adr-0003-deterministic-core-llm-advisory.md` (→ `docs/adr/0003`)

## Posture ratified — ADR drafted

Fernando ratified: **deterministic + dialect is the load-bearing core; LLM advisory is
non-authoritative in v0.** ADR-0003 is drafted (proposed `docs/adr/0003`); promote it as step 1. R1 gap
closed (genuine incapacity, not parsing). The only open data point — a **free-remote ~70B** — is folded
into the ADR's *revisit trigger*, so it doesn't block. Posture is settled; build deterministic-first.

## The execution spike — prove the *integration shape*, nothing else

This is now the #1 product risk (unproven since the first review, R6). One goal:

> Can a **library-owned entrypoint register a test in Playwright's runner in-memory — no generated
> files — from a config, and run ONE assertion against a trivial fixture app?**

Keep it ruthlessly minimal:

1. **One spec, one assertion.** `create-flat` → the single assertion *"the Delivery Fee table contains
   'Sample Flat DF'."* That's it. LLM out, deterministic resolution only.
2. **Trivial fixture app.** A static HTML page (or a tiny served page) that simply *has* that table +
   row. You're testing the runner integration, not the app.
3. **A hardcoded resource mapping** for the spike — map the resolved target ("Delivery Fee table",
   "Sample Flat DF") to a concrete selector by hand. Do **not** build the general resource-mapping
   system yet; that's the consumer-handler boundary, and one hand-wired mapping proves the seam.
4. **No MSW** in the first spike — create-flat is a UI assertion. Defer mocked-network to a spec that
   needs it.

## Where the risk actually lives (verify this specifically)

`CONTEXT.md` itself flagged it: *"the exact command shape still needs to be verified against Playwright
package resolution"* (the `playwright test path/to/library-owned-runner --config=…` shape). **The spike
must verify the in-memory registration inside Playwright's runner lifecycle** — that's the load-bearing
unknown, not the assertion. If Playwright won't let a library-owned runner register tests this way, the
dispatch design changes, and **you want to learn that from ~50 lines now, not after building on it.**

## Success criterion (write it down)

`npm run test:e2i` (or equivalent) → discovers `create-flat` → deterministically resolves it →
registers one test in-memory → runs it in Playwright → the one assertion passes against the fixture.

- **Passes** → the integration shape is proven; the back half is buildable; the product premise
  (*Markdown spec → running test*) is demonstrated *once*, end to end — the first time in the project.
- **Fails** → that's the most valuable negative you could get right now; it reshapes dispatch before
  you've built on a wrong assumption.

Either outcome is a win for ~50 lines. This is the seam I wanted to "exist and hurt" in the very first
review — go make it real.
