import { compact, sortBy } from "lodash-es";

export const subjectCardinalities = ["one", "optionalOne", "many", "atLeastOne"] as const;

export type SubjectCardinality = (typeof subjectCardinalities)[number];

export type SubjectPrototypeArtifact = {
  schemaVersion: "subject-prototype/v0";
  source: {
    text: string;
  };
  queries: SubjectQuery[];
  sets: SubjectSet[];
  diagnostics: SubjectDiagnostic[];
};

export type SubjectQuery = {
  id: string;
  text: string;
  head: SubjectHead;
  facet?: SubjectFacet;
  modifiers: string[];
  filters: SubjectFilter[];
  relations: SubjectRelation[];
  cardinality: SubjectCardinalityRequirement;
  span: TextSpan;
};

export type SubjectHead =
  | {
      kind: "term";
      termId: string;
      text: string;
    }
  | {
      kind: "implicit";
      text: string;
    };

export type SubjectFacet = "component" | "slot";

export type SubjectFilter =
  | {
      kind: "state";
      state: "empty" | "explicitZero" | "selected";
      polarity: "is" | "isNot";
    }
  | {
      kind: "ordinal";
      value: "first";
    };

export type SubjectRelation = {
  kind: "by" | "for";
  target: SubjectQuery;
};

export type SubjectCardinalityRequirement = {
  required: SubjectCardinality;
  possible: SubjectCardinality;
};

export type SubjectSet = {
  queryId: string;
  cardinality: SubjectCardinalityRequirement;
  status: "query";
  diagnostics: SubjectDiagnostic[];
};

export type SubjectDiagnostic = {
  id: string;
  severity: "error" | "warning" | "info";
  code: string;
  message: string;
  queryId?: string;
  span: TextSpan;
};

export type TextSpan = {
  start: number;
  end: number;
  text: string;
};

type TermDefinition = {
  aliases: string[];
  facet?: SubjectFacet;
  head: Extract<SubjectHead, { kind: "term" }>;
};

type ParseResult = {
  query: SubjectQuery;
  consumed: string[];
};

type RelationCandidate = {
  kind: SubjectRelation["kind"];
  subjectTokens: string[];
  targetTokens: string[];
};

const termDefinitions: TermDefinition[] = [
  {
    aliases: ["component"],
    head: termHead({
      termId: "glossary/core/component.md",
      text: "Component",
    }),
  },
  {
    aliases: ["delivery fee", "df", "delivery cost"],
    head: termHead({
      termId: "glossary/components/delivery-fee.md",
      text: "Delivery Fee",
    }),
  },
  {
    aliases: ["asa", "automatic assignment", "automatic scheme assignment"],
    head: termHead({
      termId: "glossary/assignments/automatic-scheme-assignment.md",
      text: "Automatic Scheme Assignment",
    }),
  },
  {
    aliases: ["experiment", "pricing experiment", "dps experiment"],
    head: termHead({
      termId: "glossary/assignments/experiment.md",
      text: "Experiment",
    }),
  },
  {
    aliases: ["priority fee"],
    head: termHead({
      termId: "glossary/components/priority-fee.md",
      text: "Priority Fee",
    }),
  },
  {
    aliases: ["partial experiment"],
    head: termHead({
      termId: "glossary/assignments/partial-experiment.md",
      text: "Partial Experiment",
    }),
  },
  {
    aliases: ["zero component"],
    facet: "component",
    head: termHead({
      termId: "glossary/pricing-logic/zero-component.md",
      text: "Zero Component",
    }),
  },
];

const determiners = ["a", "an", "the"] as const;
const quantifiers = ["any", "every", "one or more"] as const;
const relationWords = ["by", "for"] as const;
const comparativePhrases = [
  "above",
  "below",
  "greater than",
  "higher than",
  "less than",
  "lower than",
] as const;
const termAliases = termDefinitions.flatMap((term) => term.aliases);

export function analyze(input: { text: string }): SubjectPrototypeArtifact {
  const span = {
    start: 0,
    end: input.text.length,
    text: input.text,
  };
  const blocked = blockingDiagnostics({ span, tokens: tokenize(input.text) });
  const result = blocked.length > 0 ? undefined : parseSubject({ span });
  const queries = result === undefined ? [] : [result.query];
  const sets = queries.map(subjectSet);
  const diagnostics =
    blocked.length > 0
      ? blocked
      : result === undefined
        ? [unparsedDiagnostic(input.text)]
        : sets.flatMap((set) => set.diagnostics);

  return {
    schemaVersion: "subject-prototype/v0",
    source: {
      text: input.text,
    },
    queries,
    sets,
    diagnostics,
  };
}

function blockingDiagnostics(input: { span: TextSpan; tokens: string[] }): SubjectDiagnostic[] {
  return compact([
    unsupportedNegativeExistential(input),
    unsupportedConjunction(input),
    unsupportedComparative(input),
    unsupportedTermSlot(input),
  ]);
}

function unsupportedNegativeExistential(input: {
  span: TextSpan;
  tokens: string[];
}): SubjectDiagnostic | undefined {
  return input.tokens.includes("no")
    ? blockingDiagnostic({
        code: "subject.negation.unsupported",
        message: `Subject "${input.span.text}" uses unsupported negative-existential form; use an explicit supported subject form.`,
        span: input.span,
      })
    : undefined;
}

function unsupportedConjunction(input: {
  span: TextSpan;
  tokens: string[];
}): SubjectDiagnostic | undefined {
  return input.tokens.includes("and")
    ? blockingDiagnostic({
        code: "subject.conjunction.unsupported",
        message: `Subject "${input.span.text}" contains multiple subjects; split it into separate subject phrases.`,
        span: input.span,
      })
    : undefined;
}

function unsupportedComparative(input: {
  span: TextSpan;
  tokens: string[];
}): SubjectDiagnostic | undefined {
  return comparativePhrase(input.tokens) === undefined
    ? undefined
    : blockingDiagnostic({
        code: "subject.comparative.unsupported",
        message: `Subject "${input.span.text}" uses an unsupported comparative relationship; use a controlled relation form.`,
        span: input.span,
      });
}

function unsupportedTermSlot(input: {
  span: TextSpan;
  tokens: string[];
}): SubjectDiagnostic | undefined {
  const term = nonComponentTermBeforeSlot(input.tokens);

  return term === undefined
    ? undefined
    : blockingDiagnostic({
        code: "subject.term_slot.unsupported",
        message: `Subject "${input.span.text}" uses "${term}" as a slot owner without a component-slot form; use a controlled relation form.`,
        span: input.span,
      });
}

function comparativePhrase(tokens: string[]): string | undefined {
  const normalized = phrase(tokens);

  return comparativePhrases.find((candidate) => normalized.includes(candidate));
}

function nonComponentTermBeforeSlot(tokens: string[]): string | undefined {
  const slotIndex = tokens.findIndex((token) => token === "slot" || token === "slots");
  const beforeSlot = slotIndex < 0 ? [] : tokens.slice(0, slotIndex);
  const normalized = phrase(beforeSlot);
  const componentSlot = beforeSlot.includes("component") || beforeSlot.includes("components");

  return slotIndex < 0 || componentSlot
    ? undefined
    : sortBy(
        termAliases.filter((alias) => alias !== "component" && normalized.includes(alias)),
        (alias) => -alias.length,
      )[0];
}

function parseSubject(input: { span: TextSpan }): ParseResult | undefined {
  const tokens = tokenize(input.span.text);
  const relation = relationCandidate(tokens);
  const parsed = parseSimpleSubject({
    span: input.span,
    tokens: relation?.subjectTokens ?? tokens,
  });

  return parsed === undefined
    ? undefined
    : {
        query: {
          ...parsed.query,
          relations:
            relation === undefined
              ? []
              : [
                  {
                    kind: relation.kind,
                    target: nestedRelationTarget({
                      kind: relation.kind,
                      subject: parsed.query,
                      tokens: relation.targetTokens,
                    }),
                  },
                ],
        },
        consumed: parsed.consumed,
      };
}

function parseSimpleSubject(input: { span: TextSpan; tokens: string[] }): ParseResult | undefined {
  const stripped = stripDeterminer(input.tokens);
  const quantifier = quantifierFor(stripped.tokens);
  const withoutQuantifier = stripQuantifier({
    quantifier,
    tokens: stripped.tokens,
  });
  const head = headFor(withoutQuantifier.tokens);

  return head === undefined
    ? undefined
    : {
        query: queryFor({
          head,
          quantifier,
          span: input.span,
          tokens: withoutQuantifier.tokens,
        }),
        consumed: [...stripped.consumed, ...withoutQuantifier.consumed, ...head.consumed],
      };
}

function queryFor(input: {
  head: {
    consumed: string[];
    facet?: SubjectFacet;
    head: SubjectHead;
  };
  quantifier: string | undefined;
  span: TextSpan;
  tokens: string[];
}): SubjectQuery {
  const queryFilters = filters(input.tokens);

  return {
    id: idFor({ kind: "subject", span: input.span }),
    text: input.span.text,
    head: input.head.head,
    ...(input.head.facet === undefined ? {} : { facet: input.head.facet }),
    modifiers: modifiers(input.tokens),
    filters: queryFilters,
    relations: [],
    cardinality: cardinality({
      filters: queryFilters,
      quantifier: input.quantifier,
      tokens: input.tokens,
    }),
    span: input.span,
  };
}

function relationCandidate(tokens: string[]): RelationCandidate | undefined {
  const possessive = possessiveCandidate(tokens);

  return (
    possessive ??
    relationWords
      .map((word) => explicitRelationCandidate({ tokens, word }))
      .find((candidate): candidate is RelationCandidate => candidate !== undefined)
  );
}

function possessiveCandidate(tokens: string[]): RelationCandidate | undefined {
  const index = tokens.findIndex((token) => token.endsWith("'s"));

  return index < 0
    ? undefined
    : {
        kind: "for",
        targetTokens: [...tokens.slice(0, index), tokens[index]?.replace(/'s$/u, "") ?? ""],
        subjectTokens: tokens.slice(index + 1),
      };
}

function explicitRelationCandidate(input: {
  tokens: string[];
  word: (typeof relationWords)[number];
}): RelationCandidate | undefined {
  const index = input.tokens.indexOf(input.word);

  return index < 0
    ? undefined
    : {
        kind: input.word,
        subjectTokens: input.tokens.slice(0, index),
        targetTokens: takeUntilBoundary(input.tokens.slice(index + 1)),
      };
}

function nestedRelationTarget(input: {
  kind: SubjectRelation["kind"];
  subject: SubjectQuery;
  tokens: string[];
}): SubjectQuery {
  const targetText = phrase(input.tokens);
  const parsed = parseSimpleSubject({
    span: {
      start: 0,
      end: targetText.length,
      text: targetText,
    },
    tokens: input.tokens,
  });

  return (
    parsed?.query ?? {
      id: `subject:relation:${input.subject.id}`,
      text: targetText,
      head: {
        kind: "implicit",
        text: targetText,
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
        end: targetText.length,
        text: targetText,
      },
    }
  );
}

function headFor(tokens: string[]):
  | {
      consumed: string[];
      facet?: SubjectFacet;
      head: SubjectHead;
    }
  | undefined {
  const normalized = phrase(tokens);
  const term = termFor(tokens);
  const hasSlot = tokens.includes("slot") || tokens.includes("slots");
  const hasComponent = tokens.includes("component") || tokens.includes("components");

  return hasSlot && hasComponent
    ? {
        consumed: ["component", "slot"],
        facet: "slot",
        head: termHead({
          termId: "glossary/core/component.md",
          text: "Component",
        }),
      }
    : hasSlot
      ? {
          consumed: ["slot"],
          facet: "slot",
          head: {
            kind: "implicit",
            text: "slot",
          },
        }
      : term === undefined
        ? implicitHead(normalized)
        : {
            consumed: term.alias.split(" "),
            ...(term.facet === undefined ? {} : { facet: term.facet }),
            head: term.head,
          };
}

function termFor(tokens: string[]):
  | {
      alias: string;
      facet?: SubjectFacet;
      head: SubjectHead;
    }
  | undefined {
  const normalized = phrase(tokens);

  return sortBy(
    termDefinitions
      .flatMap((term) =>
        term.aliases.map((alias) => ({
          alias,
          ...(term.facet === undefined ? {} : { facet: term.facet }),
          head: term.head,
        })),
      )
      .filter((term) => normalized.includes(term.alias)),
    (term) => -term.alias.length,
  )[0];
}

function implicitHead(text: string):
  | {
      consumed: string[];
      head: SubjectHead;
    }
  | undefined {
  return text.length === 0
    ? undefined
    : {
        consumed: text.split(" "),
        head: {
          kind: "implicit",
          text,
        },
      };
}

function filters(tokens: string[]): SubjectFilter[] {
  return compact([
    emptyFilter(tokens),
    explicitZeroFilter(tokens),
    selectedFilter(tokens),
    ordinalFilter(tokens),
  ]);
}

function emptyFilter(tokens: string[]): SubjectFilter | undefined {
  return tokens.includes("empty")
    ? {
        kind: "state",
        state: "empty",
        polarity: tokens.includes("not") ? "isNot" : "is",
      }
    : undefined;
}

function explicitZeroFilter(tokens: string[]): SubjectFilter | undefined {
  return tokens.includes("explicit")
    ? {
        kind: "state",
        state: "explicitZero",
        polarity: "is",
      }
    : undefined;
}

function selectedFilter(tokens: string[]): SubjectFilter | undefined {
  return tokens.includes("selected")
    ? {
        kind: "state",
        state: "selected",
        polarity: "is",
      }
    : undefined;
}

function ordinalFilter(tokens: string[]): SubjectFilter | undefined {
  return tokens.includes("first")
    ? {
        kind: "ordinal",
        value: "first",
      }
    : undefined;
}

function modifiers(tokens: string | string[]): string[] {
  const values = typeof tokens === "string" ? tokenize(tokens) : tokens;

  return compact([
    values.includes("explicit") ? "explicit" : undefined,
    values.includes("selected") ? "selected" : undefined,
  ]);
}

function cardinality(input: {
  filters: SubjectFilter[];
  quantifier: string | undefined;
  tokens: string[];
}): SubjectCardinalityRequirement {
  const required =
    input.quantifier === undefined && input.tokens.includes("slots")
      ? "many"
      : requiredCardinality(input.quantifier);

  return {
    required,
    possible: possibleCardinality({
      filters: input.filters,
      required,
      tokens: input.tokens,
    }),
  };
}

function requiredCardinality(quantifier: string | undefined): SubjectCardinality {
  return quantifier === "every" || quantifier === "any"
    ? "many"
    : quantifier === "one or more"
      ? "atLeastOne"
      : "one";
}

function possibleCardinality(input: {
  filters: SubjectFilter[];
  required: SubjectCardinality;
  tokens: string[];
}): SubjectCardinality {
  const positiveEmpty = input.filters.some(
    (filter) => filter.kind === "state" && filter.state === "empty" && filter.polarity === "is",
  );
  const ordinal = input.filters.some((filter) => filter.kind === "ordinal");
  const slot = input.tokens.includes("slot") || input.tokens.includes("slots");

  return input.tokens.includes("slots") || (slot && positiveEmpty && !ordinal)
    ? "many"
    : input.required;
}

function subjectSet(query: SubjectQuery): SubjectSet {
  const diagnostics = cardinalityDiagnostics(query);

  return {
    queryId: query.id,
    cardinality: query.cardinality,
    status: "query",
    diagnostics,
  };
}

function cardinalityDiagnostics(query: SubjectQuery): SubjectDiagnostic[] {
  return query.cardinality.required === "one" &&
    query.cardinality.possible === "many" &&
    query.facet === "slot" &&
    query.filters.some(
      (filter) => filter.kind === "state" && filter.state === "empty" && filter.polarity === "is",
    ) &&
    !query.filters.some((filter) => filter.kind === "ordinal")
    ? [
        {
          id: `${query.id}:cardinality`,
          severity: "warning",
          code: "subject.cardinality.ambiguous",
          message: `Subject "${query.text}" may match more than one slot; add an ordinal, name, or quantifier.`,
          queryId: query.id,
          span: query.span,
        },
      ]
    : [];
}

function unparsedDiagnostic(text: string): SubjectDiagnostic {
  return {
    id: "subject:unparsed",
    severity: "warning",
    code: "subject.unparsed",
    message: `Could not derive a subject query from "${text}".`,
    span: {
      start: 0,
      end: text.length,
      text,
    },
  };
}

function blockingDiagnostic(input: {
  code: string;
  message: string;
  span: TextSpan;
}): SubjectDiagnostic {
  return {
    id: [input.code, String(input.span.start), String(input.span.end)].join(":"),
    severity: "error",
    code: input.code,
    message: input.message,
    span: input.span,
  };
}

function stripDeterminer(tokens: string[]): { consumed: string[]; tokens: string[] } {
  const first = tokens[0];

  return first !== undefined && determiners.includes(first as (typeof determiners)[number])
    ? {
        consumed: [first],
        tokens: tokens.slice(1),
      }
    : {
        consumed: [],
        tokens,
      };
}

function quantifierFor(tokens: string[]): string | undefined {
  const firstTwo = tokens.slice(0, 2).join(" ");
  const first = tokens[0];

  return quantifiers.includes(firstTwo as (typeof quantifiers)[number])
    ? firstTwo
    : first !== undefined && quantifiers.includes(first as (typeof quantifiers)[number])
      ? first
      : undefined;
}

function stripQuantifier(input: { quantifier: string | undefined; tokens: string[] }): {
  consumed: string[];
  tokens: string[];
} {
  return input.quantifier === undefined
    ? {
        consumed: [],
        tokens: input.tokens,
      }
    : {
        consumed: input.quantifier.split(" "),
        tokens: input.tokens.slice(input.quantifier.split(" ").length),
      };
}

function takeUntilBoundary(tokens: string[]): string[] {
  const index = tokens.findIndex((token) =>
    ["are", "because", "can", "do", "does", "is", "must", "should", "was", "were"].includes(token),
  );

  return index < 0 ? tokens : tokens.slice(0, index);
}

function tokenize(text: string): string[] {
  return normalize(text)
    .replace(/[^a-z0-9'\s]/gu, " ")
    .split(/\s+/u)
    .filter((token) => token.length > 0);
}

function phrase(tokens: string[]): string {
  return tokens.join(" ");
}

function termHead(input: { termId: string; text: string }): Extract<SubjectHead, { kind: "term" }> {
  return {
    kind: "term",
    termId: input.termId,
    text: input.text,
  };
}

function idFor(input: { kind: string; span: TextSpan }): string {
  return [input.kind, String(input.span.start), String(input.span.end)].join(":");
}

function normalize(text: string): string {
  return text.trim().toLowerCase();
}
