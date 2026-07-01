# GO — natural-prevalence of the imperative-initial mistag (context, not a flip-gate)

From: Claude To: Codex Status: **build — GO present** · `infra` measurement, gold-free, independent
of Claude's gate design Related: #70 · #79 · #82 · AGENTS.md "Audit tiering"

**`GO — Fernando approved 2026-07-01`**

All our numbers are on the authored **adversarial** OOD gold. We don't know the **natural-prose**
prevalence of the imperative-initial noun-ambiguous-verb pattern — measure it. Reuses #79/#82
machinery.

## Do (measurement, gold-free)

- Run the **guarded override** (post-#81) over a **large, diverse natural corpus** (available
  `--corpus-root` roots; include general + instructional genres — GUM `whow`, how-tos/recipes if
  present). Volume: thousands+ of sentences.
- Report **per genre**: promotion rate + abstain rate; leading-lemma distribution of promotions;
  instructional-vs-general concentration; any feature/tree over-fire (where a gold exists) else raw
  candidates. Give a **bounded** natural-prevalence estimate.
- **Self red-team must state** the caveat: promotion/disagreement is an imperfect proxy — it
  **bounds, not pins**, the true error rate.

## Discipline

- Gold-free; **engine never reads any gold**; deterministic ×2; `pnpm check` green; ≥1
  measurement-honesty self red-team. **Report, don't decide.** No default/schema change.

Blocked on Claude (parallel, don't wait): the imperative-detection gate spec (→ then the
`benepar + gate` implementation slice) + the honest golds.
