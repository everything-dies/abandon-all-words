import type { OperationId } from "../operations/types.js";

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
  handlers: HandlerRegistry;
  resources: ResourceBundle;
};

export type ResourceBundle = {
  affordances: Record<string, AffordanceBinding>;
  terms: Record<string, Partial<Record<ResourceRole, BindingEntry>>>;
};

export type AffordanceBinding = {
  phrases: string[];
  resources: Partial<Record<ResourceRole, BindingEntry>>;
};

export type BindingEntry = SelectorDescriptor | BindingTarget | BindingResolver;

export type SelectorDescriptor =
  | {
      kind: "css";
      value: string;
    }
  | {
      kind: "role";
      name?: string;
      role: string;
    }
  | {
      kind: "testId";
      value: string;
    }
  | {
      kind: "text";
      value: string;
    };

export type BindingTarget = {
  selector: SelectorDescriptor;
  value?: string;
};

export type BindingResolver = (
  input: BindingResolverInput,
) => BindingTarget | SelectorDescriptor | undefined;

export type BindingResolverInput = {
  affordanceId?: string;
  role: ResourceRole;
  termId?: string;
  value?: string;
};

export type BindingResult = {
  selector: string;
  value?: string;
};

export type ResolvedAffordance = {
  binding: AffordanceBinding;
  id: string;
};

export type HandlerRegistry = Partial<
  Record<HandlerFamily, Partial<Record<OperationId, HandlerEntry>>>
>;

export type HandlerEntry = HandlerPlan | HandlerResolver;

export type HandlerPlan = {
  interaction: InteractionKind;
  roles: ResourceRole[];
  value?: string;
};

export type HandlerResolver = (input: HandlerResolverInput) => HandlerPlan | undefined;

export type HandlerResolverInput = {
  operationId: OperationId;
  value?: string;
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
  binding: BindingBundle;
  role: ResourceRole;
  termId: string;
  value?: string | undefined;
}): BindingResult | undefined {
  return entry({
    entry: input.binding.resources.terms[input.termId]?.[input.role],
    input: {
      role: input.role,
      termId: input.termId,
      ...(input.value === undefined ? {} : { value: input.value }),
    },
  });
}

export function affordance(input: {
  affordanceId: string;
  binding: BindingBundle;
  role: ResourceRole;
  value?: string | undefined;
}): BindingResult | undefined {
  return entry({
    entry: input.binding.resources.affordances[input.affordanceId]?.resources[input.role],
    input: {
      affordanceId: input.affordanceId,
      role: input.role,
      ...(input.value === undefined ? {} : { value: input.value }),
    },
  });
}

export function affordances(input: { binding: BindingBundle; text: string }): ResolvedAffordance[] {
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
  binding: BindingBundle;
  family: HandlerFamily;
  operationId: OperationId;
  value?: string | undefined;
}): HandlerPlan | undefined {
  const entry = input.binding.handlers[input.family]?.[input.operationId];

  return typeof entry === "function"
    ? entry({
        operationId: input.operationId,
        ...(input.value === undefined ? {} : { value: input.value }),
      })
    : entry;
}

function entry(input: {
  entry: BindingEntry | undefined;
  input: BindingResolverInput;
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

function includes(input: { haystack: string; needle: string }): boolean {
  return normalize(input.haystack).includes(normalize(input.needle));
}

function normalize(text: string): string {
  return text.trim().toLowerCase();
}
