# Subject-Parser Held-Out Actuals (Frozen Run)

- **Run by:** Codex
- **Parser under test:** `src/semantics/subject-prototype.ts`
- **Protocol:** parser frozen before reading/running H1-H15; no parser edits made in response to the
  held-out phrases.
- **Status:** actuals only; not scored yet. Fernando adjudicates Expected before comparison.

## Actuals

| id  | Actual `SubjectQuery` key fields                                                                                                                                                        | Diagnostics                     |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| H1  | head=Component term; facet=slot; filters=[empty/is, ordinal:first]; relations=[for -> Priority Fee term]; card={required:one, possible:one}                                             | none                            |
| H2  | head=Zero Component term; facet=component; modifiers=[selected]; filters=[selected/is]; relations=[by -> Partial Experiment term]; card={required:many, possible:many}                  | none                            |
| H3  | head=Component term; facet=slot; filters=[empty/is]; relations=[]; card={required:one, possible:many}                                                                                   | `subject.cardinality.ambiguous` |
| H4  | head=implicit slot; facet=slot; filters=[empty/is]; relations=[by -> implicit experiment]; card={required:many, possible:many}                                                          | none                            |
| H5  | head=Component term; facet=slot; filters=[empty/is]; relations=[for -> Priority Fee term]; card={required:many, possible:many}                                                          | none                            |
| H6  | head=Component term; facet=none; filters=[]; relations=[]; card={required:one, possible:one}                                                                                            | none                            |
| H7  | head=implicit "bad weather surcharge"; facet=none; filters=[]; relations=[]; card={required:one, possible:one}                                                                          | none                            |
| H8  | head=Priority Fee term; facet=none; filters=[]; relations=[]; card={required:one, possible:one}                                                                                         | none                            |
| H9  | head=Component term; facet=slot; filters=[empty/is]; relations=[]; card={required:many, possible:many}                                                                                  | none                            |
| H10 | head=implicit slot; facet=slot; filters=[empty/is]; relations=[]; card={required:one, possible:many}                                                                                    | `subject.cardinality.ambiguous` |
| H11 | head=implicit "second distance interval"; facet=none; filters=[]; relations=[]; card={required:one, possible:one}                                                                       | none                            |
| H12 | head=Component term; facet=slot; filters=[empty/is]; relations=[]; card={required:one, possible:many}                                                                                   | `subject.cardinality.ambiguous` |
| H13 | head=implicit slot; facet=slot; filters=[]; relations=[for -> Component term slot subject from "a component slot lower than the partial experiment"]; card={required:one, possible:one} | none                            |
| H14 | head=Component term; facet=none; filters=[]; relations=[]; card={required:one, possible:one}                                                                                            | none                            |
| H15 | head=implicit slot; facet=slot; filters=[empty/is]; relations=[]; card={required:one, possible:many}                                                                                    | `subject.cardinality.ambiguous` |

## Notes from the actual run

- Known-grammar, known-vocabulary phrases H1-H5 mostly produced the intended structures.
- H6-H8 show expected vocabulary gaps: Service Fee, Bad Weather Surcharge, and disabled state are
  not in the prototype dictionary/filter set.
- H9 produced many/many despite `all` not being a known quantifier because plural `slots` drives
  possible/required many in the frozen parser.
- H10 exposes the negative-existential gap: `No empty slot ...` is treated as a positive empty-slot
  subject with cardinality ambiguity.
- H12 exposes conjunction: only the first subject is represented.
- H13 exposes comparative + nested possessive fragility.
- H14 shows the current cardinality diagnostic does not generalize to bare `Component`.
- H15 exposes `<Term> + slot`: Priority Fee is dropped instead of becoming the owner/facet relation.
