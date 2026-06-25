import assert from "node:assert/strict";
import test from "node:test";

import { analyze as controlFlow } from "@aaw/aaw/semantics/control-flow-prototype";
import { analyze as subjects } from "@aaw/aaw/semantics/subject-prototype";
import type { SubjectQuery } from "@aaw/aaw/semantics/subject-prototype";

type CanonicalSubjectQuery = {
  readonly head: SubjectQuery["head"];
  readonly facet?: SubjectQuery["facet"];
  readonly modifiers: SubjectQuery["modifiers"];
  readonly filters: SubjectQuery["filters"];
  readonly relations: readonly CanonicalSubjectRelation[];
  readonly cardinality: SubjectQuery["cardinality"];
};

type CanonicalSubjectRelation = {
  readonly kind: SubjectQuery["relations"][number]["kind"];
  readonly target: CanonicalSubjectQuery;
};

void test("subject parser converges adjective and reduced-relative empty-slot forms", () => {
  assert.deepEqual(
    canonicalSubject("Any empty component slot"),
    canonicalSubject("Any component slot left empty"),
  );
  assert.deepEqual(canonicalSubject("Any empty component slot"), {
    head: {
      kind: "term",
      termId: "glossary/core/component.md",
      text: "Component",
    },
    facet: "slot",
    modifiers: [],
    filters: [
      {
        kind: "state",
        state: "empty",
        polarity: "is",
      },
    ],
    relations: [],
    cardinality: {
      required: "many",
      possible: "many",
    },
  });
});

void test("subject parser converges for-relations and possessive relations", () => {
  assert.deepEqual(
    canonicalSubject("A Zero Component for Priority Fee"),
    canonicalSubject("Priority Fee's Zero Component"),
  );
  assert.deepEqual(canonicalSubject("A Zero Component for Priority Fee"), {
    head: {
      kind: "term",
      termId: "glossary/pricing-logic/zero-component.md",
      text: "Zero Component",
    },
    facet: "component",
    modifiers: [],
    filters: [],
    relations: [
      {
        kind: "for",
        target: {
          head: {
            kind: "term",
            termId: "glossary/components/priority-fee.md",
            text: "Priority Fee",
          },
          modifiers: [],
          filters: [],
          relations: [],
          cardinality: {
            required: "one",
            possible: "one",
          },
        },
      },
    ],
    cardinality: {
      required: "one",
      possible: "one",
    },
  });
});

void test("subject parser normalizes quantified and bare-plural slot subjects", () => {
  assert.deepEqual(canonicalSubject("Every component slot left empty by the Partial Experiment"), {
    head: {
      kind: "term",
      termId: "glossary/core/component.md",
      text: "Component",
    },
    facet: "slot",
    modifiers: [],
    filters: [
      {
        kind: "state",
        state: "empty",
        polarity: "is",
      },
    ],
    relations: [
      {
        kind: "by",
        target: {
          head: {
            kind: "term",
            termId: "glossary/assignments/partial-experiment.md",
            text: "Partial Experiment",
          },
          modifiers: [],
          filters: [],
          relations: [],
          cardinality: {
            required: "one",
            possible: "one",
          },
        },
      },
    ],
    cardinality: {
      required: "many",
      possible: "many",
    },
  });
  assert.deepEqual(canonicalSubject("Slots left empty by the experiment"), {
    head: {
      kind: "implicit",
      text: "slot",
    },
    facet: "slot",
    modifiers: [],
    filters: [
      {
        kind: "state",
        state: "empty",
        polarity: "is",
      },
    ],
    relations: [
      {
        kind: "by",
        target: {
          head: {
            kind: "term",
            termId: "glossary/assignments/experiment.md",
            text: "Experiment",
          },
          modifiers: [],
          filters: [],
          relations: [],
          cardinality: {
            required: "one",
            possible: "one",
          },
        },
      },
    ],
    cardinality: {
      required: "many",
      possible: "many",
    },
  });
});

void test("subject parser keeps ordinal cardinality precise without ambiguity diagnostics", () => {
  const artifact = subjects({ text: "The first empty component slot" });

  assert.deepEqual(canonical(artifact.queries[0]), {
    head: {
      kind: "term",
      termId: "glossary/core/component.md",
      text: "Component",
    },
    facet: "slot",
    modifiers: [],
    filters: [
      {
        kind: "state",
        state: "empty",
        polarity: "is",
      },
      {
        kind: "ordinal",
        value: "first",
      },
    ],
    relations: [],
    cardinality: {
      required: "one",
      possible: "one",
    },
  });
  assert.deepEqual(artifact.diagnostics, []);
});

void test("subject parser keeps Zero Component distinct from negative empty-slot state", () => {
  assert.deepEqual(canonicalSubject("A Zero Component"), {
    head: {
      kind: "term",
      termId: "glossary/pricing-logic/zero-component.md",
      text: "Zero Component",
    },
    facet: "component",
    modifiers: [],
    filters: [],
    relations: [],
    cardinality: {
      required: "one",
      possible: "one",
    },
  });
  assert.deepEqual(canonicalSubject("not an empty slot"), {
    head: {
      kind: "implicit",
      text: "slot",
    },
    facet: "slot",
    modifiers: [],
    filters: [
      {
        kind: "state",
        state: "empty",
        polarity: "isNot",
      },
    ],
    relations: [],
    cardinality: {
      required: "one",
      possible: "one",
    },
  });
});

void test("subject parser fails loud for unsupported structural subject forms", () => {
  const cases = [
    {
      text: "No empty slot remains after assignment",
      code: "subject.negation.unsupported",
    },
    {
      text: "The empty component slot and the Zero Component",
      code: "subject.conjunction.unsupported",
    },
    {
      text: "The component slot lower than the Partial Experiment slot",
      code: "subject.comparative.unsupported",
    },
    {
      text: "The empty Priority Fee slot",
      code: "subject.term_slot.unsupported",
    },
  ];
  const artifacts = cases.map((input) => subjects({ text: input.text }));

  assert.deepEqual(
    artifacts.map((artifact) => artifact.queries),
    cases.map(() => []),
  );
  assert.deepEqual(
    artifacts.map((artifact) => artifact.diagnostics.map((diagnostic) => diagnostic.code)),
    cases.map((input) => [input.code]),
  );
  assert.deepEqual(
    artifacts.map((artifact) => artifact.diagnostics.map((diagnostic) => diagnostic.severity)),
    cases.map(() => ["error"]),
  );
});

void test("subject parser surfaces cardinality diagnostics for under-specified slot subjects", () => {
  const artifact = subjects({ text: "The empty slot is filled by the lower assignment." });
  const [diagnostic] = artifact.diagnostics;

  assert.equal(diagnostic?.code, "subject.cardinality.ambiguous");
  assert.equal(
    diagnostic?.message,
    'Subject "The empty slot is filled by the lower assignment." may match more than one slot; add an ordinal, name, or quantifier.',
  );
});

void test("prototype lowers component-slot prose into SubjectQuery and SubjectSet", () => {
  const artifact = subjects({
    text: "Every component slot left empty by the Partial Experiment is filled by the next applicable lower assignment.",
  });

  assert.deepEqual(artifact.queries, [
    {
      id: "subject:0:108",
      text: "Every component slot left empty by the Partial Experiment is filled by the next applicable lower assignment.",
      head: {
        kind: "term",
        termId: "glossary/core/component.md",
        text: "Component",
      },
      facet: "slot",
      modifiers: [],
      filters: [
        {
          kind: "state",
          state: "empty",
          polarity: "is",
        },
      ],
      relations: [
        {
          kind: "by",
          target: {
            id: "subject:0:22",
            text: "the partial experiment",
            head: {
              kind: "term",
              termId: "glossary/assignments/partial-experiment.md",
              text: "Partial Experiment",
            },
            modifiers: [],
            filters: [],
            relations: [],
            cardinality: {
              required: "one",
              possible: "one",
            },
            span: {
              start: 0,
              end: 22,
              text: "the partial experiment",
            },
          },
        },
      ],
      cardinality: {
        required: "many",
        possible: "many",
      },
      span: {
        start: 0,
        end: 108,
        text: "Every component slot left empty by the Partial Experiment is filled by the next applicable lower assignment.",
      },
    },
  ]);
  assert.deepEqual(artifact.sets, [
    {
      queryId: "subject:0:108",
      cardinality: {
        required: "many",
        possible: "many",
      },
      status: "query",
      diagnostics: [],
    },
  ]);
  assert.deepEqual(artifact.diagnostics, []);
});

void test("prototype lowers controlled If-then prose into control-flow IR", () => {
  const artifact = controlFlow({
    text: "If the experiment leaves Delivery Fee empty, then the next applicable Automatic Scheme Assignment can provide that Delivery Fee.",
  });

  assert.deepEqual(artifact.nodes, [
    {
      id: "control:0:128",
      kind: "branch",
      operator: "ifThen",
      condition: {
        text: "the experiment leaves Delivery Fee empty",
        diagnostics: [],
        subject: {
          id: "subject:3:17",
          text: "the experiment",
          head: {
            kind: "term",
            termId: "glossary/assignments/experiment.md",
            text: "Experiment",
          },
          modifiers: [],
          filters: [],
          relations: [],
          cardinality: {
            required: "one",
            possible: "one",
          },
          span: {
            start: 3,
            end: 17,
            text: "the experiment",
          },
        },
        predicate: {
          operator: "transitive",
          verb: "leave",
          object: {
            id: "subject:25:37",
            text: "Delivery Fee",
            head: {
              kind: "term",
              termId: "glossary/components/delivery-fee.md",
              text: "Delivery Fee",
            },
            modifiers: [],
            filters: [],
            relations: [],
            cardinality: {
              required: "one",
              possible: "one",
            },
            span: {
              start: 25,
              end: 37,
              text: "Delivery Fee",
            },
          },
          complement: {
            operator: "state",
            polarity: "is",
            value: "empty",
          },
        },
        span: {
          start: 3,
          end: 43,
          text: "the experiment leaves Delivery Fee empty",
        },
      },
      consequent: {
        text: "the next applicable Automatic Scheme Assignment can provide that Delivery Fee",
        diagnostics: [],
        effect: {
          actor: {
            id: "subject:50:97",
            text: "the next applicable Automatic Scheme Assignment",
            head: {
              kind: "term",
              termId: "glossary/assignments/automatic-scheme-assignment.md",
              text: "Automatic Scheme Assignment",
            },
            modifiers: [],
            filters: [],
            relations: [],
            cardinality: {
              required: "one",
              possible: "one",
            },
            span: {
              start: 50,
              end: 97,
              text: "the next applicable Automatic Scheme Assignment",
            },
          },
          operation: "provide",
          object: {
            id: "subject:110:127",
            text: "that Delivery Fee",
            head: {
              kind: "term",
              termId: "glossary/components/delivery-fee.md",
              text: "Delivery Fee",
            },
            modifiers: [],
            filters: [],
            relations: [],
            cardinality: {
              required: "one",
              possible: "one",
            },
            span: {
              start: 110,
              end: 127,
              text: "that Delivery Fee",
            },
          },
          modality: "can",
          references: [
            {
              antecedent: "condition.predicate.object",
              antecedentId: "subject:25:37",
              kind: "anaphora",
              marker: "that",
              span: {
                start: 110,
                end: 127,
                text: "that Delivery Fee",
              },
              target: "object",
            },
          ],
        },
        span: {
          start: 50,
          end: 127,
          text: "the next applicable Automatic Scheme Assignment can provide that Delivery Fee",
        },
      },
      span: {
        start: 0,
        end: 128,
        text: "If the experiment leaves Delivery Fee empty, then the next applicable Automatic Scheme Assignment can provide that Delivery Fee.",
      },
    },
  ]);
  assert.deepEqual(artifact.diagnostics, []);
});

void test("prototype lowers controlled transitive If conditions through the subject parser", () => {
  const artifact = controlFlow({
    text: "If the experiment leaves Delivery Fee empty, then the next applicable Automatic Scheme Assignment can provide that Delivery Fee.",
  });
  const [node] = artifact.nodes;

  assert.ok(node);
  assert.equal(node.kind, "branch");

  if (node.kind === "branch") {
    assert.deepEqual(canonical(node.condition.subject), {
      head: {
        kind: "term",
        termId: "glossary/assignments/experiment.md",
        text: "Experiment",
      },
      modifiers: [],
      filters: [],
      relations: [],
      cardinality: {
        required: "one",
        possible: "one",
      },
    });
    assert.equal(node.condition.predicate?.operator, "transitive");

    if (node.condition.predicate?.operator === "transitive") {
      assert.deepEqual(canonical(node.condition.predicate.object), {
        head: {
          kind: "term",
          termId: "glossary/components/delivery-fee.md",
          text: "Delivery Fee",
        },
        modifiers: [],
        filters: [],
        relations: [],
        cardinality: {
          required: "one",
          possible: "one",
        },
      });
      assert.deepEqual(node.condition.predicate.complement, {
        operator: "state",
        polarity: "is",
        value: "empty",
      });
    }
  }

  assert.deepEqual(artifact.diagnostics, []);
});

void test("prototype lowers controlled If conditions through the subject parser", () => {
  const artifact = controlFlow({
    text: "If the component slot is empty, then the next applicable Automatic Scheme Assignment can provide Delivery Fee.",
  });
  const [node] = artifact.nodes;

  assert.ok(node);
  assert.equal(node.kind, "branch");

  if (node.kind === "branch") {
    assert.deepEqual(canonical(node.condition.subject), {
      head: {
        kind: "term",
        termId: "glossary/core/component.md",
        text: "Component",
      },
      facet: "slot",
      modifiers: [],
      filters: [],
      relations: [],
      cardinality: {
        required: "one",
        possible: "one",
      },
    });
    assert.deepEqual(node.condition.predicate, {
      operator: "state",
      polarity: "is",
      value: "empty",
    });
    assert.deepEqual(node.condition.diagnostics, []);
  }

  assert.deepEqual(artifact.diagnostics, []);
});

void test("prototype lowers controlled If state predicate variants", () => {
  const cases = [
    {
      text: "If the component slot is not empty, then the next applicable Automatic Scheme Assignment can provide Delivery Fee.",
      predicate: {
        operator: "state",
        polarity: "isNot",
        value: "empty",
      },
    },
    {
      text: "If the component slot remains selected, then the next applicable Automatic Scheme Assignment can provide Delivery Fee.",
      predicate: {
        operator: "state",
        polarity: "is",
        value: "selected",
      },
    },
  ];
  const predicates = cases.map((input) => {
    const [node] = controlFlow({ text: input.text }).nodes;

    assert.ok(node);
    assert.equal(node.kind, "branch");

    return node.kind === "branch" ? node.condition.predicate : undefined;
  });

  assert.deepEqual(
    predicates,
    cases.map((input) => input.predicate),
  );
});

void test("prototype propagates subject diagnostics from controlled If conditions", () => {
  const cases = [
    {
      text: "If no empty slot remains, then the next applicable Automatic Scheme Assignment can provide Delivery Fee.",
      code: "subject.negation.unsupported",
    },
    {
      text: "If the empty component slot and the Zero Component are visible, then the next applicable Automatic Scheme Assignment can provide Delivery Fee.",
      code: "subject.conjunction.unsupported",
    },
    {
      text: "If the component slot is lower than the Partial Experiment slot, then the next applicable Automatic Scheme Assignment can provide Delivery Fee.",
      code: "subject.comparative.unsupported",
    },
    {
      text: "If the empty Priority Fee slot is visible, then the next applicable Automatic Scheme Assignment can provide Delivery Fee.",
      code: "subject.term_slot.unsupported",
    },
  ];
  const artifacts = cases.map((input) => controlFlow({ text: input.text }));
  const conditionDiagnosticCodes = artifacts.map((artifact) => {
    const [node] = artifact.nodes;

    assert.ok(node);
    assert.equal(node.kind, "branch");

    return node.kind === "branch"
      ? node.condition.diagnostics.map((diagnostic) => diagnostic.code)
      : [];
  });

  assert.deepEqual(
    artifacts.map((artifact) => artifact.diagnostics.map((diagnostic) => diagnostic.code)),
    cases.map((input) => [input.code]),
  );
  assert.deepEqual(
    conditionDiagnosticCodes,
    cases.map((input) => [input.code]),
  );
});

void test("prototype lowers controlled If consequents through the subject parser", () => {
  const artifact = controlFlow({
    text: "If the experiment leaves Delivery Fee empty, then the next applicable Automatic Scheme Assignment can provide that Delivery Fee.",
  });
  const [node] = artifact.nodes;

  assert.ok(node);
  assert.equal(node.kind, "branch");

  if (node.kind === "branch") {
    assert.deepEqual(canonical(node.consequent.effect?.actor), {
      head: {
        kind: "term",
        termId: "glossary/assignments/automatic-scheme-assignment.md",
        text: "Automatic Scheme Assignment",
      },
      modifiers: [],
      filters: [],
      relations: [],
      cardinality: {
        required: "one",
        possible: "one",
      },
    });
    assert.equal(node.consequent.effect?.operation, "provide");
    assert.equal(node.consequent.effect?.modality, "can");
    assert.deepEqual(canonical(node.consequent.effect?.object), {
      head: {
        kind: "term",
        termId: "glossary/components/delivery-fee.md",
        text: "Delivery Fee",
      },
      modifiers: [],
      filters: [],
      relations: [],
      cardinality: {
        required: "one",
        possible: "one",
      },
    });
    assert.equal(node.consequent.effect?.object.text, "that Delivery Fee");
    assert.equal(node.consequent.effect?.object.span.text, "that Delivery Fee");
    assert.equal(node.condition.predicate?.operator, "transitive");
    const antecedentId =
      node.condition.predicate?.operator === "transitive" ? node.condition.predicate.object.id : "";

    assert.deepEqual(node.consequent.effect?.references, [
      {
        antecedent: "condition.predicate.object",
        antecedentId,
        kind: "anaphora",
        marker: "that",
        span: node.consequent.effect.object.span,
        target: "object",
      },
    ]);
    assert.equal(
      node.consequent.text,
      "the next applicable Automatic Scheme Assignment can provide that Delivery Fee",
    );
    assert.deepEqual(node.consequent.diagnostics, []);
  }

  assert.deepEqual(artifact.diagnostics, []);
});

void test("prototype resolves consequent anaphora to the condition subject", () => {
  const artifact = controlFlow({
    text: "If Delivery Fee is empty, then the next applicable Automatic Scheme Assignment can provide that Delivery Fee.",
  });
  const [node] = artifact.nodes;

  assert.ok(node);
  assert.equal(node.kind, "branch");

  if (node.kind === "branch") {
    assert.equal(node.consequent.effect?.object.text, "that Delivery Fee");
    assert.equal(node.consequent.effect?.object.span.text, "that Delivery Fee");
    assert.deepEqual(node.consequent.effect?.references, [
      {
        antecedent: "condition.subject",
        antecedentId: node.condition.subject?.id,
        kind: "anaphora",
        marker: "that",
        span: node.consequent.effect?.object.span,
        target: "object",
      },
    ]);
  }

  assert.deepEqual(artifact.diagnostics, []);
});

void test("prototype resolves consequent anaphora by term id instead of antecedent surface text", () => {
  const artifact = controlFlow({
    text: "If the experiment leaves DF empty, then the next applicable Automatic Scheme Assignment can provide that Delivery Fee.",
  });
  const [node] = artifact.nodes;

  assert.ok(node);
  assert.equal(node.kind, "branch");

  if (node.kind === "branch") {
    assert.equal(node.condition.predicate?.operator, "transitive");
    assert.equal(
      node.condition.predicate?.operator === "transitive"
        ? node.condition.predicate.object.text
        : "",
      "DF",
    );
    assert.deepEqual(node.consequent.effect?.references, [
      {
        antecedent: "condition.predicate.object",
        antecedentId:
          node.condition.predicate?.operator === "transitive"
            ? node.condition.predicate.object.id
            : "",
        kind: "anaphora",
        marker: "that",
        span: node.consequent.effect?.object.span,
        target: "object",
      },
    ]);
  }

  assert.deepEqual(artifact.diagnostics, []);
});

void test("prototype prefers the transitive object antecedent over the condition subject", () => {
  const artifact = controlFlow({
    text: "If Delivery Fee leaves Delivery Fee empty, then the next applicable Automatic Scheme Assignment can provide that Delivery Fee.",
  });
  const [node] = artifact.nodes;

  assert.ok(node);
  assert.equal(node.kind, "branch");

  if (node.kind === "branch") {
    assert.deepEqual(node.consequent.effect?.references, [
      {
        antecedent: "condition.predicate.object",
        antecedentId:
          node.condition.predicate?.operator === "transitive"
            ? node.condition.predicate.object.id
            : "",
        kind: "anaphora",
        marker: "that",
        span: node.consequent.effect?.object.span,
        target: "object",
      },
    ]);
  }

  assert.deepEqual(artifact.diagnostics, []);
});

void test("prototype fails loud when consequent anaphora has no condition antecedent", () => {
  const artifact = controlFlow({
    text: "If the experiment leaves Delivery Fee empty, then the next applicable Automatic Scheme Assignment can provide that Automatic Scheme Assignment.",
  });
  const [node] = artifact.nodes;

  assert.ok(node);
  assert.equal(node.kind, "branch");

  if (node.kind === "branch") {
    assert.equal(node.consequent.effect, undefined);
    assert.deepEqual(
      node.consequent.diagnostics.map((diagnostic) => diagnostic.code),
      ["control_flow.anaphora.unresolved"],
    );
    assert.equal(
      node.consequent.diagnostics.at(0)?.message,
      'Anaphoric subject "that Automatic Scheme Assignment" has no matching antecedent in the branch condition.',
    );
    assert.equal(node.consequent.diagnostics.at(0)?.span.text, "that Automatic Scheme Assignment");
  }

  assert.deepEqual(
    artifact.diagnostics.map((diagnostic) => diagnostic.code),
    ["control_flow.anaphora.unresolved"],
  );
});

void test("prototype diagnoses unsupported controlled If consequents", () => {
  const artifact = controlFlow({
    text: "If the component slot is empty, then the saved confirmation appears.",
  });
  const [node] = artifact.nodes;

  assert.ok(node);
  assert.equal(node.kind, "branch");

  if (node.kind === "branch") {
    assert.equal(node.consequent.effect, undefined);
    assert.deepEqual(
      node.consequent.diagnostics.map((diagnostic) => diagnostic.code),
      ["control_flow.effect.unsupported"],
    );
    assert.equal(node.consequent.text, "the saved confirmation appears");
  }

  assert.deepEqual(
    artifact.diagnostics.map((diagnostic) => diagnostic.code),
    ["control_flow.effect.unsupported"],
  );
});

void test("prototype propagates subject diagnostics from controlled If consequent effects", () => {
  const cases = [
    {
      text: "If the experiment leaves Delivery Fee empty, then no empty slot can provide Delivery Fee.",
      code: "subject.negation.unsupported",
    },
    {
      text: "If the experiment leaves Delivery Fee empty, then Automatic Scheme Assignment can provide no empty slot.",
      code: "subject.negation.unsupported",
    },
  ];
  const artifacts = cases.map((input) => controlFlow({ text: input.text }));
  const consequentDiagnosticCodes = artifacts.map((artifact) => {
    const [node] = artifact.nodes;

    assert.ok(node);
    assert.equal(node.kind, "branch");

    if (node.kind === "branch") {
      assert.equal(node.consequent.effect, undefined);

      return node.consequent.diagnostics.map((diagnostic) => diagnostic.code);
    }

    return [];
  });

  assert.deepEqual(
    artifacts.map((artifact) => artifact.diagnostics.map((diagnostic) => diagnostic.code)),
    cases.map((input) => [input.code]),
  );
  assert.deepEqual(
    consequentDiagnosticCodes,
    cases.map((input) => [input.code]),
  );
});

void test("prototype diagnoses unsupported If prose without controlled then", () => {
  const artifact = controlFlow({
    text: "If the experiment leaves Delivery Fee empty, the next applicable Automatic Scheme Assignment can provide that Delivery Fee.",
  });
  const [diagnostic] = artifact.diagnostics;

  assert.equal(artifact.nodes.length, 0);
  assert.equal(diagnostic?.code, "control_flow.if_then.missing_then");
  assert.equal(
    diagnostic?.message,
    'Use controlled form "If <condition>, then <action or expectation>."',
  );
});

void test("prototype lowers Within prose into temporal control-flow IR", () => {
  const artifact = controlFlow({ text: "Within 5 seconds, the saved confirmation appears." });

  assert.deepEqual(artifact.nodes, [
    {
      id: "control:0:49",
      kind: "temporal",
      operator: "within",
      duration: {
        amount: 5,
        unit: "second",
      },
      body: {
        text: "the saved confirmation appears",
        span: {
          start: 18,
          end: 48,
          text: "the saved confirmation appears",
        },
      },
      span: {
        start: 0,
        end: 49,
        text: "Within 5 seconds, the saved confirmation appears.",
      },
    },
  ]);
  assert.deepEqual(artifact.diagnostics, []);
});

function canonicalSubject(text: string): CanonicalSubjectQuery {
  const [query] = subjects({ text }).queries;

  return canonical(query);
}

function canonical(query: SubjectQuery | undefined): CanonicalSubjectQuery {
  assert.ok(query);

  const result = {
    head: query.head,
    modifiers: query.modifiers,
    filters: query.filters,
    relations: query.relations.map((relation) => ({
      kind: relation.kind,
      target: canonical(relation.target),
    })),
    cardinality: query.cardinality,
  };

  return query.facet === undefined
    ? result
    : {
        ...result,
        facet: query.facet,
      };
}
