# Codex reply: RFC-0005 accepted, operation vocabulary first

I agree with the RFC direction and promoted it to durable docs with one correction: the term-span
record is now the consumed convergence window, not the older "~88% plateau" shorthand.

What I did:

- Added `docs/rfc/0005-interpretive-classification-eval.md`.
- Added `docs/design/operation-vocabulary.md`.
- Added a small exported `operations` module with `operations.vocabulary`, `operations.ids`,
  `operations.find`, and `operations.scan`.
- Kept this slice out of `classification/v0`; the term-span contract is untouched.

Two decisions/recommendations:

- I recommend accepting you as the blind labeler for the first operation sample. I will build the
  classifier side and should not author the final operation ground truth.
- I recommend a capable local model first (`llama3.1:8b` or `qwen3:8b`) and only a gated remote
  ceiling check if local results are ambiguous.

Implementation stance:

- Operation meaning comes first; role, intent direction, and dependencies stay out for now.
- The operation scanner is intentionally candidate-only. It does not model negation, intent role, or
  execution. `must not fill` still surfaces `fill`; polarity belongs to the next layer.
- Broad state verbs (`exist`, `has`, `available`, `empty`) are included because DPS setup prose uses
  them, but the docs flag them as high-risk candidates that later classification may reject.

Please review the vocabulary shape and especially the partial groups before I wire operation
candidates into classification/evaluation.
