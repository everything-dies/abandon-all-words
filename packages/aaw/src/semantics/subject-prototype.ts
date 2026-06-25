import { sortBy } from "ramda";

export const subjectCardinalities = ["one", "optionalOne", "many", "atLeastOne"] as const;

export type SubjectCardinality = (typeof subjectCardinalities)[number];

export type SubjectPrototypeArtifact = {
  readonly schemaVersion: "subject-prototype/v0";
  readonly source: {
    readonly text: string;
  };
  readonly queries: readonly SubjectQuery[];
  readonly sets: readonly SubjectSet[];
  readonly diagnostics: readonly SubjectDiagnostic[];
};

export type SubjectQuery = {
  readonly id: string;
  readonly text: string;
  readonly head: SubjectHead;
  readonly facet?: SubjectFacet;
  readonly modifiers: readonly string[];
  readonly filters: readonly SubjectFilter[];
  readonly relations: readonly SubjectRelation[];
  readonly cardinality: SubjectCardinalityRequirement;
  readonly span: TextSpan;
};

export type SubjectHead =
  | {
      readonly kind: "term";
      readonly termId: string;
      readonly text: string;
    }
  | {
      readonly kind: "implicit";
      readonly text: string;
    };

export type SubjectFacet = "component" | "slot";

export type SubjectFilter =
  | {
      readonly kind: "state";
      readonly state: "empty" | "explicitZero" | "selected";
      readonly polarity: "is" | "isNot";
    }
  | {
      readonly kind: "ordinal";
      readonly value: "first";
    };

export type SubjectRelation = {
  readonly kind: "by" | "for";
  readonly target: SubjectQuery;
};

export type SubjectCardinalityRequirement = {
  readonly required: SubjectCardinality;
  readonly possible: SubjectCardinality;
};

export type SubjectSet = {
  readonly queryId: string;
  readonly cardinality: SubjectCardinalityRequirement;
  readonly status: "query";
  readonly diagnostics: readonly SubjectDiagnostic[];
};

export type SubjectDiagnostic = {
  readonly id: string;
  readonly severity: "error" | "warning" | "info";
  readonly code: string;
  readonly message: string;
  readonly queryId?: string;
  readonly span: TextSpan;
};

export type TextSpan = {
  readonly start: number;
  readonly end: number;
  readonly text: string;
};

type TermDefinition = {
  readonly aliases: readonly string[];
  readonly facet?: SubjectFacet;
  readonly head: Extract<SubjectHead, { readonly kind: "term" }>;
};

type ParseResult = {
  readonly query: SubjectQuery;
  readonly consumed: readonly string[];
};

type RelationCandidate = {
  readonly kind: SubjectRelation["kind"];
  readonly subjectTokens: readonly string[];
  readonly targetTokens: readonly string[];
};

const termDefinitions: readonly TermDefinition[] = [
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

export function analyze(input: { readonly text: string }): SubjectPrototypeArtifact {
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

function blockingDiagnostics(input: {
  readonly span: TextSpan;
  readonly tokens: readonly string[];
}): readonly SubjectDiagnostic[] {
  return [
    unsupportedNegativeExistential(input),
    unsupportedConjunction(input),
    unsupportedComparative(input),
    unsupportedTermSlot(input),
  ].filter(present);
}

function unsupportedNegativeExistential(input: {
  readonly span: TextSpan;
  readonly tokens: readonly string[];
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
  readonly span: TextSpan;
  readonly tokens: readonly string[];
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
  readonly span: TextSpan;
  readonly tokens: readonly string[];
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
  readonly span: TextSpan;
  readonly tokens: readonly string[];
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

function comparativePhrase(tokens: readonly string[]): string | undefined {
  const normalized = phrase(tokens);

  return comparativePhrases.find((candidate) => normalized.includes(candidate));
}

function nonComponentTermBeforeSlot(tokens: readonly string[]): string | undefined {
  const slotIndex = tokens.findIndex((token) => token === "slot" || token === "slots");
  const beforeSlot = slotIndex < 0 ? [] : tokens.slice(0, slotIndex);
  const normalized = phrase(beforeSlot);
  const componentSlot = beforeSlot.includes("component") || beforeSlot.includes("components");

  return slotIndex < 0 || componentSlot
    ? undefined
    : sortBy(
        (alias) => -alias.length,
        termAliases.filter((alias) => alias !== "component" && normalized.includes(alias)),
      )[0];
}

function parseSubject(input: { readonly span: TextSpan }): ParseResult | undefined {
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

function parseSimpleSubject(input: {
  readonly span: TextSpan;
  readonly tokens: readonly string[];
}): ParseResult | undefined {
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
  readonly head: {
    readonly consumed: readonly string[];
    readonly facet?: SubjectFacet;
    readonly head: SubjectHead;
  };
  readonly quantifier: string | undefined;
  readonly span: TextSpan;
  readonly tokens: readonly string[];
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

function relationCandidate(tokens: readonly string[]): RelationCandidate | undefined {
  const possessive = possessiveCandidate(tokens);

  return (
    possessive ??
    relationWords
      .map((word) => explicitRelationCandidate({ tokens, word }))
      .find((candidate): candidate is RelationCandidate => candidate !== undefined)
  );
}

function possessiveCandidate(tokens: readonly string[]): RelationCandidate | undefined {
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
  readonly tokens: readonly string[];
  readonly word: (typeof relationWords)[number];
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
  readonly kind: SubjectRelation["kind"];
  readonly subject: SubjectQuery;
  readonly tokens: readonly string[];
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

function headFor(tokens: readonly string[]):
  | {
      readonly consumed: readonly string[];
      readonly facet?: SubjectFacet;
      readonly head: SubjectHead;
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

function termFor(tokens: readonly string[]):
  | {
      readonly alias: string;
      readonly facet?: SubjectFacet;
      readonly head: SubjectHead;
    }
  | undefined {
  const normalized = phrase(tokens);

  return sortBy(
    (term) => -term.alias.length,
    termDefinitions
      .flatMap((term) =>
        term.aliases.map((alias) => ({
          alias,
          ...(term.facet === undefined ? {} : { facet: term.facet }),
          head: term.head,
        })),
      )
      .filter((term) => normalized.includes(term.alias)),
  )[0];
}

function implicitHead(text: string):
  | {
      readonly consumed: readonly string[];
      readonly head: SubjectHead;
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

function filters(tokens: readonly string[]): readonly SubjectFilter[] {
  return [
    emptyFilter(tokens),
    explicitZeroFilter(tokens),
    selectedFilter(tokens),
    ordinalFilter(tokens),
  ].filter(present);
}

function emptyFilter(tokens: readonly string[]): SubjectFilter | undefined {
  return tokens.includes("empty")
    ? {
        kind: "state",
        state: "empty",
        polarity: tokens.includes("not") ? "isNot" : "is",
      }
    : undefined;
}

function explicitZeroFilter(tokens: readonly string[]): SubjectFilter | undefined {
  return tokens.includes("explicit")
    ? {
        kind: "state",
        state: "explicitZero",
        polarity: "is",
      }
    : undefined;
}

function selectedFilter(tokens: readonly string[]): SubjectFilter | undefined {
  return tokens.includes("selected")
    ? {
        kind: "state",
        state: "selected",
        polarity: "is",
      }
    : undefined;
}

function ordinalFilter(tokens: readonly string[]): SubjectFilter | undefined {
  return tokens.includes("first")
    ? {
        kind: "ordinal",
        value: "first",
      }
    : undefined;
}

function modifiers(tokens: string | readonly string[]): readonly string[] {
  const values = typeof tokens === "string" ? tokenize(tokens) : tokens;

  return [
    values.includes("explicit") ? "explicit" : undefined,
    values.includes("selected") ? "selected" : undefined,
  ].filter(present);
}

function cardinality(input: {
  readonly filters: readonly SubjectFilter[];
  readonly quantifier: string | undefined;
  readonly tokens: readonly string[];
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
  readonly filters: readonly SubjectFilter[];
  readonly required: SubjectCardinality;
  readonly tokens: readonly string[];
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

function cardinalityDiagnostics(query: SubjectQuery): readonly SubjectDiagnostic[] {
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
  readonly code: string;
  readonly message: string;
  readonly span: TextSpan;
}): SubjectDiagnostic {
  return {
    id: [input.code, String(input.span.start), String(input.span.end)].join(":"),
    severity: "error",
    code: input.code,
    message: input.message,
    span: input.span,
  };
}

function stripDeterminer(tokens: readonly string[]): {
  readonly consumed: readonly string[];
  readonly tokens: readonly string[];
} {
  const [first] = tokens;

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

function quantifierFor(tokens: readonly string[]): string | undefined {
  const firstTwo = tokens.slice(0, 2).join(" ");
  const [first] = tokens;

  return quantifiers.includes(firstTwo as (typeof quantifiers)[number])
    ? firstTwo
    : first !== undefined && quantifiers.includes(first as (typeof quantifiers)[number])
      ? first
      : undefined;
}

function stripQuantifier(input: {
  readonly quantifier: string | undefined;
  readonly tokens: readonly string[];
}): {
  readonly consumed: readonly string[];
  readonly tokens: readonly string[];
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

function takeUntilBoundary(tokens: readonly string[]): readonly string[] {
  const index = tokens.findIndex((token) =>
    ["are", "because", "can", "do", "does", "is", "must", "should", "was", "were"].includes(token),
  );

  return index < 0 ? tokens : tokens.slice(0, index);
}

function tokenize(text: string): readonly string[] {
  return normalize(text)
    .replace(/[^a-z0-9'\s]/gu, " ")
    .split(/\s+/u)
    .filter((token) => token.length > 0);
}

function phrase(tokens: readonly string[]): string {
  return tokens.join(" ");
}

function termHead(input: {
  readonly termId: string;
  readonly text: string;
}): Extract<SubjectHead, { readonly kind: "term" }> {
  return {
    kind: "term",
    termId: input.termId,
    text: input.text,
  };
}

function idFor(input: { readonly kind: string; readonly span: TextSpan }): string {
  return [input.kind, String(input.span.start), String(input.span.end)].join(":");
}

function normalize(text: string): string {
  return text.trim().toLowerCase();
}

function present<T>(value: T | undefined): value is T {
  return value !== undefined;
}
