import { analyze as analyzeSubject } from "./subject-prototype.js";
import type { SubjectDiagnostic, SubjectQuery } from "./subject-prototype.js";

export type ControlFlowPrototypeArtifact = {
  schemaVersion: "control-flow-prototype/v0";
  source: {
    text: string;
  };
  nodes: ControlFlowNode[];
  diagnostics: ControlFlowDiagnostic[];
};

export type ControlFlowNode = BranchNode | WithinNode;

export type BranchNode = {
  id: string;
  kind: "branch";
  operator: "ifThen";
  condition: ControlFlowCondition;
  consequent: ControlFlowClause;
  span: TextSpan;
};

export type WithinNode = {
  id: string;
  kind: "temporal";
  operator: "within";
  duration: Duration;
  body: ControlFlowClause;
  span: TextSpan;
};

export type Duration = {
  amount: number;
  unit: "second" | "minute";
};

export type ControlFlowClause = {
  text: string;
  span: TextSpan;
};

export type ControlFlowCondition = ControlFlowClause & {
  diagnostics: ControlFlowDiagnostic[];
  subject?: SubjectQuery;
  predicate?: ControlFlowPredicate;
};

export type ControlFlowPredicate = ControlFlowStatePredicate | ControlFlowTransitivePredicate;

export type ControlFlowStatePredicate = {
  operator: "state";
  polarity: "is" | "isNot";
  value?: "active" | "empty" | "explicitZero" | "off" | "on" | "selected";
};

export type ControlFlowTransitivePredicate = {
  operator: "transitive";
  verb: "leave";
  object: SubjectQuery;
  complement: ControlFlowStatePredicate;
};

export type ControlFlowDiagnostic = {
  id: string;
  severity: "error" | "warning" | "info";
  code: string;
  message: string;
  span: TextSpan;
};

export type TextSpan = {
  start: number;
  end: number;
  text: string;
};

type PredicateParts = {
  subject: TextSpan;
  predicate: PredicateDraft;
};

type PredicateDraft = ControlFlowStatePredicate | ControlFlowTransitivePredicateDraft;

type ControlFlowTransitivePredicateDraft = {
  operator: "transitive";
  verb: "leave";
  object: TextSpan;
  complement: ControlFlowStatePredicate;
};

type PredicateResult = {
  diagnostics: ControlFlowDiagnostic[];
  predicate?: ControlFlowPredicate;
};

export function analyze(input: { text: string }): ControlFlowPrototypeArtifact {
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

function ifThenNodes(text: string): BranchNode[] {
  return matches(/\bIf\s+(.+?),\s+then\s+(.+?)(?:\.|$)/giu, text).map((match) => {
    const condition = conditionClause(groupClause({ group: 1, match }));
    const consequent = groupClause({ group: 2, match });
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

function predicateFromParts(input: { offset: number; parts: PredicateParts }): PredicateResult {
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

function transitivePredicateFromDraft(input: {
  draft: ControlFlowTransitivePredicateDraft;
  offset: number;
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
  artifact: ReturnType<typeof analyzeSubject>;
  offset: number;
}): ControlFlowDiagnostic[] {
  return input.artifact.diagnostics.map((diagnostic) =>
    controlFlowDiagnosticFromSubject({
      diagnostic,
      offset: input.offset,
    }),
  );
}

function controlFlowDiagnosticFromSubject(input: {
  diagnostic: SubjectDiagnostic;
  offset: number;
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

function shiftSubjectQuery(input: { offset: number; query: SubjectQuery }): SubjectQuery {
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

function shiftSpan(input: { offset: number; span: TextSpan }): TextSpan {
  return {
    start: input.span.start + input.offset,
    end: input.span.end + input.offset,
    text: input.span.text,
  };
}

function controlFlowNodeDiagnostics(node: ControlFlowNode): ControlFlowDiagnostic[] {
  return node.kind === "branch" ? node.condition.diagnostics : [];
}

function withinNodes(text: string): WithinNode[] {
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

function diagnosticsFor(text: string): ControlFlowDiagnostic[] {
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

function startsWithIf(text: string): boolean {
  return /^if\b/iu.test(text.trim());
}

function controlWords(text: string): string[] {
  return [...text.matchAll(/\b(if|within|after|until|for each)\b/giu)].map((match) =>
    normalize(match[0]),
  );
}

function groupClause(input: { group: number; match: RegExpMatchArray }): ControlFlowClause {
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

function groupStart(input: { group: number; match: RegExpMatchArray; text: string }): number {
  const source = input.match[0];
  const precedingGroups = range(input.group - 1).map((index) => input.match[index + 1] ?? "");
  const precedingLength = precedingGroups.reduce(
    (length, group) => source.indexOf(group, length) + group.length,
    0,
  );
  const localStart = source.indexOf(input.text, precedingLength);

  return (input.match.index ?? 0) + localStart;
}

function range(length: number): number[] {
  return Array.from({ length }, (_, index) => index);
}

function singularUnit(unit: string): Duration["unit"] {
  return normalize(unit).startsWith("minute") ? "minute" : "second";
}

function matches(pattern: RegExp, text: string): RegExpMatchArray[] {
  return [...text.matchAll(pattern)];
}

function spanFor(match: RegExpMatchArray): TextSpan {
  const start = match.index ?? 0;
  const text = match[0];

  return {
    start,
    end: start + text.length,
    text,
  };
}

function fullSpan(text: string): TextSpan {
  return {
    start: 0,
    end: text.length,
    text,
  };
}

function idFor(input: { kind: string; span: TextSpan }): string {
  return [input.kind, String(input.span.start), String(input.span.end)].join(":");
}

function normalize(text: string): string {
  return text.trim().toLowerCase();
}
