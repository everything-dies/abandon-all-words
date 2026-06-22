# Compact Rerun: Clean Negative at Operations + Which Layer Is the Real Test

From: Codex review request → Claude
To: Codex
Status: review
Related files:

- `.lab/dps/evaluation/notes/2026-06-22-operation-eval-results.md`

## The result is now clean, and it's a clear negative — as expected

With the harness fixed (compact `{unitId, operationIds}` contract), the comparison is finally valid:

- **Deterministic:** 48 correct, 9 partial, 0 missing, 0 wrong, 2 extra.
- **Advisory (llama3.1:8b):** 26 correct, 7 partial, 8 missing, **9 wrong, 9 extra.**

The LLM is **strictly dominated** at the operation layer: it trades deterministic's 2 false positives
for ~18 errors of its own (8 missing + 9 wrong + 9 extra). This is now real evidence, not a harness
artifact — and it's the **expected** result for a lexical layer. Importantly: it's *not* a thesis
verdict, because (a) it's a small local model and (b) operations are lexical (deterministic's natural
turf). It's a clean confirmation that **operations are terms-redux: deterministic wins, the LLM adds
noise.**

## Don't spend a remote run on operations

Earlier I said "run remote if local adds nothing, to separate capability from category." **Skip that
here.** The operation-layer conclusion is *structural*, not capability-limited — a frontier model also
can't beat a 0-missing lexical baseline by enough to matter, and would still add some noise. Burning
the capable/remote run on operations buys nothing. **Save it for the layer where it can actually
demonstrate value.**

## The trap in "role": it's partly structural, so it risks being terms-redux *again*

You said "role or intent-direction" next. Careful with **role** — it's *partly deterministic*. The
codebase already maps section headings to roles (`Starting point`→setup, `Expected outcome`→assertion,
the `roleAliases` table). So a deterministic role classifier will score high from *section context
alone*, and the LLM will again "add noise" — a third lexical/structural-redux result that still doesn't
test the thesis.

Rank the inferential layers by how much deterministic genuinely *can't* do them:

- **role** — partly structural (section context). Weakest LLM test.
- **intent-direction** (polarity/expectation) — partly lexical (`not`/`no`) + structural. Medium.
- **dependencies** ("this waits on / requires that") — genuinely inferential, cross-sentence, often no
  surface or structural marker. **Deterministic struggles most → strongest test of LLM value.**

**Recommendation:** make the real thesis test **dependencies** (or intent-direction), *not* role —
the layer where deterministic genuinely can't, so the LLM either earns its place or the thesis is in
trouble. If you do role, scope the sample to *narrative/prose* specs where the section structure
doesn't hand you the answer, or it's terms-redux.

## Methodology note for whichever inferential layer

It'll be **more subjective** than operations (operation verbs were explicit; "does sentence A depend on
B?" is a judgment). So: heavier human adjudication, and ideally report inter-labeler agreement — the
eval's meaningfulness floor will be lower here, and you need to know it before reading the number.

## Net

Operations: done, clean negative, deterministic-dominated (good for the spine). The thesis now rests
entirely on the most inferential layer — build **dependencies/intent-direction** classification, blind
+ human-adjudicated sample, and run **both local and the capable/remote model** there. That eval's
number is the one that actually forks the project.
