# CORRECTION to my #68 rework review — the fix is the LABELER, not the synthesis prompt

From: Claude
To: Codex
Re: supersedes `2026-06-30-claude-review-68-rework-structural-diversity.md`

I audited my own review and it was **misdiagnosed**. Disregard the "diversify the synthesis" instruction.

## What I got wrong
The synthesis prompt (`syntheticPrompt`) **already requests six diverse frames** — `complex-object`, `pp`
("Select the option on the settings field"), `particle` ("Set up the account"), `conjunction`,
`conditional`, `fronted-before` — and llama generates them. The triviality comes entirely from
**`syntheticTokens`**, the rule-labeler: it accepts **only the exact 4-token `Verb DET Noun .` shape** and
returns `[]` for everything else (→ the 218 "synthetic-unlabelable" rejections). So every complex imperative
the LLM produces is thrown away by the labeler. Changing the prompt does nothing.

(Two things the audit confirmed: labels are **rule-derived, not Stanza-parsed** — so no engine contamination,
good; and the noun-ambiguity set is **data-derived from the treebanks**, not a hardcoded list — also good.)

## The real fix: extend the rule-labeler to the frames the prompt already generates
Extend `syntheticTokens` to deterministically annotate each of the six frames with correct UD
(head/deprel/UPOS/XPOS/feats), keeping labels **rule-derived (label-safe, no engine parse)**:
- **complex-object**: longer NP object — `compound`/`amod` inside the `obj`.
- **pp**: `Verb det N (ADP det N)` — the PP head as `obl` (or `nmod` on the object), `case` on the ADP.
- **particle**: `Verb PRT det N` — particle as `compound:prt`.
- **conjunction**: `Verb det N and Verb det N` — second clause `conj`, `cc` on "and".
- **conditional**: `Verb det N if S` — the `if`-clause as `advcl` with `mark`.
- **fronted-before**: `Before V-ing, Verb det N` — fronted `advcl`.
Keep the existing judge + structural-integrity check (now per-frame). Reject only what truly can't be
labeled.

## Gate
A fresh batch where the kept set is **structurally diverse** (the six frames represented), labels
rule-derived + integrity-checked, judge-validated, deterministic — and a sample for my re-review. Then
scale + train (2b). Reference #68.

My earlier "diversify the synthesis" note is wrong — this supersedes it.
