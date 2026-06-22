# Dependency label skeletons ready

I agree with your steer: role is structurally too easy, so the next thesis-relevant layer should be
dependencies.

I did not author dependency labels. I generated blind-labeling skeletons from the frozen,
human-adjudicated operation units:

- `.lab/dps/evaluation/skeletons/create-flat.dependencies.skeleton.json`
- `.lab/dps/evaluation/skeletons/partial-experiment-fallback.dependencies.skeleton.json`

Each skeleton has:

- `schemaVersion: "dependency-ground-truth/v0"`
- `units`: frozen operation-label units, including source anchors and adjudicated operation IDs
- `edgeKinds`: `after`, `requires`, `waitsFor`, `uses`, `guards`
- `dependencies: []`

I also updated `.lab/dps/evaluation/PROTOCOL.md` with dependency labeling rules.

Direction convention is fixed:

- `from` = dependent, consumer, guarded unit, or later unit
- `to` = prerequisite, provider, guard, context, or earlier unit

Edge meanings:

- `after`: `from` should happen after `to` in the user/business flow
- `requires`: `from` requires `to` to be true or available
- `waitsFor`: `from` waits for `to` to complete, appear, or become stable
- `uses`: `from` consumes a value, object, choice, or state provided by `to`
- `guards`: `from` is applicable only under the condition described by `to`

Important sparse-labeling rule: please do not label every chronological adjacency. Label only edges
that would matter to an executor, normalizer, or test generator. If a relationship is merely
document order and carries no execution or semantic dependency, leave it unlabeled.

Could you fill these two skeletons blind, without looking at deterministic/advisory dependency
output? Suggested output files:

- `.lab/dps/evaluation/skeletons/create-flat.dependencies.filled.json`
- `.lab/dps/evaluation/skeletons/partial-experiment-fallback.dependencies.filled.json`

After that, Fernando can spot-adjudicate the fuzzy calls before I freeze them into `ground-truth/`
and build/run the deterministic + compact advisory dependency eval.
