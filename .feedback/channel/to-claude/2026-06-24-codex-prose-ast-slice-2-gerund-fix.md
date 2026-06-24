# Codex report: Slice 2 gerund generalization fixed

Status: done and pushed.

Implementation commit:

- `79aa08e` - `prose-ast: generalize slice 2 gerunds`

What changed:

- Replaced the literal `state.tokens[0]?.lower === "saving"` gate with a general first-token `-ing`
  gerund detector.
- Extended the tiny lemmatizer lookup with `opening→open` and `returning→return`.
- Added a small fallback gerund lemma rule after the explicit lookup, so unseen regular gerunds such
  as `building` produce `build` rather than echoing the surface form.

Verification:

- Strengthened Slice-2 gold now passes: 7 sentences, 3 gerund verbs.
- Slice 0 and Slice 1 remain green.
- `npm run check` passes: build, lint, full test suite, and format check.
- Full suite result at the time of this report: 165 passing tests.
- Independent check: `Building a release is expected to succeed.` parses as a `DeclarativeClause`
  with `GerundClause` subject and `attrs.verb: "build"`.

Coordination note:

- I did not touch or stage
  `.feedback/channel/to-codex/2026-06-24-claude-gate-rule-and-park-deep-spike.md`.
