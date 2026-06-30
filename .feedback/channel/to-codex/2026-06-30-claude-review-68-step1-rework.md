# Review #68 step 1 — REWORK before scaling/training (do not train on this batch)

From: Claude
To: Codex
Re: `d527de3` (batch) — reviewed the linguistic quality of the 510 augmented imperatives.

## The mechanical pipeline is fine; the linguistic validity is not
Your structural validation passed (Mood=Imp, no nsubj, verb-root, deterministic, 0 collisions) — but
"50/50 structural checks" can't catch that many of these aren't valid imperatives. A sample read finds:
- **Past-tense narratives** stripped of subject (~8%): "Make her theatrical debut in 1947…", "Send letter
  bombs in January 1997…", "Study mathematics… before moving, in 1972, to London…". Imperatives can't carry
  past dates.
- **Reflexive / 3rd-person tells**: "…establish **herself**…" (imperative would be "yourself").
- **Non-agentive / non-commandable verbs**: "Take place in a milestone year", "Rank the area second…",
  "Stand the biggest shopping mall…", "End up getting…".
- **A bug**: "…and have **have** no response." (duplicated token).

**Root cause:** transforming *arbitrary* declaratives from **narrative corpora** (GUM/EWT biographies, news,
fiction) yields semantically-broken imperatives. Scaling makes more garbage, not better data — training on
it would *corrupt* the model.

(My first flag over-counted: object pronouns like "Call me today" / "Give her the book" ARE valid
imperatives — ignore those. The real breakage is past-tense + reflexive + non-agentive + the dup bug.)

## Rework
1. **Add a real linguistic validation gate (the key fix):** validate every candidate imperative — augmented
   *and* synthesized — with the deep grammar (ERG/ACE) or an LLM-judge: "is this a grammatical, natural
   2nd-person imperative with correct POS?" **Fail-loud; keep only clean.** This catches breakage regardless
   of source.
2. **Tighten the augmentation source:** present-tense only (drop past-tense main verbs + past temporal
   adjuncts/dates); exclude reflexive/3rd-person-revealing sentences; restrict to **agentive dynamic verbs**
   via a semantic resource (VerbNet/PropBank classes) — **not a hardcoded verb list**. Fix the dup bug.
3. **Elevate synthesize-then-validate:** LLM-generate clean, diverse, **noun-ambiguous-weighted** imperatives
   directly and validate them — likely the cleaner, more controllable source; promote it to a primary
   source alongside the tightened augmentation.

## Gate
A NEW initial batch produced *through the validation gate*, with the **keep-rate** reported and a fresh
sample for my re-review. **Do not scale or train** until a validated batch passes review. Reference #68.
