import type { OperationId } from "@aaw/aaw/operations/types";
import {
  dispatch,
  type DispatchCandidate,
  type DispatchDecision,
  type DispatchLayer,
  type DispatchSpecificity,
} from "@aaw/aaw/semantics/dispatch-prototype";

export const resourceRoles = [
  "create",
  "field",
  "input",
  "navigation",
  "option",
  "save",
  "status",
  "submit",
  "table",
] as const;

export type ResourceRole = (typeof resourceRoles)[number];

export type InteractionKind = "assertText" | "check" | "click" | "fill";

export type HandlerFamily = "action" | "assertion";

export type BindingBundle = {
  /**
   * PROVISIONAL INTERNAL IR: specificity metadata for the RFC-0010 integration slice.
   * This is not the consumer binding API or loader shape.
   */
  readonly __dispatch?: BindingDispatchMetadata;
  readonly handlers: HandlerRegistry;
  readonly resources: ResourceBundle;
};

export type ResourceBundle = {
  readonly affordances: Record<string, AffordanceBinding>;
  readonly terms: Record<string, Partial<Record<ResourceRole, BindingEntry>>>;
};

export type AffordanceBinding = {
  readonly phrases: readonly string[];
  readonly resources: Partial<Record<ResourceRole, BindingEntry>>;
};

export type BindingEntry = SelectorDescriptor | BindingTarget | BindingResolver;

export type SelectorDescriptor =
  | {
      readonly kind: "css";
      readonly value: string;
    }
  | {
      readonly kind: "role";
      readonly name?: string;
      readonly role: string;
    }
  | {
      readonly kind: "testId";
      readonly value: string;
    }
  | {
      readonly kind: "text";
      readonly value: string;
    };

export type BindingTarget = {
  readonly selector: SelectorDescriptor;
  readonly value?: string;
};

export type BindingResolver = (
  input: BindingResolverInput,
) => BindingTarget | SelectorDescriptor | undefined;

export type BindingResolverInput = {
  readonly affordanceId?: string;
  readonly role: ResourceRole;
  readonly termId?: string;
  readonly value?: string;
};

export type BindingResult = {
  readonly selector: string;
  readonly value?: string;
};

export type BindingDispatchMetadata = {
  readonly affordances?: Record<string, Partial<Record<ResourceRole, BindingDispatchHint>>>;
  readonly handlers?: Partial<
    Record<HandlerFamily, Partial<Record<OperationId, BindingDispatchHint>>>
  >;
  readonly terms?: Record<string, Partial<Record<ResourceRole, BindingDispatchHint>>>;
};

export type BindingDispatchHint = {
  readonly declarationId?: string;
  readonly layer?: DispatchLayer;
  readonly match?: Partial<DispatchSpecificity>;
  readonly moduleId?: string;
  readonly priority?: number;
  readonly sourceOrder?: number;
};

export type BindingDispatchResult<T> = {
  readonly decision: DispatchDecision;
  readonly value?: T;
};

export type ResolvedAffordance = {
  readonly binding: AffordanceBinding;
  readonly id: string;
};

export type HandlerRegistry = Partial<
  Record<HandlerFamily, Partial<Record<OperationId, HandlerEntry>>>
>;

export type HandlerEntry = HandlerPlan | HandlerResolver;

export type HandlerPlan = {
  readonly interaction: InteractionKind;
  readonly roles: readonly ResourceRole[];
  readonly value?: string;
};

export type HandlerResolver = (input: HandlerResolverInput) => HandlerPlan | undefined;

export type HandlerResolverInput = {
  readonly operationId: OperationId;
  readonly value?: string;
};

export const defaultBrowserHandlers: HandlerRegistry = {
  action: {
    check: {
      interaction: "check",
      roles: ["option"],
    },
    choose: {
      interaction: "click",
      roles: ["navigation"],
    },
    create: {
      interaction: "click",
      roles: ["create"],
    },
    fill: {
      interaction: "fill",
      roles: ["field"],
    },
    open: {
      interaction: "click",
      roles: ["navigation"],
    },
    save: {
      interaction: "click",
      roles: ["submit", "save"],
    },
    write: {
      interaction: "fill",
      roles: ["input"],
    },
  },
  assertion: {
    appear: {
      interaction: "assertText",
      roles: ["status"],
    },
    contain: {
      interaction: "assertText",
      roles: ["table"],
    },
  },
};

export function term(input: {
  readonly binding: BindingBundle;
  readonly operationId?: OperationId | undefined;
  readonly role: ResourceRole;
  readonly termId: string;
  readonly value?: string | undefined;
}): BindingResult | undefined {
  return resolveTerm(input).value;
}

export function affordance(input: {
  readonly affordanceId: string;
  readonly binding: BindingBundle;
  readonly operationId?: OperationId | undefined;
  readonly role: ResourceRole;
  readonly value?: string | undefined;
}): BindingResult | undefined {
  return resolveAffordance({
    ...input,
    text: undefined,
  }).value;
}

export function affordances(input: {
  readonly binding: BindingBundle;
  readonly text: string;
}): readonly ResolvedAffordance[] {
  return Object.entries(input.binding.resources.affordances)
    .filter(([, candidate]) =>
      candidate.phrases.some((phrase) =>
        includes({
          haystack: input.text,
          needle: phrase,
        }),
      ),
    )
    .map(([id, binding]) => ({
      binding,
      id,
    }));
}

export function handler(input: {
  readonly binding: BindingBundle;
  readonly family: HandlerFamily;
  readonly operationId: OperationId;
  readonly value?: string | undefined;
}): HandlerPlan | undefined {
  return resolveHandler(input).value;
}

export function resolveHandler(input: {
  readonly binding: BindingBundle;
  readonly family: HandlerFamily;
  readonly operationId: OperationId;
  readonly value?: string | undefined;
}): BindingDispatchResult<HandlerPlan> {
  const consumerEntry = input.binding.handlers[input.family]?.[input.operationId];
  const defaultEntry = defaultBrowserHandlers[input.family]?.[input.operationId];
  const resolverInput = {
    operationId: input.operationId,
    ...(input.value === undefined ? {} : { value: input.value }),
  };
  const consumerPlan = handlerPlan({ entry: consumerEntry, input: resolverInput });
  const defaultPlan = handlerPlan({ entry: defaultEntry, input: resolverInput });
  const candidates: readonly BindingCandidate<HandlerPlan>[] = [
    ...(consumerPlan === undefined || consumerEntry === defaultEntry
      ? []
      : [
          {
            candidate: candidate({
              fallback: {
                declarationId: `consumer.handler.${input.family}`,
                id: `consumer.handler.${input.family}.${input.operationId}`,
                layer: "consumer",
                match: handlerMatch(input),
                moduleId: "consumer.binding",
                sourceOrder: 0,
              },
              hint: input.binding.__dispatch?.handlers?.[input.family]?.[input.operationId],
            }),
            value: consumerPlan,
          },
        ]),
    ...(defaultPlan === undefined
      ? []
      : [
          {
            candidate: candidate({
              fallback: {
                declarationId: `default.handler.${input.family}`,
                id: `default.handler.${input.family}.${input.operationId}`,
                layer: "default",
                match: {
                  ...handlerMatch(input),
                  scope: "global",
                },
                moduleId: "default.browser",
                sourceOrder: 0,
              },
            }),
            value: defaultPlan,
          },
        ]),
  ];

  return select(candidates);
}

export function resolveTerm(input: {
  readonly binding: BindingBundle;
  readonly operationId?: OperationId | undefined;
  readonly role: ResourceRole;
  readonly termId: string;
  readonly value?: string | undefined;
}): BindingDispatchResult<BindingResult> {
  const output = entry({
    entry: input.binding.resources.terms[input.termId]?.[input.role],
    input: {
      role: input.role,
      termId: input.termId,
      ...(input.value === undefined ? {} : { value: input.value }),
    },
  });
  const hint = input.binding.__dispatch?.terms?.[input.termId]?.[input.role];
  const candidates =
    output === undefined
      ? []
      : [
          {
            candidate: candidate({
              fallback: {
                declarationId: `consumer.term.${input.termId}`,
                id: `consumer.term.${input.termId}.${input.role}`,
                layer: "consumer",
                match: resourceMatch({
                  operationId: input.operationId,
                  role: input.role,
                  subject: "term",
                  value: input.value,
                }),
                moduleId: "consumer.binding",
                sourceOrder: 0,
              },
              hint,
            }),
            value: output,
          },
        ];

  return select(candidates);
}

export function resolveAffordance(input: {
  readonly affordanceId?: string | undefined;
  readonly binding: BindingBundle;
  readonly operationId?: OperationId | undefined;
  readonly role: ResourceRole;
  readonly text?: string | undefined;
  readonly value?: string | undefined;
}): BindingDispatchResult<BindingResult & { readonly affordanceId: string }> {
  const candidates = Object.entries(input.binding.resources.affordances)
    .filter(([affordanceId, affordance]) =>
      input.affordanceId === undefined
        ? input.text === undefined || matchesAffordance({ affordance, text: input.text })
        : affordanceId === input.affordanceId,
    )
    .flatMap(([affordanceId, affordance], sourceOrder) => {
      const output = entry({
        entry: affordance.resources[input.role],
        input: {
          affordanceId,
          role: input.role,
          ...(input.value === undefined ? {} : { value: input.value }),
        },
      });
      const hint = input.binding.__dispatch?.affordances?.[affordanceId]?.[input.role];

      return output === undefined
        ? []
        : [
            {
              candidate: candidate({
                fallback: {
                  declarationId: `consumer.affordance.${affordanceId}`,
                  id: `consumer.affordance.${affordanceId}.${input.role}`,
                  layer: "consumer",
                  match: resourceMatch({
                    operationId: input.operationId,
                    role: input.role,
                    subject: "term",
                    value: input.value,
                  }),
                  moduleId: "consumer.binding",
                  sourceOrder,
                },
                hint,
              }),
              value: {
                ...output,
                affordanceId,
              },
            },
          ];
    });

  return select(candidates);
}

function entry(input: {
  readonly entry: BindingEntry | undefined;
  readonly input: BindingResolverInput;
}): BindingResult | undefined {
  const output = typeof input.entry === "function" ? input.entry(input.input) : input.entry;

  return output === undefined
    ? undefined
    : "selector" in output
      ? {
          selector: selector(output.selector),
          ...(output.value === undefined ? {} : { value: output.value }),
        }
      : {
          selector: selector(output),
        };
}

type BindingCandidate<T> = {
  readonly candidate: DispatchCandidate;
  readonly value: T;
};

function select<T>(candidates: readonly BindingCandidate<T>[]): BindingDispatchResult<T> {
  const decision = dispatch({
    candidates: candidates.map((candidate) => candidate.candidate),
  });
  const value = candidates.find((candidate) => candidate.candidate.id === decision.selected)?.value;

  return value === undefined
    ? {
        decision,
      }
    : {
        decision,
        value,
      };
}

function candidate(input: {
  readonly fallback: DispatchCandidate;
  readonly hint?: BindingDispatchHint | undefined;
}): DispatchCandidate {
  return {
    ...input.fallback,
    ...(input.hint?.declarationId === undefined ? {} : { declarationId: input.hint.declarationId }),
    ...(input.hint?.layer === undefined ? {} : { layer: input.hint.layer }),
    match: {
      ...input.fallback.match,
      ...input.hint?.match,
      guard: {
        ...input.fallback.match.guard,
        ...input.hint?.match?.guard,
      },
    },
    ...(input.hint?.moduleId === undefined ? {} : { moduleId: input.hint.moduleId }),
    ...(input.hint?.priority === undefined ? {} : { priority: input.hint.priority }),
    ...(input.hint?.sourceOrder === undefined ? {} : { sourceOrder: input.hint.sourceOrder }),
  };
}

function handlerPlan(input: {
  readonly entry: HandlerEntry | undefined;
  readonly input: HandlerResolverInput;
}): HandlerPlan | undefined {
  return typeof input.entry === "function" ? input.entry(input.input) : input.entry;
}

function handlerMatch(input: { readonly value?: string | undefined }): DispatchSpecificity {
  return {
    guard: guard(input),
    operation: "exact",
    role: "any",
    scope: "project",
    subject: "any",
  };
}

function resourceMatch(input: {
  readonly operationId?: OperationId | undefined;
  readonly role: ResourceRole;
  readonly subject: DispatchSpecificity["subject"];
  readonly value?: string | undefined;
}): DispatchSpecificity {
  return {
    guard: guard(input),
    operation: input.operationId === undefined ? "any" : "exact",
    role: "exact-role",
    scope: "project",
    subject: input.subject,
  };
}

function guard(input: { readonly value?: string | undefined }): DispatchSpecificity["guard"] {
  return input.value === undefined
    ? {
        level: "any",
      }
    : {
        level: "value-presence",
      };
}

function matchesAffordance(input: {
  readonly affordance: AffordanceBinding;
  readonly text: string;
}): boolean {
  return input.affordance.phrases.some((phrase) =>
    includes({
      haystack: input.text,
      needle: phrase,
    }),
  );
}

function selector(input: SelectorDescriptor): string {
  switch (input.kind) {
    case "css":
      return input.value;
    case "role":
      return input.name === undefined
        ? `role=${input.role}`
        : `role=${input.role}[name=${JSON.stringify(input.name)}]`;
    case "testId":
      return `[data-testid=${JSON.stringify(input.value)}]`;
    case "text":
      return `text=${input.value}`;
  }
}

function includes(input: { readonly haystack: string; readonly needle: string }): boolean {
  return normalize(input.haystack).includes(normalize(input.needle));
}

function normalize(text: string): string {
  return text.trim().toLowerCase();
}
