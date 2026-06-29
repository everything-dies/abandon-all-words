import { analyze as analyzeSubject } from "./subject-prototype.js";
import type { SubjectDiagnostic, SubjectQuery } from "./subject-prototype.js";

export type ControlFlowPrototypeArtifact = {
  readonly schemaVersion: "control-flow-prototype/v0";
  readonly source: {
    readonly text: string;
  };
  readonly nodes: readonly ControlFlowNode[];
  readonly diagnostics: readonly ControlFlowDiagnostic[];
};

export type ControlFlowNode = BranchNode | WithinNode;

export type BranchNode = {
  readonly id: string;
  readonly kind: "branch";
  readonly operator: "ifThen";
  readonly condition: ControlFlowCondition;
  readonly consequent: ControlFlowConsequent;
  readonly span: TextSpan;
};

export type WithinNode = {
  readonly id: string;
  readonly kind: "temporal";
  readonly operator: "within";
  readonly duration: Duration;
  readonly body: ControlFlowClause;
  readonly span: TextSpan;
};

export type Duration = {
  readonly amount: number;
  readonly unit: "second" | "minute";
};

export type ControlFlowClause = {
  readonly text: string;
  readonly span: TextSpan;
};

export type ControlFlowCondition = ControlFlowClause & {
  readonly diagnostics: readonly ControlFlowDiagnostic[];
  readonly subject?: SubjectQuery;
  readonly predicate?: ControlFlowPredicate;
};

export type ControlFlowConsequent = ControlFlowClause & {
  readonly diagnostics: readonly ControlFlowDiagnostic[];
  readonly effect?: ControlFlowEffect;
};

export type ControlFlowEffect = {
  readonly actor: SubjectQuery;
  readonly operation: "provide";
  readonly object: SubjectQuery;
  readonly modality?: ControlFlowEffectModality;
  readonly references?: readonly ControlFlowReference[];
};

export type ControlFlowReference = {
  readonly antecedent: "condition.predicate.object" | "condition.subject";
  readonly antecedentId: string;
  readonly kind: "anaphora";
  readonly marker: "that";
  readonly span: TextSpan;
  readonly target: "object";
};

export type ControlFlowEffectModality = "can" | "should" | "must" | "will";

export type ControlFlowPredicate = ControlFlowStatePredicate | ControlFlowTransitivePredicate;

export type ControlFlowStatePredicate = {
  readonly operator: "state";
  readonly polarity: "is" | "isNot";
  readonly value?: "active" | "empty" | "explicitZero" | "off" | "on" | "selected";
};

export type ControlFlowTransitivePredicate = {
  readonly operator: "transitive";
  readonly verb: "leave";
  readonly object: SubjectQuery;
  readonly complement: ControlFlowStatePredicate;
};

export type ControlFlowDiagnostic = {
  readonly id: string;
  readonly severity: "error" | "warning" | "info";
  readonly code: string;
  readonly message: string;
  readonly span: TextSpan;
};

export type TextSpan = {
  readonly start: number;
  readonly end: number;
  readonly text: string;
};

type PredicateParts = {
  readonly subject: TextSpan;
  readonly predicate: PredicateDraft;
};

type PredicateDraft = ControlFlowStatePredicate | ControlFlowTransitivePredicateDraft;

type ControlFlowTransitivePredicateDraft = {
  readonly operator: "transitive";
  readonly verb: "leave";
  readonly object: TextSpan;
  readonly complement: ControlFlowStatePredicate;
};

type PredicateResult = {
  readonly diagnostics: readonly ControlFlowDiagnostic[];
  readonly predicate?: ControlFlowPredicate;
};

type EffectParts = {
  readonly actor: TextSpan;
  readonly object: TextSpan;
  readonly operation: ControlFlowEffect["operation"];
  readonly modality?: ControlFlowEffectModality;
};

type EffectSubjectResult = {
  readonly diagnostics: readonly ControlFlowDiagnostic[];
  readonly query?: SubjectQuery;
};

type EffectReferenceResult = {
  readonly diagnostics: readonly ControlFlowDiagnostic[];
  readonly reference?: ControlFlowReference;
};

type EffectResult = {
  readonly diagnostics: readonly ControlFlowDiagnostic[];
  readonly effect?: ControlFlowEffect;
};

export function analyze(input: { readonly text: string }): ControlFlowPrototypeArtifact {
  const nodes = [...ifThenNodes(input.text), ...withinNodes(input.text)];
  const diagnostics =
    nodes.length === 0 ? diagnosticsFor(input.text) : nodes.flatMap(controlFlowNodeDiagnostics);

  return {
    schemaVersion: "control-flow-prototype/v0",
    source: {
      text: input.text,
    },
    nodes,
    diagnostics,
  };
}

function ifThenNodes(text: string): readonly BranchNode[] {
  return matches(/\bIf\s+(.+?),\s+then\s+(.+?)(?:\.|$)/giu, text).map((match) => {
    const condition = conditionClause(groupClause({ group: 1, match }));
    const consequent = consequentClause({
      clause: groupClause({ group: 2, match }),
      condition,
    });
    const span = spanFor(match);

    return {
      id: idFor({ kind: "control", span }),
      kind: "branch",
      operator: "ifThen",
      condition,
      consequent,
      span,
    };
  });
}

function consequentClause(input: {
  readonly clause: ControlFlowClause;
  readonly condition: ControlFlowCondition;
}): ControlFlowConsequent {
  const { clause } = input;
  const parts = effectParts(clause);
  const result =
    parts === undefined
      ? {
          diagnostics: [unsupportedEffectDiagnostic(clause)],
        }
      : effectFromParts({
          condition: input.condition,
          offset: clause.span.start,
          parts,
        });

  return {
    text: clause.text,
    span: clause.span,
    diagnostics: result.diagnostics,
    ...(result.effect === undefined ? {} : { effect: result.effect }),
  };
}

function conditionClause(clause: ControlFlowClause): ControlFlowCondition {
  const blocked = subjectDiagnostics({
    artifact: analyzeSubject({ text: clause.text }),
    offset: clause.span.start,
  }).filter((diagnostic) => diagnostic.severity === "error");
  const parts = predicateParts(clause);
  const subjectOffset =
    parts === undefined ? clause.span.start : clause.span.start + parts.subject.start;
  const subjectArtifact =
    blocked.length > 0 || parts === undefined
      ? undefined
      : analyzeSubject({ text: parts.subject.text });
  const subjectDiagnosticsForParts =
    subjectArtifact === undefined
      ? []
      : subjectDiagnostics({
          artifact: subjectArtifact,
          offset: subjectOffset,
        });
  const [subject] = subjectArtifact?.queries ?? [];
  const shiftedSubject =
    subject === undefined
      ? undefined
      : shiftSubjectQuery({
          offset: subjectOffset,
          query: subject,
        });
  const predicate =
    parts === undefined || shiftedSubject === undefined
      ? undefined
      : predicateFromParts({
          offset: clause.span.start,
          parts,
        });
  const diagnostics =
    blocked.length > 0
      ? blocked
      : [...subjectDiagnosticsForParts, ...(predicate?.diagnostics ?? [])];

  return {
    text: clause.text,
    span: clause.span,
    diagnostics,
    ...(shiftedSubject === undefined ? {} : { subject: shiftedSubject }),
    ...(predicate?.predicate === undefined ? {} : { predicate: predicate.predicate }),
  };
}

function predicateParts(clause: ControlFlowClause): PredicateParts | undefined {
  return statePredicateParts(clause) ?? transitivePredicateParts(clause);
}

function statePredicateParts(clause: ControlFlowClause): PredicateParts | undefined {
  const match =
    /^(.*?)\s+(?:is|are|was|were|remains?|stays?)\s+(not\s+)?(active|empty|explicit(?:\s+zero)?|off|on|selected)$/iu.exec(
      clause.text,
    );
  const subjectText = match?.[1];
  const predicateText = match?.[3];
  const subjectStart = subjectText === undefined ? -1 : clause.text.indexOf(subjectText);

  return subjectText === undefined || predicateText === undefined || subjectStart < 0
    ? undefined
    : {
        subject: {
          start: subjectStart,
          end: subjectStart + subjectText.length,
          text: subjectText,
        },
        predicate: {
          operator: "state",
          polarity: match?.[2] === undefined ? "is" : "isNot",
          value: predicateValue(predicateText),
        },
      };
}

function transitivePredicateParts(clause: ControlFlowClause): PredicateParts | undefined {
  const match =
    /^(.*?)\s+(?:leaves?|left)\s+(.+?)\s+(not\s+)?(active|empty|explicit(?:\s+zero)?|off|on|selected)$/iu.exec(
      clause.text,
    );
  const subjectText = match?.[1];
  const objectText = match?.[2];
  const stateText = match?.[4];
  const subjectStart = subjectText === undefined ? -1 : clause.text.indexOf(subjectText);
  const objectStart =
    objectText === undefined || subjectText === undefined
      ? -1
      : clause.text.indexOf(objectText, subjectStart + subjectText.length);

  return subjectText === undefined ||
    objectText === undefined ||
    stateText === undefined ||
    subjectStart < 0 ||
    objectStart < 0
    ? undefined
    : {
        subject: {
          start: subjectStart,
          end: subjectStart + subjectText.length,
          text: subjectText,
        },
        predicate: {
          operator: "transitive",
          verb: "leave",
          object: {
            start: objectStart,
            end: objectStart + objectText.length,
            text: objectText,
          },
          complement: {
            operator: "state",
            polarity: match?.[3] === undefined ? "is" : "isNot",
            value: predicateValue(stateText),
          },
        },
      };
}

function predicateFromParts(input: {
  readonly offset: number;
  readonly parts: PredicateParts;
}): PredicateResult {
  return input.parts.predicate.operator === "state"
    ? {
        diagnostics: [],
        predicate: input.parts.predicate,
      }
    : transitivePredicateFromDraft({
        draft: input.parts.predicate,
        offset: input.offset,
      });
}

function effectParts(clause: ControlFlowClause): EffectParts | undefined {
  const match = /^(.*?)\s+(?:(can|should|must|will)\s+)?provides?\s+(.+)$/iu.exec(clause.text);
  const actorText = match?.[1];
  const modalityText = match?.[2];
  const objectText = match?.[3];
  const actorStart = actorText === undefined ? -1 : clause.text.indexOf(actorText);
  const objectStart =
    actorText === undefined || objectText === undefined
      ? -1
      : clause.text.indexOf(objectText, actorStart + actorText.length);

  return actorText === undefined || objectText === undefined || actorStart < 0 || objectStart < 0
    ? undefined
    : {
        actor: {
          start: actorStart,
          end: actorStart + actorText.length,
          text: actorText,
        },
        object: {
          start: objectStart,
          end: objectStart + objectText.length,
          text: objectText,
        },
        operation: "provide",
        ...(modalityText === undefined
          ? {}
          : { modality: modalityText as ControlFlowEffectModality }),
      };
}

function effectFromParts(input: {
  readonly condition: ControlFlowCondition;
  readonly offset: number;
  readonly parts: EffectParts;
}): EffectResult {
  const actor = effectSubject({
    offset: input.offset,
    span: input.parts.actor,
  });
  const object = effectSubject({
    offset: input.offset,
    span: input.parts.object,
  });
  const reference =
    object.query === undefined
      ? {
          diagnostics: [],
        }
      : objectReference({
          condition: input.condition,
          object: object.query,
        });
  const diagnostics = [...actor.diagnostics, ...object.diagnostics, ...reference.diagnostics];
  const hasError = diagnostics.some((diagnostic) => diagnostic.severity === "error");

  return actor.query === undefined || object.query === undefined || hasError
    ? {
        diagnostics,
      }
    : {
        diagnostics,
        effect: {
          actor: actor.query,
          operation: input.parts.operation,
          object: object.query,
          ...(input.parts.modality === undefined ? {} : { modality: input.parts.modality }),
          ...(reference.reference === undefined ? {} : { references: [reference.reference] }),
        },
      };
}

function objectReference(input: {
  readonly condition: ControlFlowCondition;
  readonly object: SubjectQuery;
}): EffectReferenceResult {
  return anaphoraMarker(input.object) === undefined
    ? {
        diagnostics: [],
      }
    : anaphoraReference(input);
}

function anaphoraReference(input: {
  readonly condition: ControlFlowCondition;
  readonly object: SubjectQuery;
}): EffectReferenceResult {
  const objectTermId = input.object.head.kind === "term" ? input.object.head.termId : undefined;
  const antecedent =
    objectTermId === undefined
      ? undefined
      : conditionAntecedents(input.condition).find(
          (candidate) =>
            candidate.query.head.kind === "term" && candidate.query.head.termId === objectTermId,
        );

  return antecedent === undefined
    ? {
        diagnostics: [unresolvedAnaphoraDiagnostic(input.object)],
      }
    : {
        diagnostics: [],
        reference: {
          antecedent: antecedent.kind,
          antecedentId: antecedent.query.id,
          kind: "anaphora",
          marker: "that",
          span: input.object.span,
          target: "object",
        },
      };
}

function conditionAntecedents(condition: ControlFlowCondition): readonly {
  readonly kind: ControlFlowReference["antecedent"];
  readonly query: SubjectQuery;
}[] {
  return [
    condition.predicate?.operator === "transitive"
      ? {
          kind: "condition.predicate.object" as const,
          query: condition.predicate.object,
        }
      : undefined,
    condition.subject === undefined
      ? undefined
      : {
          kind: "condition.subject" as const,
          query: condition.subject,
        },
  ].filter((antecedent): antecedent is NonNullable<typeof antecedent> => antecedent !== undefined);
}

function anaphoraMarker(query: SubjectQuery): "that" | undefined {
  return /^that\b/iu.test(query.text.trim()) ? "that" : undefined;
}

function effectSubject(input: {
  readonly offset: number;
  readonly span: TextSpan;
}): EffectSubjectResult {
  const artifact = analyzeSubject({ text: input.span.text });
  const offset = input.offset + input.span.start;
  const diagnostics = subjectDiagnostics({
    artifact,
    offset,
  });
  const [query] = artifact.queries;

  return query === undefined
    ? {
        diagnostics,
      }
    : {
        diagnostics,
        query: shiftSubjectQuery({
          offset,
          query,
        }),
      };
}

function transitivePredicateFromDraft(input: {
  readonly draft: ControlFlowTransitivePredicateDraft;
  readonly offset: number;
}): PredicateResult {
  const objectArtifact = analyzeSubject({ text: input.draft.object.text });
  const objectOffset = input.offset + input.draft.object.start;
  const diagnostics = subjectDiagnostics({
    artifact: objectArtifact,
    offset: objectOffset,
  });
  const [object] = objectArtifact.queries;
  const shiftedObject =
    object === undefined
      ? undefined
      : shiftSubjectQuery({
          offset: objectOffset,
          query: object,
        });

  return shiftedObject === undefined
    ? {
        diagnostics,
      }
    : {
        diagnostics,
        predicate: {
          operator: "transitive",
          verb: input.draft.verb,
          object: shiftedObject,
          complement: input.draft.complement,
        },
      };
}

function predicateValue(value: string): NonNullable<ControlFlowStatePredicate["value"]> {
  const normalized = normalize(value).replace(/\s+/gu, " ");

  return normalized === "explicit" || normalized === "explicit zero"
    ? "explicitZero"
    : (normalized as NonNullable<ControlFlowStatePredicate["value"]>);
}

function subjectDiagnostics(input: {
  readonly artifact: ReturnType<typeof analyzeSubject>;
  readonly offset: number;
}): readonly ControlFlowDiagnostic[] {
  return input.artifact.diagnostics.map((diagnostic) =>
    controlFlowDiagnosticFromSubject({
      diagnostic,
      offset: input.offset,
    }),
  );
}

function controlFlowDiagnosticFromSubject(input: {
  readonly diagnostic: SubjectDiagnostic;
  readonly offset: number;
}): ControlFlowDiagnostic {
  const span = shiftSpan({
    offset: input.offset,
    span: input.diagnostic.span,
  });

  return {
    id: [input.diagnostic.code, String(span.start), String(span.end)].join(":"),
    severity: input.diagnostic.severity,
    code: input.diagnostic.code,
    message: input.diagnostic.message,
    span,
  };
}

function shiftSubjectQuery(input: {
  readonly offset: number;
  readonly query: SubjectQuery;
}): SubjectQuery {
  const span = shiftSpan({
    offset: input.offset,
    span: input.query.span,
  });

  return {
    ...input.query,
    id: idFor({ kind: "subject", span }),
    span,
  };
}

function shiftSpan(input: { readonly offset: number; readonly span: TextSpan }): TextSpan {
  return {
    start: input.span.start + input.offset,
    end: input.span.end + input.offset,
    text: input.span.text,
  };
}

function controlFlowNodeDiagnostics(node: ControlFlowNode): readonly ControlFlowDiagnostic[] {
  return node.kind === "branch"
    ? [...node.condition.diagnostics, ...node.consequent.diagnostics]
    : [];
}

function withinNodes(text: string): readonly WithinNode[] {
  return matches(/\bWithin\s+(\d+)\s+(seconds?|minutes?),\s+(.+?)(?:\.|$)/giu, text).map(
    (match) => {
      const amount = Number(match[1] ?? "0");
      const unit = singularUnit(match[2] ?? "seconds");
      const body = groupClause({ group: 3, match });
      const span = spanFor(match);

      return {
        id: idFor({ kind: "control", span }),
        kind: "temporal",
        operator: "within",
        duration: {
          amount,
          unit,
        },
        body,
        span,
      };
    },
  );
}

function diagnosticsFor(text: string): readonly ControlFlowDiagnostic[] {
  return startsWithIf(text)
    ? [
        {
          id: "control:if:missing-then",
          severity: "warning",
          code: "control_flow.if_then.missing_then",
          message: 'Use controlled form "If <condition>, then <action or expectation>."',
          span: fullSpan(text),
        },
      ]
    : controlWords(text).map((word) => ({
        id: `control:${word}:unsupported`,
        severity: "warning" as const,
        code: "control_flow.unsupported_shape",
        message: `Control-flow word "${word}" was found, but it does not match a supported controlled-NL form.`,
        span: fullSpan(text),
      }));
}

function unsupportedEffectDiagnostic(clause: ControlFlowClause): ControlFlowDiagnostic {
  return {
    id: [
      "control_flow.effect.unsupported",
      String(clause.span.start),
      String(clause.span.end),
    ].join(":"),
    severity: "error",
    code: "control_flow.effect.unsupported",
    message: `Consequent "${clause.text}" does not match supported effect form "<actor> can provide <object>".`,
    span: clause.span,
  };
}

function unresolvedAnaphoraDiagnostic(query: SubjectQuery): ControlFlowDiagnostic {
  return {
    id: ["control_flow.anaphora.unresolved", String(query.span.start), String(query.span.end)].join(
      ":",
    ),
    severity: "error",
    code: "control_flow.anaphora.unresolved",
    message: `Anaphoric subject "${query.text}" has no matching antecedent in the branch condition.`,
    span: query.span,
  };
}

function startsWithIf(text: string): boolean {
  return /^if\b/iu.test(text.trim());
}

function controlWords(text: string): readonly string[] {
  return [...text.matchAll(/\b(if|within|after|until|for each)\b/giu)].map((match) =>
    normalize(match[0]),
  );
}

function groupClause(input: {
  readonly group: number;
  readonly match: RegExpMatchArray;
}): ControlFlowClause {
  const text = input.match[input.group] ?? "";
  const start = groupStart({
    group: input.group,
    match: input.match,
    text,
  });

  return {
    text,
    span: {
      start,
      end: start + text.length,
      text,
    },
  };
}

function groupStart(input: {
  readonly group: number;
  readonly match: RegExpMatchArray;
  readonly text: string;
}): number {
  const [source] = input.match;
  const precedingGroups = range(input.group - 1).map((index) => input.match[index + 1] ?? "");
  const precedingLength = precedingGroups.reduce(
    (length, group) => source.indexOf(group, length) + group.length,
    0,
  );
  const localStart = source.indexOf(input.text, precedingLength);

  return (input.match.index ?? 0) + localStart;
}

function range(length: number): readonly number[] {
  return Array.from({ length }, (_, index) => index);
}

function singularUnit(unit: string): Duration["unit"] {
  return normalize(unit).startsWith("minute") ? "minute" : "second";
}

function matches(pattern: RegExp, text: string): readonly RegExpMatchArray[] {
  return [...text.matchAll(pattern)];
}

function spanFor(match: RegExpMatchArray): TextSpan {
  const start = match.index ?? 0;
  const [text] = match;

  return {
    start,
    end: start + (text?.length ?? 0),
    text: text ?? "",
  };
}

function fullSpan(text: string): TextSpan {
  return {
    start: 0,
    end: text.length,
    text,
  };
}

function idFor(input: { readonly kind: string; readonly span: TextSpan }): string {
  return [input.kind, String(input.span.start), String(input.span.end)].join(":");
}

function normalize(text: string): string {
  return text.trim().toLowerCase();
}
