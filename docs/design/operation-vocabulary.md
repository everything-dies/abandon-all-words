# Operation Vocabulary

Status: Provisional v0

The operation vocabulary is the first closed label space for interpretive classification. It names
what a source statement appears to do before later stages decide whether that meaning becomes setup,
action, assertion, wait, dependency, or unsupported intent.

Operation labels are not accepted execution. They are source-backed candidate meanings, parallel to
term spans:

- `open`, `choose`, `create`, and `save` describe visible workflow actions.
- `resolve`, `provide`, `fill`, `preserve`, `apply`, `override`, and `fallback` describe DPS domain
  behavior.
- `appear`, `contain`, `show`, `succeed`, `fail`, and `reject` describe expected outcomes.
- `exist`, `be-active`, `be-inactive`, `be-available`, `be-empty`, and `remain` describe source
  state.

The current exported vocabulary lives in `src/operations/vocabulary.ts` and is intentionally
provisional. It is closed enough to label and score the first interpretive eval, but it should be
changed when blind labels prove that an operation is missing, too broad, or semantically wrong.

## Scoring Contract

Ground truth operation labels should use operation IDs from this vocabulary. A label may contain
more than one operation when a single source span intentionally carries multiple verbs. A negative
label uses an empty operation list when the source looks verb-like but should not be treated as an
operation candidate.

The eval should score deterministic and advisory candidates against the same closed IDs. Advisory
output outside the valid operation ID set is diagnostic-only, not model credit.

## Partial Groups

Some operations are close enough to count as partial matches when the source meaning is fuzzy. The
vocabulary stores this as `partialGroup`, not as a synonym rewrite. Groups must be near-synonyms
only; polarity or direction opposites must not share a group.

- `display`: `appear`, `contain`, `show`
- `navigation`: `choose`, `open`
- `negative-outcome`: `fail`, `reject`
- `ordering`: `move`, `order`, `reorder`
- `replacement`: `override`, `replace`
- `input-entry`: `fill`, `write`
- `file-import`: `import`, `upload`
- `derive`: `calculate`, `resolve`

Partial scoring should be explicit in eval output. It should not silently convert one operation into
another. `succeed` and `fail`, `check` and `uncheck`, and `preserve` and `replace` are scored
exactly, not as partial matches.

## Labeling Conventions

The first operation ground truth should use these conventions:

- State predicates label the state verb only. `There is no Delivery Fee component` labels `exist`;
  polarity is a later intent-direction dimension.
- A single statement may carry several operation labels when several operations are present.
- `fallback` and `override` are operation labels in this slice; relationship/dependency meaning is
  evaluated later.
- Verb-shaped quoted literals or values that should not be operation candidates use an empty
  `operationIds` list.

## Known Risks

Broad state words are risky. `exist`, `be-active`, `be-inactive`, `be-available`, `be-empty`, and
`has`-style matches often need section role, term role, and sentence shape before they are useful.
The scanner may surface them as candidates, but a later classifier should be allowed to reject them.

`import` is reserved in v0 because the broader authoring vocabulary names import flows, but the
current DPS sample corpus only exercises upload and download directly. It should not become an
execution binding without a concrete spec.

Negation is not part of the operation ID. `must not fill`, `does not replace`, and `there is no`
need separate intent-direction or polarity metadata. The operation candidate remains `fill`,
`replace`, or `exist`.

Operation vocabulary is not a UI binding registry. `save` does not mean a Playwright click until a
consumer-owned handler accepts an intent and maps it to a page, selector, endpoint, or fixture.
