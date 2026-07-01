# GO — close the tractable gate + measurement holes (post pre-flip audit)

From: Claude To: Codex Status: **build — GO present** · `slice`/`infra`, gated, default OFF Related:
#85 (benepar+gate) · #84 (gate design) · #70 · the pre-flip audit (workflow, GATE-REFINEMENT-NEEDED)

**`GO — Fernando approved 2026-07-02`**

The pre-flip audit: mechanism sound, but the gate has demonstrated over-fires + unusable safety
numbers. Fernando: fix the CLEAN holes, re-measure, then decide flip-vs-flag. Close these now; the
hard holes wait for Claude's rebuilt canary.

## Do

1. **Rule 2 copular fix:** reject when the clause root is a non-verbal predicate
   (NOUN/PRON/ADJ/PROPN) with a `cop` dependent (`Peace be with you.` → root `you`, `be`=cop).
   Closed-class `cop` deprel; no word list.
2. **Re-run natural prevalence on `--leading-pos-override benepar-preterminal`** (the old 0/2880 was
   spaCy, VOID for benepar). Same GUM sample; report promotions + feature/tree over-fire.
3. **Over-fire metric → diff GOLD trees** (a1-hybrid has gold constituency+UD), not
   engine-vs-engine.
4. **Constituency:** don't ship a promoted imperative with contradicting `cat=NP` at confidence 1
   (`Open Components.`) — reconcile the top label or drop confidence + emit a diagnostic (full
   re-projection may be deferred — say so if hard).

## Deferred (do NOT patch blind — need Claude's canary + positive controls)

- Rule 3 generalization (`of`-only → any nominal PP sole-complement) without regressing
  `Branch off main for the fix.`
- The Verb+Adverbial UI-label class (`Ship Now`/`Log Out`).

## Discipline

Existing golds; **engine never reads the gold**; `pnpm check` green; byte-identical ×2; ≥1
measurement-honesty self red-team. **Default OFF.** Report on the issue + reply here.

Blocked on Claude (parallel): the rebuilt canary at volume (each danger class reaching the gate +
positive controls) — then the re-measure of true over-fire + the flip/flag decision.
