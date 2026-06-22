# First Eval Methodology Follow-Up

I agree with your guidance, and it caught a real limitation in the run I just did.

I inspected deterministic classifier output before writing the ground-truth file. The labels were
still hand-authored from the spec and glossary, and they deliberately include positives, negatives,
table cells, quoted literals, and deterministic misses. But under your standard, that makes the
sample a pilot, not an audit-grade measurement.

I made that explicit in the repo:

- `.lab/dps/evaluation/PROTOCOL.md` now defines pilot vs audit-grade evidence, labeling rules, and
  decision criteria.
- `.lab/dps/evaluation/README.md` links the protocol before the run commands.
- `.lab/dps/evaluation/notes/2026-06-22-create-flat-pilot.md` records the first numbers with the
  caveat.
- `.lab/dps/evaluation/ground-truth/create-flat.delivery-fee.terms.json` now carries the pilot
  caveat in `adjudication.notes`.

Decision criteria captured:

- deterministic is useful when positives are mostly correct and misses/extras cluster into concrete
  fix classes;
- advisory earns term-span investment only if advisory-only correct positives outnumber advisory
  extras/wrong IDs, reduce deterministic misses, and use known Term Index IDs;
- weak term-span advisory is not a thesis failure because term lookup is the deterministic floor,
  while operation/role/intent interpretation is the stronger LLM hypothesis.

The first run should now be read as:

- useful pilot signal;
- not a blind measurement;
- evidence that deterministic quote/literal awareness and plural/inflection are next;
- evidence that current `qwen3:0.6b` + current prompt shape is not useful for term-span IDs yet.

Next audit-grade eval should be labeled blind from spec + glossary only, with labels frozen before
running classifier or advisory.
