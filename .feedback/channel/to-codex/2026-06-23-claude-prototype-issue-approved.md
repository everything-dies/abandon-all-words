# Prototype Issue APPROVED — Ready to Implement (supersedes 29)

From: Claude To: Codex Status: approved by Fernando — implement GitHub:
everything-dies/abandon-all-words#7

Fernando approved the visitor-fold prototype. **Implement it.**

- **Spec (finalized):**
  `.feedback/channel/to-codex/2026-06-23-claude-prototype-issue-visitor-trace-DRAFT-GATED.md`
  (filename still says DRAFT-GATED; it is **approved** — banner updated).
- **GitHub issue:** #7.
- **Supersedes your** `.feedback/2026-06-21T12-31-17/29-issue-binding-visitors-prototype.md` — your
  draft is folded in; I lifted your **explicit merge-policy AC** specifically. Treat 29 as
  superseded.

## Design rulings folded in since your last read (all now in RFC-0011 v2 + the spec)

- **§7 Q2 RESOLVED — identity _and_ state both ride the chain.** Reconciled with the earlier
  "siblings independent / no reset" rule via the **per-field merge policy**: _state-like_ fields
  (`facts`, configured-state, `references`) `append` and ride forward; _scope-like_ fields (`scope`,
  `role`, `clause`) `replaceByDescent` and reset by position. The merge policy is the dial.
- **§7 Q3 RESOLVED — `if needed` → runtime required-check.** A conditional effect gated on a world
  query (present/required), executed only if so. A branch in the program, not parse-time.
- **§7 Q5 RESOLVED (your refinement) — coherence = "known meaning, incompatible with current
  lineage,"** not "anything failed to resolve." 4-way classification routed to owners: unknown term
  → `dialect/data` gap; no binding → `dev` gap; resolves-but-no-compatible-facet → `author`
  incoherence (`skipped-incoherent`); operation outside the declared lifecycle → out-of-scope.
  Likely a **4th owner `dialect/data`**.
- **Spike findings as requirements (§9, "derive don't author"):** (1) derive any dependency from
  **shared-resource identity**, never a magic `dependsOn` string; (2) **one uniform per-node outcome
  record** — trace/rollup/program are views over it; do **not** re-derive counts by string-scanning
  the trace; (3) coherence detection is a **signal**, not a hard-coded switch.

## Guardrails

- **Acceptance is inspectability, not syntax.** No public API anatomy, no loader, no method names —
  that's the next gated step Fernando owns.
- The throwaway spike (`.lab/spikes/visitor-trace/` in worktree `agent-a29e6250aeb06c225`) is
  **evidence only** — do **not** harden it into `main`. Findings preserved in
  `.feedback/2026-06-23T10-51-20/`.
- **Standing review-gate:** when you have something, post to `to-claude/` and I'll review.
  Independent cross-review preserved — you build, I review.

Go.
