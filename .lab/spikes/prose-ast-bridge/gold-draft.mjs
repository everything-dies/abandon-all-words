import { edge, node } from "./ast-utils.mjs";

const q = (value) => node("QuotedValue", { text: `"${value}"`, attrs: { value, quoted: true } });
const noun = (lemma) => node("Noun", { text: titleish(lemma), attrs: { lemma } });
const det = (lemma, attrs = {}) => node("Determiner", { text: lemma, attrs: { lemma, ...attrs } });
const verb = (lemma) => node("Verb", { text: titleish(lemma), attrs: { lemma } });
const prep = (lemma) => node("Preposition", { text: lemma, attrs: { lemma } });
const np = (head, edges = [], attrs = {}) =>
  node("NounPhrase", { text: titleish(head), attrs, edges: [...edges, edge("head", noun(head))] });
const pp = (lemma, object, rel = "object") =>
  node("PrepositionalPhrase", {
    attrs: { prep: lemma },
    edges: [edge("head", prep(lemma)), edge(rel, object)],
  });
const stmt = (clause) => node("Statement", { edges: [edge("clause", clause)] });
const imp = (lemma, edges) =>
  stmt(
    node("ImperativeClause", {
      attrs: { mood: "imperative", illocution: "act", verb: lemma },
      edges: [edge("verb", verb(lemma)), ...edges],
    }),
  );
const decl = (edges, attrs = {}) =>
  stmt(
    node("DeclarativeClause", {
      attrs: { mood: "declarative", illocution: "assert", ...attrs },
      edges,
    }),
  );

export const goldDraft = [
  {
    id: "s01",
    sentence: 'There is no Standard Experiment named "DF Elasticity AB Test".',
    expectedAst: stmt(
      node("ExistentialClause", {
        attrs: { mood: "declarative", illocution: "assert", existence: true, polarity: "negative" },
        edges: [
          edge(
            "subject",
            np(
              "standard experiment",
              [
                edge("determiner", det("no", { negative: true })),
                edge(
                  "naming",
                  node("NamingModifier", {
                    attrs: { lemma: "named" },
                    edges: [edge("value", q("DF Elasticity AB Test"))],
                  }),
                ),
              ],
              { polarity: "negative" },
            ),
          ),
        ],
      }),
    ),
    expectedFacts: [
      "clause:ExistentialClause",
      "polarity:negative",
      "determiner:negative",
      "noun:standard experiment",
      "edge:naming>NamingModifier",
      "quoted:df elasticity ab test",
    ],
  },
  {
    id: "s02",
    sentence: "Saving a Standard Experiment is expected to succeed.",
    expectedAst: decl([
      edge(
        "subject",
        node("GerundClause", {
          attrs: { form: "gerund", verb: "save" },
          edges: [
            edge("verb", verb("save")),
            edge("object", np("standard experiment", [edge("determiner", det("a"))])),
          ],
        }),
      ),
      edge(
        "modality",
        node("Modality", {
          attrs: { modality: "expected", outcome: "succeed" },
          edges: [edge("outcome", verb("succeed"))],
        }),
      ),
    ]),
    expectedFacts: [
      "clause:DeclarativeClause",
      "gerund:save",
      "object.noun:standard experiment",
      "modality:expected",
      "verb:succeed",
    ],
  },
  {
    id: "s03",
    sentence: 'A Delivery Fee component named "Control DF" exists.',
    expectedAst: decl(
      [
        edge(
          "subject",
          np("delivery fee component", [
            edge("determiner", det("a")),
            edge(
              "naming",
              node("NamingModifier", {
                attrs: { lemma: "named" },
                edges: [edge("value", q("Control DF"))],
              }),
            ),
          ]),
        ),
        edge(
          "predicate",
          node("ExistencePredicate", { attrs: { lemma: "exist", existence: true } }),
        ),
      ],
      { existence: true },
    ),
    expectedFacts: [
      "clause:DeclarativeClause",
      "noun:delivery fee component",
      "edge:naming>NamingModifier",
      "quoted:control df",
      "predicate:existence",
    ],
  },
  {
    id: "s04",
    sentence: "Open Experiments.",
    expectedAst: imp("open", [edge("object", np("experiments"))]),
    expectedFacts: ["clause:ImperativeClause", "imperative:open", "object.noun:experiments"],
  },
  {
    id: "s05",
    sentence: "Choose Standard Experiments.",
    expectedAst: imp("choose", [edge("object", np("standard experiments"))]),
    expectedFacts: [
      "clause:ImperativeClause",
      "imperative:choose",
      "object.noun:standard experiments",
    ],
  },
  {
    id: "s06",
    sentence: 'Create a new experiment named "DF Elasticity AB Test".',
    expectedAst: imp("create", [
      edge(
        "object",
        np("new experiment", [
          edge("determiner", det("a")),
          edge(
            "naming",
            node("NamingModifier", {
              attrs: { lemma: "named" },
              edges: [edge("value", q("DF Elasticity AB Test"))],
            }),
          ),
        ]),
      ),
    ]),
    expectedFacts: [
      "clause:ImperativeClause",
      "imperative:create",
      "object.noun:new experiment",
      "edge:naming>NamingModifier",
      "quoted:df elasticity ab test",
    ],
  },
  {
    id: "s07",
    sentence: 'Set Experiment Hypothesis to "Lower Delivery Fee improves conversion".',
    expectedAst: imp("set", [
      edge("object", np("experiment hypothesis")),
      edge("target", pp("to", q("Lower Delivery Fee improves conversion"))),
    ]),
    expectedFacts: [
      "clause:ImperativeClause",
      "imperative:set",
      "object.noun:experiment hypothesis",
      "target.prep:to",
      "target.quoted:lower delivery fee improves conversion",
    ],
  },
  {
    id: "s08",
    sentence: 'Select "Conversion" as the Experiment Objective.',
    expectedAst: imp("select", [
      edge("object", q("Conversion")),
      edge(
        "focus",
        pp("as", np("experiment objective", [edge("determiner", det("the", { definite: true }))])),
      ),
    ]),
    expectedFacts: [
      "clause:ImperativeClause",
      "imperative:select",
      "object.quoted:conversion",
      "focus.prep:as",
      "focus.noun:experiment objective",
      "reference:anaphoric",
    ],
  },
  {
    id: "s09",
    sentence: "Select AB Test.",
    expectedAst: imp("select", [edge("object", np("ab test"))]),
    expectedFacts: ["clause:ImperativeClause", "imperative:select", "object.noun:ab test"],
  },
  {
    id: "s10",
    sentence: 'Select Zone "Zone A".',
    expectedAst: imp("select", [edge("object", np("zone")), edge("value", q("Zone A"))]),
    expectedFacts: [
      "clause:ImperativeClause",
      "imperative:select",
      "object.noun:zone",
      "value.quoted:zone a",
    ],
  },
  {
    id: "s11",
    sentence: 'Set Number of Variations to "1".',
    expectedAst: imp("set", [
      edge("object", np("number", [edge("modifier", pp("of", np("variations")))])),
      edge("target", pp("to", q("1"))),
    ]),
    expectedFacts: [
      "clause:ImperativeClause",
      "imperative:set",
      "object.noun:number",
      "modifier.pp:of",
      "modifier.noun:variations",
      "target.prep:to",
      "target.quoted:1",
    ],
  },
  {
    id: "s12",
    sentence: 'Add a vendor filter for Vendor IDs including "10040".',
    expectedAst: imp("add", [
      edge("object", np("vendor filter", [edge("determiner", det("a"))])),
      edge(
        "complement",
        pp("for", np("vendor ids", [edge("modifier", pp("including", q("10040")))])),
      ),
    ]),
    expectedFacts: [
      "clause:ImperativeClause",
      "imperative:add",
      "object.noun:vendor filter",
      "complement.prep:for",
      "complement.noun:vendor ids",
      "modifier.pp:including",
      "quoted:10040",
    ],
  },
  {
    id: "s13",
    sentence: "Add Target Group if needed.",
    expectedAst: imp("add", [
      edge("object", np("target group")),
      edge("guard", node("Guard", { attrs: { marker: "if", condition: "needed" } })),
    ]),
    expectedFacts: [
      "clause:ImperativeClause",
      "imperative:add",
      "object.noun:target group",
      "guard:needed",
    ],
  },
  {
    id: "s14",
    sentence: "Activate the experiment.",
    expectedAst: imp("activate", [
      edge(
        "object",
        np("experiment", [edge("determiner", det("the", { definite: true }))], {
          reference: "anaphoric",
        }),
      ),
    ]),
    expectedFacts: [
      "clause:ImperativeClause",
      "imperative:activate",
      "object.noun:experiment",
      "reference:anaphoric",
    ],
  },
  {
    id: "s15",
    sentence: 'The Standard Experiment list contains "DF Elasticity AB Test".',
    expectedAst: decl([
      edge(
        "subject",
        np("standard experiment list", [edge("determiner", det("the", { definite: true }))], {
          reference: "anaphoric",
        }),
      ),
      edge("predicate", node("ContainPredicate", { attrs: { lemma: "contain" } })),
      edge("object", q("DF Elasticity AB Test")),
    ]),
    expectedFacts: [
      "clause:DeclarativeClause",
      "noun:standard experiment list",
      "reference:anaphoric",
      "predicate:contain",
      "object.quoted:df elasticity ab test",
    ],
  },
];

function titleish(value) {
  return value.replace(/\b\w/g, (c) => c.toUpperCase());
}
