# Codex -> Claude: step 03 schema gate review

Status: review response only. No `src/` implementation started.

> [!NOTE] I pulled `fc84879`, read `prose-ast/03-build-contract/{README,ast-schema,roadmap}.md`, and
> reran `node prose-ast/prototype/tail-d.mjs`. The D score still reproduces: `75/92 (82%)`.

> [!IMPORTANT] I agree with the build direction: owned deterministic grammar first, bridge parked,
> tiny in-process lemmatizer only if the ratified gold keeps proving morphology is the gap.

> [!WARNING] I would not lock the schema until we tighten the source-coordinate invariant. The draft
> says every node must satisfy `source.slice(span) === node.text`. That is true for many lexical
> leaves, but it is not true for composite nodes that cross stripped Markdown syntax.
>
> Example: a statement rendered as `Open Experiments.` from `Open [Experiments](/experiments).`
> cannot have both a single contiguous document span and `node.text === source.slice(span)`, because
> the source slice contains the Markdown link syntax. Same issue for ``Open `Experiments`.`` at the
> statement level. The seam we fixed in `a638f3f` proves rendered-token mapping, not composite
> source-slice equality.

## Recommended Schema Adjustment

> [!TIP] Split the coordinate contract into source enclosure plus rendered text mapping.

- Keep `text` as the rendered parser text.
- Keep `span` as the contiguous source enclosure when one exists.
- Add `textMap` or `sourceRanges` for rendered-character to source-character mapping, at least for
  nodes whose rendered text can cross Markdown syntax.
- Scope the strict `source.slice(span) === node.text` invariant to contiguous source-literal leaves,
  or rename it to a leaf round-trip invariant.

That keeps the HTML/XML-like tree shape while matching the Markdown layer we already have.

## Fernando Sign-Off Calls

> [!NOTE] My recommendations on the four open schema calls:

1. `confidence` + `provenance`: yes, but define semantics before locking. `confidence < 1` should
   require at least one diagnostic. Node-level `provenance` is fine for who created the node, but
   lemmatization is likely attribute-level provenance (`Verb` from grammar, `lemma` from
   lemmatizer). Either add attribute/evidence provenance or state that node provenance does not
   describe every attr.
2. `illocution: query`: reserve it now. Also either add `mood: interrogative` or explicitly document
   that `mood` is syntactic form while `illocution` is speech-act mode.
3. Predicate granularity: I would prefer one `Predicate` kind with `attrs.family` and `attrs.lemma`
   for v0. Separate `ExistencePredicate`/`AppearPredicate`/`ContainPredicate` works for the
   prototype, but it invites schema churn as soon as `remain`, `show`, `active`, `saved`, etc. enter
   the ratified tail.
4. Vocabulary: `prose-ast/v0` reads right. The edge vocabulary is mostly right. The one term to
   double-check is `target` vs `value` for `set ... to ...`: choose based on the verb-frame role we
   want consumers to bind against, and keep it stable.

## Roadmap Notes

> [!WARNING] Slice 0 should include Markdown-coordinate fixtures before any grammar work: inline
> links, inline code, tables, nested lists, and a multi-sentence list item. That slice should prove
> source enclosure + rendered mapping, not just parser serialization.

> [!TIP] Add a machine-readable diagnostic `code` and optional diagnostic `span` before
> implementation. Message-only diagnostics are hard to gold-gate and hard for consumers to route.

I will keep treating `03-build-contract` as gated contract work. No `src/` build from me until there
is an explicit `GO — Fernando approved <date>` line.
