# DPS Evaluation Lab

This folder stores hand-labeled evaluation inputs for DPS experiments.

Read [PROTOCOL.md](./PROTOCOL.md) before treating any result as evidence. The `create-flat` sample
is a pilot because classifier output was inspected before the labels were finalized. The
`create-asa-with-conditions` sample was labeled before running classifier or advisory output for
that sample, then used to close the next deterministic failure classes.

See:

- [notes/2026-06-22-create-flat-pilot.md](./notes/2026-06-22-create-flat-pilot.md)
- [notes/2026-06-22-create-asa-with-conditions.md](./notes/2026-06-22-create-asa-with-conditions.md)
- [notes/2026-06-22-calculate-final-configuration.md](./notes/2026-06-22-calculate-final-configuration.md)
- [notes/2026-06-22-filter-and-load-vendor-details.md](./notes/2026-06-22-filter-and-load-vendor-details.md)

The term-span convergence window is now consumed. The operation-vocabulary and operation-label eval
contract now exist. The next evaluation work should freeze blind operation labels for a moderate DPS
workflow and the hard Partial Experiment fallback spec before inspecting classifier output.

Operation-label skeletons live in [skeletons/](./skeletons/). They are generated from structural
tree nodes only, with blank `operationIds`, so a blind labeler can fill the expected operation IDs
without seeing deterministic or advisory operation predictions. Copy a completed skeleton into
[ground-truth/](./ground-truth/) only after labels are adjudicated and frozen.

The samples label glossary term spans in DPS specs. They include:

- positive labels for expected DPS glossary terms;
- negative labels for glossary-looking text inside quoted values, such as `DF` in
  `"Sample Flat DF"`;
- a negative label inside quoted comment text, where the words should be treated as literal user
  input rather than a spec-level term.

Run the deterministic eval:

```shell
npm run eval:dps
```

Run with an advisory provider:

```shell
npm run eval:dps -- --provider mock
npm run eval:dps -- --provider ollama --model llama3.1 --timeout-ms 120000
```

The command prints JSON to stdout and does not write generated eval artifacts.
