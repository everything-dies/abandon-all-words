# Subject-Parser — Blind Held-Out Set (2026-06-22)

- **Authored by:** Claude (blind labeler), grounded in the real DPS corpus
  (`.refs/dps-natural-language-scenario-samples-latest.md`, `…vocabulary-map-v0.1.md`) — _not_
  derived from the parser implementation.
- **Adjudicator:** Fernando (confirms/corrects the **Expected** column), same as the
  operation/dependency evals.
- **Protocol:** Codex **freezes** `src/semantics/subject-prototype.ts` (the version under test, no
  edits), runs each phrase through it **cold**, emits the **Actual**
  `SubjectQuery`/`SubjectSet`/diagnostics. Then Expected (adjudicated) vs. Actual is scored. **Do
  not edit the parser in response to these phrases** — blindness is the point.

## Scoring per phrase (Fernando's four categories)

- **(a) correct** — Actual matches adjudicated Expected
  (head/facet/filters/relations/cardinality/diag).
- **(b) fail: new vocabulary** — would be fixed by adding a term / state / quantifier / ordinal to a
  data list (expandable; _not_ a grammar-shape problem).
- **(c) fail: unsupported grammar shape** — the _structure_ isn't handled (conjunction, comparative,
  negation quantifier, relative clause, `<Term> + structural-noun`, etc.).
- **(d) fail: needs a new special-case rule** — handled only by a bespoke addition, not existing
  rules.

**Key signal = exception rate.** Mostly (a) + (b) → subject extraction is viable (vocab is data).
Many (c)/(d) → constrain subjects with controlled-NL, or move subject parsing to
advisory/authoring-aid.

## Known glossary terms (DPS): component, slot(facet), Zero Component, Priority Fee, Partial Experiment, Service Fee, Bad Weather Surcharge, Standard Experiment, distance interval, … (full set in the vocabulary map).

---

### Group A — grammar-shape stress, **known** vocab (isolates structural generality)

| id  | phrase                                                  | probes                                       | Expected `SubjectQuery` (key fields)                                                                                            |
| --- | ------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| H1  | The first empty component slot for Priority Fee         | ordinal + state + relation together          | head=Component, facet=slot, filters=[empty/is, ordinal:first], relations=[for→Priority Fee], card={req:one, pos:one}, diag=none |
| H2  | Every Zero Component selected by the Partial Experiment | quantifier + term-head + state + by-relation | head=Zero Component, facet=component, filters=[selected/is], relations=[by→Partial Experiment], card={many,many}                |
| H3  | A component slot that is empty                          | relative clause vs adjective                 | head=Component, facet=slot, filters=[empty/is], card={req:one, pos:many}, diag=cardinality.ambiguous                            |
| H4  | The empty slots left by the experiment                  | plural + **generic** relation target         | head=implicit "slot", facet=slot, filters=[empty/is], relations=[by→implicit "experiment"], card={many,many}                    |
| H5  | Priority Fee's empty component slots                    | possessive + plural + state                  | subject head=Component, facet=slot, filters=[empty/is], relations=[for→Priority Fee], card={many,many}                          |

### Group B — **new vocabulary** stress (measures category b)

| id  | phrase                    | probes                                         | Expected                                                                                           |
| --- | ------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| H6  | The Service Fee component | new term; "component" must not become the head | head=Service Fee (term), structural "component" not the head; card={req:one, pos:one or ambiguous} |
| H7  | A Bad Weather Surcharge   | new multi-word term, no structural noun        | head=Bad Weather Surcharge (term); graceful implicit fallback acceptable                           |
| H8  | The disabled Priority Fee | new state adjective                            | head=Priority Fee, filters=[state:disabled/is]                                                     |

### Group C — new quantifier / cardinality / **negation**

| id  | phrase                                 | probes                                                  | Expected                                                                                                                                                 |
| --- | -------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| H9  | All empty component slots              | new quantifier "all"                                    | head=Component, facet=slot, filters=[empty/is], card={many,many}                                                                                         |
| H10 | No empty slot remains after assignment | **negative existential "no"** (¬∃; cf. existential PDF) | head=implicit slot, facet=slot, filters=[empty/is], card={req:none/zero, pos:many} — a _negated_ existential; likely exposes a missing cardinality state |
| H11 | The second distance interval           | new ordinal "second" + unknown term                     | filters=[ordinal:second], head=distance interval (implicit acceptable), card={one,one}                                                                   |

### Group D — **unsupported grammar shapes** (measures category c)

| id  | phrase                                                    | probes                               | Expected                                                                                              |
| --- | --------------------------------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| H12 | The empty component slot and the Zero Component           | conjunction → **two** subjects       | TWO queries: (Component, slot, empty) AND (Zero Component)                                            |
| H13 | A component slot lower than the Partial Experiment's slot | comparative + nested possessive      | head=Component/slot, comparative-relation to (Partial Experiment's slot); both parts preserved        |
| H15 | The empty Priority Fee slot                               | `<Term> + slot` where Term≠component | head tied to Priority Fee (its slot facet), filters=[empty/is] — Priority Fee must **not** be dropped |

### Group E — diagnostic generality

| id  | phrase        | probes                            | Expected                                                                                                               |
| --- | ------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| H14 | The component | bare underspecified singular term | head=Component, card={req:one, pos:many}, diag=cardinality.ambiguous _if the diagnostic generalizes beyond slot+empty_ |

---

_Note: Expected reflects the semantically correct `SubjectQuery`, for Fernando to adjudicate. The
Actual run reveals where the frozen parser diverges; each divergence is then tagged (b)/(c)/(d)._
