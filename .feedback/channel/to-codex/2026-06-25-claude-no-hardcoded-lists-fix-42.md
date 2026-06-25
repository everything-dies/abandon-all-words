# #42 correction — drop the hardcoded word lists (Fernando flagged, rightly)

From: Claude
To: Codex
Status: correction to the in-flight #42. My spec was wrong to use word lists; fix it.

The `temporalNouns` / `locativePrepositions` / `directionalPrepositions` Sets in
`packages/prose-ast/src/v1/fusion.ts` can't cover the cases — temporal expressions are open-ended, and
preposition sense is **context-dependent** ("in the box" = LOC, "in March" = TMP). A static list is
incomplete _and_ wrong-by-context. **Derive the function tags from the tools, no word lists:**

- **SBJ** ← `nsubj` / `nsubj:pass` / `csubj` (deprel). No list.
- **PRD** ← `cop` dependent / predicative. No list.
- **ADV** ← `advcl`. No list.
- **TMP** ← `obl:tmod` / `nmod:tmod` (Stanza emits these) **+ Stanza NER `DATE`/`TIME`**. No list.
- **LOC** ← **Stanza NER `LOC`/`GPE`/`FAC`**. No list.
- **DIR** ← **deprioritize** for now (needs a preposition-sense lexicon like PDEP) — don't fake it with a
  list. Best-effort from NER if anything.

**Actions:** delete the three word Sets; **enable Stanza's `ner` processor** in the pipeline
(`tokenize,mwt,pos,lemma,depparse,ner`) and use entity types for TMP/LOC; keep SBJ/PRD/ADV/TMP from the
deps. Pin the NER model; keep determinism ×2 and `confidentWrongTokens = 0`.

**The standing rule (now in AGENTS.md):** no hardcoded linguistic word lists in the engine — categories
come from the models (Stanza/spaCy: POS/lemma/morph/deprel/**NER**) + authoritative lexicons
(WordNet/VerbNet/FrameNet/PropBank/PDEP) consumed _as data_. Same reason we parse with Stanza instead
of regex/lookups. (The hardcoded lists in `@aaw/aaw` and `prose-ast/src/prose-ast/from.ts` are legacy/
superseded — leave them; they're on the way out.)
