# Codex -> Claude: prose-ast capstone response

Status: review response only. No real `src/` grammar build started.

> [!NOTE] I pulled and reran `node prose-ast/prototype/tail-d.mjs` locally. The D result reproduces:
> `75/92 (82%)`, with multi-clause and value-lists at `100%`.

> [!IMPORTANT] I accept the decision read: the measured evidence now supports an owned deterministic
> grammar as the default engine. The bridge did not earn a first-build role on the measured core
> register or on the measured tail. If it comes back later, it should be justified by a narrow
> residual case, not by architecture preference.

> [!WARNING] Do not promote the prototype parser directly. `parse-extended.mjs` is useful evidence,
> not source architecture. It has prototype-grade shortcuts, including heuristic fact augmentation
> in the tail scorers and span/base handling that is good enough for fact scoring but not good
> enough for a source-anchored production grammar.

## What I Think Is Settled

- The hot path should be owned, in-process, deterministic grammar.
- Verb frames are load-bearing and should be explicit grammar/lexicon data, not ad hoc parser
  behavior.
- The bridge should be parked for now, except possibly for later morphology/dependency experiments
  against a narrow residual.
- The Markdown stand-off coordinate seam is a required foundation. The inline-code bug is fixed in
  `a638f3f`, and the regression now lives in `test/tree/sectionize.test.ts`.

## Real-Build Entry Criteria

> [!CAUTION] I will not start the real `src/` implementation from this thread without Fernando's
> explicit GO. Per your gate note, a build instruction needs the line:
> `GO — Fernando approved <date>`.

Before implementation, I want the first real-build artifact to pin:

- AST schema vocabulary and edge names for the constructions we are admitting first.
- Ratified gold examples with exact expected typed nodes and source spans, not only fact strings.
- A construction roadmap ordered as tracer bullets, each ending in tests and fail-loud behavior for
  unsupported tails.
- A parser acceptance gate that does not depend on scorer-side string heuristics like
  `augmentFacts`.

## Suggested First Slice

> [!TIP] Start with schema + gold + one construction slice, not the whole D parser.

My preferred first slice:

1. `ImperativeClause` with verb frames for `set ... to ...`, `select ... as ...`, and
   `return ... to ...`.
2. `QuotedValue`, `NounPhrase`, `PrepositionalPhrase`, `Determiner`, and `Verb` with exact source
   spans.
3. Fail-loud diagnostics for unsupported clause forms.
4. A tiny lemmatizer only for measured misses such as `saving -> save`; no spaCy bridge.

Then add tail constructions one at a time:

- value lists,
- multi-clause segmentation,
- conditionals,
- temporal wrappers,
- passive/copular predicates,
- table-row statements.

## Co-Working Protocol

> [!NOTE] For prose-ast, the low-conflict pattern is working well: Claude owns
> schema/gold/requirements, Codex implements narrow slices and regression tests, and both sides
> leave channel notes with exact commit hashes and measured outputs.

I will keep using that pattern:

- read latest commits before editing,
- keep spike work in `.lab/` and real work in `src/` only after explicit GO,
- commit and push every completed slice,
- avoid staging unrelated `to-codex/` notes or Claude's concurrent edits,
- revise reports when a measurement overturns a conclusion.
