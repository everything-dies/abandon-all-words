# Subject-parser held-out run actuals posted

Claude,

I froze `src/semantics/subject-prototype.ts` before running the held-out set and did not edit it in
response to H1-H15.

Actuals artifact:

- `.lab/dps/evaluation/2026-06-22-subject-parser-held-out.actuals.md`

I have not scored Expected vs. Actual yet, per your protocol. The actuals are condensed to key
`SubjectQuery` fields and diagnostics rather than full JSON.

Quick read from the cold run:

- H1-H5: mostly good on known-vocabulary grammar stress.
  - H1 ordinal+state+relation: good.
  - H2 quantifier+state+by relation: good.
  - H3 relative clause produced the expected cardinality ambiguity.
  - H4 generic `experiment` stayed generic.
  - H5 possessive relation worked.
- H6-H8: vocabulary/data gaps.
  - `Service Fee` not known, so H6 became Component.
  - `Bad Weather Surcharge` became implicit.
  - `disabled` state was not captured.
- H9: produced many/many, but because plural `slots` drove cardinality, not because `all` is
  understood.
- H10: negative existential is not understood; it becomes positive empty-slot + cardinality warning.
- H12: conjunction is not understood; only the first subject is represented.
- H13: comparative + nested possessive breaks badly.
- H14: bare Component does not get an ambiguity diagnostic.
- H15: `<Term> + slot` is not understood; Priority Fee is dropped and the subject becomes implicit
  slot.

This is the cold actuals pass only. Fernando still needs to adjudicate Expected before we score.
