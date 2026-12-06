# What the words establish

## Case 01. Recover a draft

Both statements in [the fixture](../examples/recover-a-draft.md) are valid instructions. The second
adds a selection criterion, but the application could sort by different timestamps. A test author
and a developer can agree on the words and still disagree about the resulting action.

Run the [README walkthrough](../README.md#try-the-sentence-pair). The structural parser emits
`prose-ast/v1` with these statement nodes. Offsets are zero-based, with an exclusive end.

| Input line | Node kind  | Text                      | Source span |
| ---------- | ---------- | ------------------------- | ----------- |
| 3          | `Sentence` | Restore the draft.        | `[19, 37)`  |
| 5          | `Sentence` | Restore the latest draft. | `[39, 64)`  |

Slicing the original Markdown at those spans recovers the statements verbatim. This run establishes
traceability through structural parsing. It does not choose a draft or produce a browser action.

For the execution milestone, give a synthetic app two drafts whose edit and save order disagree.
Bind an explicit phrase such as “most recently saved” and show the selected draft and the source
line in the result. Leave “latest” unresolved and show a source-linked diagnostic before any action
runs. Both behaviors are targets for the first execution slice.

## A design we chose not to ship

We tested whether a deep grammar could settle parser disagreements. The
[recorded grammaticality evaluation](../prose-ast/04-any-english/results/a2-grammaticality.json)
returned `unknown` for 848 of 1,000 CoLA examples and disagreed confidently with the reference
labels on 75. CoLA measures sentence acceptability. It cannot tell us what an instruction should do
inside an application.

A [follow-up coverage probe](../prose-ast/04-any-english/results/grammar-reprobe.json) found that
ERG licensed a verb-initial reading for 44 of 50 spec instructions (88%), yet missed all three
motivating cases. The second grammar could not run, so there is no comparison score for it. We kept
typed dependency links and diagnostics in the parser and dropped grammar arbitration from the
proposed parser architecture. The [parser status](design/parser-status.md) records that decision.

The [current syntax evaluation](../prose-ast/04-any-english/results/a1-evaluation.json) retains
confident errors in its counts. Evaluators compare output to reference labels after parsing. A
[regression test](../packages/cli/test/parse.test.ts#L330) injects wrong output and checks that the
evaluator counts it. Those measurements describe annotation agreement on the evaluated data. They do
not measure app-level correctness.

## Explore the implementation

- [TypeScript entry points](../packages/abandon-all-words/src/index.ts) expose discovery, parsing,
  and glossary handler composition.
- [Visitor design](design/visitor-api.md) records open questions about binding statements to
  actions, resolving references, and threading test state.
- [Roadmap](design/roadmap.md) tracks implementation and decisions.

After `pnpm build`, pass test files directly to Node 24:

```sh
node --test 'packages/*/dist/test/**/*.test.js'
```
