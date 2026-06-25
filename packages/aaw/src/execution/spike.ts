import { ascend, groupBy, sortWith } from "ramda";

import type {
  ClassificationArtifact,
  ClassifiedNode,
  ClassifiedOperationSpan,
  ClassifiedTermSpan,
} from "@aaw/aaw/classification/types";
import type { OperationId } from "@aaw/aaw/operations/types";
import type { Project } from "@aaw/aaw/runner/types";
import { analyze as controlFlow } from "@aaw/aaw/semantics/control-flow-prototype";
import type {
  ControlFlowDiagnostic,
  ControlFlowEffect,
  ControlFlowNode,
} from "@aaw/aaw/semantics/control-flow-prototype";
import type {
  DispatchDecision,
  DispatchDiagnostic,
  DispatchSpecificity,
} from "@aaw/aaw/semantics/dispatch-prototype";
import type { SourceAnchor } from "@aaw/markdown/surface/types";

import type {
  BindingBundle,
  BindingResult,
  HandlerFamily,
  HandlerPlan,
  ResourceRole,
} from "./binding.js";
import {
  affordance as affordanceBinding,
  affordances,
  handler as bindingHandler,
  resolveAffordance,
  resolveHandler,
  resolveTerm,
} from "./binding.js";

import path from "node:path";
import { pathToFileURL } from "node:url";

export type SpikeAction =
  | {
      readonly kind: "goto";
      readonly url: string;
    }
  | {
      readonly kind: "click";
      readonly selector: string;
    }
  | {
      readonly kind: "fill";
      readonly selector: string;
      readonly value: string;
    }
  | {
      readonly kind: "check";
      readonly selector: string;
    }
  | {
      readonly kind: "assertText";
      readonly selector: string;
      readonly text: string;
    };

export type SpikeProjection = {
  readonly name: string;
  readonly actions: readonly SpikeAction[];
  readonly diagnostics: readonly ExecutionDiagnostic[];
  readonly source: {
    readonly path: string;
  };
};

export type ExecutionDiagnostic = {
  readonly id: string;
  readonly severity: "error" | "warning" | "info";
  readonly code: string;
  readonly message: string;
  readonly anchor: SourceAnchor;
  readonly candidateIds?: readonly string[];
  readonly nodeId: string;
  readonly operationId?: OperationId;
  readonly role?: ResourceRole;
  readonly specificity?: Record<string, DispatchSpecificity>;
  readonly termId?: string;
  readonly affordanceId?: string;
};

export type ProjectionInput = {
  readonly binding: BindingBundle;
  readonly project: Project;
};

export type ClassificationProjectionInput = {
  readonly binding: BindingBundle;
  readonly classification: ClassificationArtifact;
  readonly root: string;
};

type PositionedAction = {
  readonly action: SpikeAction;
  readonly column: number;
  readonly line: number;
  readonly ordinal: number;
};

type StatementActionInput = {
  readonly binding: BindingBundle;
  readonly classification: ClassificationArtifact;
  readonly node: ClassifiedNode;
};

type FieldActionInput = {
  readonly binding: BindingBundle;
  readonly classification: ClassificationArtifact;
  readonly field: ClassifiedNode;
  readonly value: ClassifiedNode;
};

type ExecutionNode = {
  readonly id: string;
  readonly source: {
    readonly anchor: SourceAnchor;
  };
};

type EffectActionInput = {
  readonly binding: BindingBundle;
  readonly effect: ControlFlowEffect;
  readonly node: ExecutionNode;
};

type ClassifiedNodeInput = {
  readonly classification: ClassificationArtifact;
  readonly node: ClassifiedNode;
};

const targetSpec = "specs/price-schemes/components/delivery-fee/create-flat.spec.md";

// PROVISIONAL AUTHORING STRUCTURE: this recognizes the create-flat spec's workflow list,
// field/value table, and outcome list. It is not the public Markdown contract.
const leadingStatementActions: Partial<
  Record<OperationId, (input: StatementActionInput) => SpikeAction | undefined>
> = {
  create: (input) => termAction({ ...input, family: "action", operationId: "create" }),
  choose: (input) => termAction({ ...input, family: "action", operationId: "choose" }),
  open: (input) => termAction({ ...input, family: "action", operationId: "open" }),
  save: (input) => saveAction(input),
};

const leadingStatementDiagnostics: Partial<
  Record<OperationId, (input: StatementActionInput) => readonly ExecutionDiagnostic[]>
> = {
  create: (input) => termActionDiagnostics({ ...input, family: "action", operationId: "create" }),
  choose: (input) => termActionDiagnostics({ ...input, family: "action", operationId: "choose" }),
  open: (input) => termActionDiagnostics({ ...input, family: "action", operationId: "open" }),
  save: (input) => saveActionDiagnostics(input),
};

export function createFlat(input: ProjectionInput): readonly SpikeProjection[] {
  const classification = input.project.classifications.find(
    (artifact) => artifact.source.path === targetSpec,
  );

  return classification === undefined
    ? []
    : fromClassification({
        binding: input.binding,
        classification,
        root: input.project.config.root,
      });
}

export function fromClassification(
  input: ClassificationProjectionInput,
): readonly SpikeProjection[] {
  const diagnostics = projectionDiagnostics(input);
  const actions = [
    {
      kind: "goto" as const,
      url: fixtureUrl(input.root),
    },
    ...visibleWorkflowActions({
      binding: input.binding,
      classification: input.classification,
    }),
    ...expectedOutcomeActions({
      binding: input.binding,
      classification: input.classification,
    }),
    ...controlFlowEffectActions({
      binding: input.binding,
      classification: input.classification,
    }),
  ];

  return actions.length === 1 && diagnostics.length === 0
    ? []
    : [
        {
          name: "create-flat drives the Delivery Fee workflow",
          actions,
          diagnostics,
          source: {
            path: input.classification.source.path,
          },
        },
      ];
}

export type ControlFlowEffectProjectionInput = {
  readonly binding: BindingBundle;
  readonly effect: ControlFlowEffect;
  readonly root: string;
  readonly source: {
    readonly anchor: SourceAnchor;
    readonly name?: string;
    readonly nodeId: string;
    readonly path: string;
  };
};

// PROVISIONAL EFFECT PROOF: this exports the narrow lowered-effect seam for tests.
// It is not the consumer-facing execution API.
export function fromControlFlowEffect(
  input: ControlFlowEffectProjectionInput,
): readonly SpikeProjection[] {
  const node = {
    id: input.source.nodeId,
    source: {
      anchor: input.source.anchor,
    },
  };
  const effectActionsList = effectActions({
    binding: input.binding,
    effect: input.effect,
    node,
  });
  const diagnostics = effectActionDiagnostics({
    binding: input.binding,
    effect: input.effect,
    node,
  });
  const actions = [
    {
      kind: "goto" as const,
      url: fixtureUrl(input.root),
    },
    ...effectActionsList,
  ];

  return actions.length === 1 && diagnostics.length === 0
    ? []
    : [
        {
          name: input.source.name ?? "lowered effect drives the Delivery Fee binding",
          actions,
          diagnostics,
          source: {
            path: input.source.path,
          },
        },
      ];
}

function projectionDiagnostics(
  input: ClassificationProjectionInput,
): readonly ExecutionDiagnostic[] {
  return [
    ...visibleWorkflowDiagnostics({
      binding: input.binding,
      classification: input.classification,
    }),
    ...expectedOutcomeDiagnostics({
      binding: input.binding,
      classification: input.classification,
    }),
    ...controlFlowEffectDiagnostics({
      binding: input.binding,
      classification: input.classification,
    }),
  ];
}

function fixtureUrl(root: string): string {
  return pathToFileURL(path.resolve(root, "../fixtures/create-flat.html")).href;
}

function visibleWorkflowActions(input: {
  readonly binding: BindingBundle;
  readonly classification: ClassificationArtifact;
}): readonly SpikeAction[] {
  return sortWith(
    [
      ascend((entry) => entry.line),
      ascend((entry) => entry.column),
      ascend((entry) => entry.ordinal),
    ],
    [
      ...roleNodes({
        classification: input.classification,
        role: "visible-workflow",
      })
        .filter(statementNode)
        .flatMap((node) =>
          visibleStatementActions({
            binding: input.binding,
            classification: input.classification,
            node,
          }),
        ),
      ...fieldTableActions(input),
    ],
  ).map((entry) => entry.action);
}

function visibleStatementActions(input: StatementActionInput): readonly PositionedAction[] {
  return [
    ...leadingOperationIds(input)
      .map((operationId) => leadingStatementActions[operationId]?.(input))
      .filter(present),
    ...writeActions(input),
  ].map((action, ordinal) => positioned({ action, node: input.node, ordinal }));
}

function visibleWorkflowDiagnostics(input: {
  readonly binding: BindingBundle;
  readonly classification: ClassificationArtifact;
}): readonly ExecutionDiagnostic[] {
  return [
    ...roleNodes({
      classification: input.classification,
      role: "visible-workflow",
    })
      .filter(statementNode)
      .flatMap((node) =>
        visibleStatementDiagnostics({
          binding: input.binding,
          classification: input.classification,
          node,
        }),
      ),
    ...fieldTableDiagnostics(input),
  ];
}

function visibleStatementDiagnostics(input: StatementActionInput): readonly ExecutionDiagnostic[] {
  return [
    ...leadingOperationIds(input).flatMap(
      (operationId) => leadingStatementDiagnostics[operationId]?.(input) ?? [],
    ),
    ...writeActionDiagnostics(input),
  ];
}

function fieldTableActions(input: {
  readonly binding: BindingBundle;
  readonly classification: ClassificationArtifact;
}): readonly PositionedAction[] {
  return Object.values(
    groupBy(
      (node) => rowKey(node),
      roleNodes({ classification: input.classification, role: "visible-workflow" })
        .filter(tableCellNode)
        .filter(bodyTableCell),
    ),
  )
    .filter(present)
    .map((cells) =>
      fieldRowAction({
        binding: input.binding,
        cells,
        classification: input.classification,
      }),
    )
    .filter(present);
}

function fieldTableDiagnostics(input: {
  readonly binding: BindingBundle;
  readonly classification: ClassificationArtifact;
}): readonly ExecutionDiagnostic[] {
  return Object.values(
    groupBy(
      (node) => rowKey(node),
      roleNodes({ classification: input.classification, role: "visible-workflow" })
        .filter(tableCellNode)
        .filter(bodyTableCell),
    ),
  )
    .filter(present)
    .flatMap((cells) =>
      fieldRowDiagnostics({
        binding: input.binding,
        cells,
        classification: input.classification,
      }),
    );
}

function fieldRowAction(input: {
  readonly binding: BindingBundle;
  readonly cells: readonly ClassifiedNode[];
  readonly classification: ClassificationArtifact;
}): PositionedAction | undefined {
  const field = input.cells.find((cell) => cell.meta?.["column"] === "Field or option");
  const value = input.cells.find((cell) => cell.meta?.["column"] === "Value");
  const action =
    field === undefined || value === undefined
      ? undefined
      : fieldAction({
          binding: input.binding,
          classification: input.classification,
          field,
          value,
        });

  return action === undefined || field === undefined
    ? undefined
    : positioned({
        action,
        node: field,
        ordinal: 0,
      });
}

function fieldRowDiagnostics(input: {
  readonly binding: BindingBundle;
  readonly cells: readonly ClassifiedNode[];
  readonly classification: ClassificationArtifact;
}): readonly ExecutionDiagnostic[] {
  const field = input.cells.find((cell) => cell.meta?.["column"] === "Field or option");
  const value = input.cells.find((cell) => cell.meta?.["column"] === "Value");

  return field === undefined || value === undefined
    ? []
    : fieldActionDiagnostics({
        binding: input.binding,
        classification: input.classification,
        field,
        value,
      });
}

function expectedOutcomeActions(input: {
  readonly binding: BindingBundle;
  readonly classification: ClassificationArtifact;
}): readonly SpikeAction[] {
  return roleNodes({ classification: input.classification, role: "expected-outcome" })
    .filter(statementNode)
    .flatMap((node) =>
      [
        hasOperation({
          classification: input.classification,
          node,
          operationId: "appear",
        })
          ? affordanceAction({
              binding: input.binding,
              classification: input.classification,
              family: "assertion",
              node,
              operationId: "appear",
            })
          : undefined,
        hasOperation({
          classification: input.classification,
          node,
          operationId: "contain",
        })
          ? termAction({
              binding: input.binding,
              classification: input.classification,
              family: "assertion",
              node,
              operationId: "contain",
              value: quotedValue(node.source.text),
            })
          : undefined,
      ].filter(present),
    );
}

function expectedOutcomeDiagnostics(input: {
  readonly binding: BindingBundle;
  readonly classification: ClassificationArtifact;
}): readonly ExecutionDiagnostic[] {
  return roleNodes({ classification: input.classification, role: "expected-outcome" })
    .filter(statementNode)
    .flatMap((node) =>
      [
        hasOperation({
          classification: input.classification,
          node,
          operationId: "appear",
        })
          ? affordanceActionDiagnostics({
              binding: input.binding,
              classification: input.classification,
              family: "assertion",
              node,
              operationId: "appear",
            })
          : [],
        hasOperation({
          classification: input.classification,
          node,
          operationId: "contain",
        })
          ? termActionDiagnostics({
              binding: input.binding,
              classification: input.classification,
              family: "assertion",
              node,
              operationId: "contain",
              value: quotedValue(node.source.text),
            })
          : [],
      ].flat(),
    );
}

function controlFlowEffectActions(input: {
  readonly binding: BindingBundle;
  readonly classification: ClassificationArtifact;
}): readonly SpikeAction[] {
  return roleNodes({ classification: input.classification, role: "expected-outcome" })
    .filter(statementNode)
    .flatMap((node) =>
      controlFlowEffects(node)
        .flatMap((effect) =>
          effectActions({
            binding: input.binding,
            effect,
            node,
          }),
        )
        .filter(present),
    );
}

function controlFlowEffectDiagnostics(input: {
  readonly binding: BindingBundle;
  readonly classification: ClassificationArtifact;
}): readonly ExecutionDiagnostic[] {
  return roleNodes({ classification: input.classification, role: "expected-outcome" })
    .filter(statementNode)
    .flatMap((node) => {
      const artifact = controlFlow({ text: node.source.text });

      return [
        ...artifact.diagnostics.map((diagnostic) =>
          controlFlowDiagnostic({
            diagnostic,
            node,
          }),
        ),
        ...artifact.nodes.filter(branchNode).flatMap((branch) =>
          branch.consequent.effect === undefined
            ? []
            : effectActionDiagnostics({
                binding: input.binding,
                effect: branch.consequent.effect,
                node,
              }),
        ),
      ];
    });
}

function controlFlowEffects(node: ClassifiedNode): readonly ControlFlowEffect[] {
  return controlFlow({ text: node.source.text })
    .nodes.filter(branchNode)
    .map((branch) => branch.consequent.effect)
    .filter(present);
}

function fieldAction(input: FieldActionInput): SpikeAction | undefined {
  return hasOperation({
    classification: input.classification,
    node: input.value,
    operationId: "check",
  })
    ? termAction({
        binding: input.binding,
        classification: input.classification,
        family: "action",
        node: input.field,
        operationId: "check",
      })
    : termAction({
        binding: input.binding,
        classification: input.classification,
        family: "action",
        node: input.field,
        operationId: "fill",
        value: valueFor(input.value),
      });
}

function fieldActionDiagnostics(input: FieldActionInput): readonly ExecutionDiagnostic[] {
  return hasOperation({
    classification: input.classification,
    node: input.value,
    operationId: "check",
  })
    ? termActionDiagnostics({
        binding: input.binding,
        classification: input.classification,
        family: "action",
        node: input.field,
        operationId: "check",
      })
    : termActionDiagnostics({
        binding: input.binding,
        classification: input.classification,
        family: "action",
        node: input.field,
        operationId: "fill",
        value: valueFor(input.value),
      });
}

function saveAction(input: StatementActionInput): SpikeAction | undefined {
  return (
    affordanceAction({ ...input, family: "action", operationId: "save" }) ??
    termAction({ ...input, family: "action", operationId: "save" })
  );
}

function saveActionDiagnostics(input: StatementActionInput): readonly ExecutionDiagnostic[] {
  return saveAction(input) === undefined
    ? [
        ...affordanceActionDiagnostics({ ...input, family: "action", operationId: "save" }),
        ...termActionDiagnostics({ ...input, family: "action", operationId: "save" }),
      ]
    : [];
}

function writeActions(input: StatementActionInput): readonly SpikeAction[] {
  const value = quotedValue(input.node.source.text);

  return hasOperation({
    classification: input.classification,
    node: input.node,
    operationId: "write",
  }) && value !== undefined
    ? [affordanceAction({ ...input, family: "action", operationId: "write", value })].filter(
        present,
      )
    : [];
}

function writeActionDiagnostics(input: StatementActionInput): readonly ExecutionDiagnostic[] {
  const value = quotedValue(input.node.source.text);

  return hasOperation({
    classification: input.classification,
    node: input.node,
    operationId: "write",
  }) && value !== undefined
    ? affordanceActionDiagnostics({ ...input, family: "action", operationId: "write", value })
    : [];
}

function termAction(
  input: StatementActionInput & {
    readonly family: HandlerFamily;
    readonly operationId: OperationId;
    readonly value?: string | undefined;
  },
): SpikeAction | undefined {
  const plan = handler(input);
  const result =
    plan === undefined
      ? undefined
      : termIds(input)
          .flatMap((termId) =>
            plan.roles.map(
              (role) =>
                resolveTerm({
                  binding: input.binding,
                  operationId: input.operationId,
                  role,
                  termId,
                  value: input.value,
                }).value,
            ),
          )
          .find(present);

  return result === undefined || plan === undefined
    ? undefined
    : actionFor({
        plan,
        result,
        value: input.value,
      });
}

function termActionDiagnostics(
  input: StatementActionInput & {
    readonly family: HandlerFamily;
    readonly operationId: OperationId;
    readonly value?: string | undefined;
  },
): readonly ExecutionDiagnostic[] {
  const planResolution = resolveHandler(input);
  const plan = planResolution.value;
  const ids = termIds(input);
  const handlerDispatchDiagnostics = dispatchExecutionDiagnostics({
    decision: planResolution.decision,
    input,
  });
  const termResolutions =
    plan === undefined
      ? []
      : ids.flatMap((termId) =>
          plan.roles.map((role) => ({
            resolution: resolveTerm({
              binding: input.binding,
              operationId: input.operationId,
              role,
              termId,
              value: input.value,
            }),
            role,
            termId,
          })),
        );
  const termDispatchDiagnostics = termResolutions.flatMap((entry) =>
    dispatchExecutionDiagnostics({
      decision: entry.resolution.decision,
      input,
    }),
  );

  return termAction(input) !== undefined
    ? []
    : handlerDispatchDiagnostics.length > 0
      ? handlerDispatchDiagnostics
      : termDispatchDiagnostics.length > 0
        ? termDispatchDiagnostics
        : plan === undefined
          ? [missingHandlerDiagnostic(input)]
          : ids.length === 0
            ? [missingTermDiagnostic(input)]
            : termResolutions
                .filter((entry) => entry.resolution.value === undefined)
                .map((entry) =>
                  missingTermRoleDiagnostic({ ...input, role: entry.role, termId: entry.termId }),
                );
}

function affordanceAction(
  input: StatementActionInput & {
    readonly family: HandlerFamily;
    readonly operationId: OperationId;
    readonly value?: string | undefined;
  },
): SpikeAction | undefined {
  const plan = handler(input);
  const result =
    plan === undefined
      ? undefined
      : plan.roles
          .map((role) =>
            resolveAffordance({
              binding: input.binding,
              operationId: input.operationId,
              role,
              text: input.node.source.text,
              value: input.value,
            }),
          )
          .find((resolution) => resolution.value !== undefined)?.value;

  return result === undefined || plan === undefined
    ? undefined
    : actionFor({
        plan,
        result,
        value: input.value,
      });
}

function affordanceActionDiagnostics(
  input: StatementActionInput & {
    readonly family: HandlerFamily;
    readonly operationId: OperationId;
    readonly value?: string | undefined;
  },
): readonly ExecutionDiagnostic[] {
  const planResolution = resolveHandler(input);
  const plan = planResolution.value;
  const candidates = affordances({
    binding: input.binding,
    text: input.node.source.text,
  });
  const handlerDispatchDiagnostics = dispatchExecutionDiagnostics({
    decision: planResolution.decision,
    input,
  });
  const affordanceResolutions =
    plan === undefined
      ? []
      : plan.roles.map((role) => ({
          resolution: resolveAffordance({
            binding: input.binding,
            operationId: input.operationId,
            role,
            text: input.node.source.text,
            value: input.value,
          }),
          role,
        }));
  const affordanceDispatchDiagnostics = affordanceResolutions.flatMap((entry) =>
    dispatchExecutionDiagnostics({
      decision: entry.resolution.decision,
      input,
    }),
  );

  return affordanceAction(input) !== undefined
    ? []
    : handlerDispatchDiagnostics.length > 0
      ? handlerDispatchDiagnostics
      : affordanceDispatchDiagnostics.length > 0
        ? affordanceDispatchDiagnostics
        : plan === undefined
          ? [missingHandlerDiagnostic(input)]
          : candidates.length === 0
            ? [missingAffordanceDiagnostic(input)]
            : candidates.flatMap((candidate) =>
                plan.roles
                  .filter(
                    (role) =>
                      affordanceBinding({
                        affordanceId: candidate.id,
                        binding: input.binding,
                        role,
                        value: input.value,
                      }) === undefined,
                  )
                  .map((role) =>
                    missingAffordanceRoleDiagnostic({
                      ...input,
                      affordanceId: candidate.id,
                      role,
                    }),
                  ),
              );
}

function effectActions(input: EffectActionInput): readonly SpikeAction[] {
  return [effectActorAction(input), effectObjectAction(input)].filter(present);
}

function effectActorAction(input: EffectActionInput): SpikeAction | undefined {
  const termId = effectActorTermId(input.effect);
  const result =
    termId === undefined
      ? undefined
      : resolveTerm({
          binding: input.binding,
          operationId: input.effect.operation,
          role: "navigation",
          termId,
        }).value;

  return result === undefined ? undefined : clickAction(result.selector);
}

function effectObjectAction(input: EffectActionInput): SpikeAction | undefined {
  const plan = effectHandler(input);
  const termId = effectObjectTermId(input.effect);
  const result =
    plan === undefined || termId === undefined
      ? undefined
      : plan.roles
          .map(
            (role) =>
              resolveTerm({
                binding: input.binding,
                operationId: input.effect.operation,
                role,
                termId,
                value: plan.value,
              }).value,
          )
          .find(present);

  return result === undefined || plan === undefined
    ? undefined
    : actionFor({
        plan,
        result,
      });
}

function effectActionDiagnostics(input: EffectActionInput): readonly ExecutionDiagnostic[] {
  const actorTermId = effectActorTermId(input.effect);
  const planResolution = resolveHandler({
    binding: input.binding,
    family: "assertion",
    operationId: input.effect.operation,
  });
  const plan = planResolution.value;
  const termId = effectObjectTermId(input.effect);
  const actorResolution =
    actorTermId === undefined
      ? undefined
      : resolveTerm({
          binding: input.binding,
          operationId: input.effect.operation,
          role: "navigation",
          termId: actorTermId,
        });
  const handlerDispatchDiagnostics = dispatchExecutionDiagnostics({
    decision: planResolution.decision,
    input: {
      node: input.node,
      operationId: input.effect.operation,
    },
  });
  const actorDispatchDiagnostics =
    actorResolution === undefined
      ? []
      : dispatchExecutionDiagnostics({
          decision: actorResolution.decision,
          input: {
            node: input.node,
            operationId: input.effect.operation,
          },
        });
  const objectResolutions =
    plan === undefined || termId === undefined
      ? []
      : plan.roles.map((role) => ({
          resolution: resolveTerm({
            binding: input.binding,
            operationId: input.effect.operation,
            role,
            termId,
            value: plan.value,
          }),
          role,
        }));
  const objectDispatchDiagnostics = objectResolutions.flatMap((entry) =>
    dispatchExecutionDiagnostics({
      decision: entry.resolution.decision,
      input: {
        node: input.node,
        operationId: input.effect.operation,
      },
    }),
  );
  const actorDiagnostics =
    actorTermId === undefined
      ? [missingEffectActorTermDiagnostic(input)]
      : actorDispatchDiagnostics.length > 0
        ? actorDispatchDiagnostics
        : actorResolution?.value === undefined
          ? [
              missingEffectActorTermRoleDiagnostic({
                ...input,
                role: "navigation",
                termId: actorTermId,
              }),
            ]
          : [];

  return [
    ...actorDiagnostics,
    ...(effectObjectAction(input) !== undefined
      ? []
      : handlerDispatchDiagnostics.length > 0
        ? handlerDispatchDiagnostics
        : objectDispatchDiagnostics.length > 0
          ? objectDispatchDiagnostics
          : plan === undefined
            ? [missingEffectHandlerDiagnostic(input)]
            : termId === undefined
              ? [missingEffectTermDiagnostic(input)]
              : objectResolutions
                  .filter((entry) => entry.resolution.value === undefined)
                  .map((entry) =>
                    missingEffectTermRoleDiagnostic({ ...input, role: entry.role, termId }),
                  )),
  ];
}

function effectHandler(input: EffectActionInput): HandlerPlan | undefined {
  return resolveHandler({
    binding: input.binding,
    family: "assertion",
    operationId: input.effect.operation,
  }).value;
}

function effectObjectTermId(effect: ControlFlowEffect): string | undefined {
  return effect.object.head.kind === "term" ? effect.object.head.termId : undefined;
}

function effectActorTermId(effect: ControlFlowEffect): string | undefined {
  return effect.actor.head.kind === "term" ? effect.actor.head.termId : undefined;
}

function handler(
  input: StatementActionInput & {
    readonly family: HandlerFamily;
    readonly operationId: OperationId;
    readonly value?: string | undefined;
  },
): HandlerPlan | undefined {
  return bindingHandler({
    binding: input.binding,
    family: input.family,
    operationId: input.operationId,
    value: input.value,
  });
}

function dispatchExecutionDiagnostics(input: {
  readonly decision: DispatchDecision;
  readonly input: {
    readonly node: ExecutionNode;
    readonly operationId: OperationId;
  };
}): readonly ExecutionDiagnostic[] {
  return input.decision.diagnostics
    .filter((diagnostic) => diagnostic.code === "dispatch.ambiguous")
    .map((diagnostic) =>
      diagnosticFromDispatch({
        diagnostic,
        input: input.input,
      }),
    );
}

function diagnosticFromDispatch(input: {
  readonly diagnostic: DispatchDiagnostic;
  readonly input: {
    readonly node: ExecutionNode;
    readonly operationId: OperationId;
  };
}): ExecutionDiagnostic {
  return diagnostic({
    candidateIds: input.diagnostic.candidateIds,
    code: input.diagnostic.code,
    input: input.input,
    message: input.diagnostic.message,
    specificity: input.diagnostic.specificity,
  });
}

function actionFor(input: {
  readonly plan: HandlerPlan;
  readonly result: BindingResult;
  readonly value?: string | undefined;
}): SpikeAction | undefined {
  const value = input.value ?? input.plan.value ?? input.result.value;

  switch (input.plan.interaction) {
    case "assertText":
      return value === undefined
        ? undefined
        : {
            kind: "assertText",
            selector: input.result.selector,
            text: value,
          };
    case "check":
      return {
        kind: "check",
        selector: input.result.selector,
      };
    case "click":
      return clickAction(input.result.selector);
    case "fill":
      return fillAction({
        selector: input.result.selector,
        value,
      });
    default:
      return undefined;
  }
}

function missingHandlerDiagnostic(
  input: StatementActionInput & {
    readonly family: HandlerFamily;
    readonly operationId: OperationId;
  },
): ExecutionDiagnostic {
  return diagnostic({
    code: "execution.binding.handler_missing",
    input,
    message: `No ${input.family} handler is bound for operation "${input.operationId}".`,
  });
}

function missingTermDiagnostic(
  input: StatementActionInput & {
    readonly operationId: OperationId;
  },
): ExecutionDiagnostic {
  return diagnostic({
    code: "execution.binding.term_missing",
    input,
    message: `Operation "${input.operationId}" has no classified glossary term to bind.`,
  });
}

function missingTermRoleDiagnostic(
  input: StatementActionInput & {
    readonly operationId: OperationId;
    readonly role: ResourceRole;
    readonly termId: string;
  },
): ExecutionDiagnostic {
  return diagnostic({
    code: "execution.binding.term_role_missing",
    input,
    message: `Term "${input.termId}" does not provide a "${input.role}" resource for operation "${input.operationId}".`,
    role: input.role,
    termId: input.termId,
  });
}

function missingAffordanceDiagnostic(
  input: StatementActionInput & {
    readonly operationId: OperationId;
  },
): ExecutionDiagnostic {
  return diagnostic({
    code: "execution.binding.affordance_missing",
    input,
    message: `Operation "${input.operationId}" has no matching affordance phrase in the binding.`,
  });
}

function missingAffordanceRoleDiagnostic(
  input: StatementActionInput & {
    readonly affordanceId: string;
    readonly operationId: OperationId;
    readonly role: ResourceRole;
  },
): ExecutionDiagnostic {
  return diagnostic({
    affordanceId: input.affordanceId,
    code: "execution.binding.affordance_role_missing",
    input,
    message: `Affordance "${input.affordanceId}" does not provide a "${input.role}" resource for operation "${input.operationId}".`,
    role: input.role,
  });
}

function missingEffectHandlerDiagnostic(input: EffectActionInput): ExecutionDiagnostic {
  return diagnostic({
    code: "execution.binding.handler_missing",
    input: {
      node: input.node,
      operationId: input.effect.operation,
    },
    message: `No assertion handler is bound for effect operation "${input.effect.operation}".`,
  });
}

function missingEffectTermDiagnostic(input: EffectActionInput): ExecutionDiagnostic {
  return diagnostic({
    code: "execution.binding.term_missing",
    input: {
      node: input.node,
      operationId: input.effect.operation,
    },
    message: `Effect operation "${input.effect.operation}" has no term object to bind.`,
  });
}

function missingEffectActorTermDiagnostic(input: EffectActionInput): ExecutionDiagnostic {
  return diagnostic({
    code: "execution.binding.term_missing",
    input: {
      node: input.node,
      operationId: input.effect.operation,
    },
    message: `Effect operation "${input.effect.operation}" has no term actor to bind.`,
  });
}

function missingEffectActorTermRoleDiagnostic(
  input: EffectActionInput & {
    readonly role: ResourceRole;
    readonly termId: string;
  },
): ExecutionDiagnostic {
  return diagnostic({
    code: "execution.binding.term_role_missing",
    input: {
      node: input.node,
      operationId: input.effect.operation,
    },
    message: `Effect actor "${input.termId}" does not provide a "${input.role}" resource for operation "${input.effect.operation}".`,
    role: input.role,
    termId: input.termId,
  });
}

function missingEffectTermRoleDiagnostic(
  input: EffectActionInput & {
    readonly role: ResourceRole;
    readonly termId: string;
  },
): ExecutionDiagnostic {
  return diagnostic({
    code: "execution.binding.term_role_missing",
    input: {
      node: input.node,
      operationId: input.effect.operation,
    },
    message: `Effect object "${input.termId}" does not provide a "${input.role}" resource for operation "${input.effect.operation}".`,
    role: input.role,
    termId: input.termId,
  });
}

function controlFlowDiagnostic(input: {
  readonly diagnostic: ControlFlowDiagnostic;
  readonly node: ClassifiedNode;
}): ExecutionDiagnostic {
  return {
    anchor: input.node.source.anchor,
    code: input.diagnostic.code,
    id: [
      input.diagnostic.code,
      input.node.id,
      String(input.diagnostic.span.start),
      String(input.diagnostic.span.end),
    ].join(":"),
    message: input.diagnostic.message,
    nodeId: input.node.id,
    severity: input.diagnostic.severity,
  };
}

function diagnostic(input: {
  readonly affordanceId?: string | undefined;
  readonly candidateIds?: readonly string[] | undefined;
  readonly code: string;
  readonly input: {
    readonly node: ExecutionNode;
    readonly operationId: OperationId;
  };
  readonly message: string;
  readonly role?: ResourceRole | undefined;
  readonly specificity?: Record<string, DispatchSpecificity> | undefined;
  readonly termId?: string | undefined;
}): ExecutionDiagnostic {
  return {
    anchor: input.input.node.source.anchor,
    ...(input.candidateIds === undefined ? {} : { candidateIds: input.candidateIds }),
    code: input.code,
    id: [
      input.code,
      input.input.node.id,
      input.input.operationId,
      input.termId,
      input.affordanceId,
      input.role,
    ]
      .filter(present)
      .join(":"),
    message: input.message,
    nodeId: input.input.node.id,
    operationId: input.input.operationId,
    severity: "error",
    ...(input.affordanceId === undefined ? {} : { affordanceId: input.affordanceId }),
    ...(input.role === undefined ? {} : { role: input.role }),
    ...(input.specificity === undefined ? {} : { specificity: input.specificity }),
    ...(input.termId === undefined ? {} : { termId: input.termId }),
  };
}

function clickAction(selector: string): SpikeAction {
  return {
    kind: "click",
    selector,
  };
}

function fillAction(input: {
  readonly selector: string;
  readonly value: string | undefined;
}): SpikeAction | undefined {
  return input.value === undefined
    ? undefined
    : {
        kind: "fill",
        selector: input.selector,
        value: input.value,
      };
}

function positioned(input: {
  readonly action: SpikeAction;
  readonly node: ClassifiedNode;
  readonly ordinal: number;
}): PositionedAction {
  return {
    action: input.action,
    column: input.node.source.anchor.start.column,
    line: input.node.source.anchor.start.line,
    ordinal: input.ordinal,
  };
}

function roleNodes(input: {
  readonly classification: ClassificationArtifact;
  readonly role: string;
}): readonly ClassifiedNode[] {
  return input.classification.nodes.filter((node) => node.role === input.role);
}

function operationSpans(input: {
  readonly classification: ClassificationArtifact;
  readonly node: ClassifiedNode;
}): readonly ClassifiedOperationSpan[] {
  return input.classification.spans
    .filter((span): span is ClassifiedOperationSpan => span.kind === "operation")
    .filter((span) => span.nodeId === input.node.id);
}

function termSpans(input: {
  readonly classification: ClassificationArtifact;
  readonly node: ClassifiedNode;
}): readonly ClassifiedTermSpan[] {
  return input.classification.spans
    .filter((span): span is ClassifiedTermSpan => span.kind === "term")
    .filter((span) => span.nodeId === input.node.id);
}

function operationIds(input: ClassifiedNodeInput): readonly OperationId[] {
  return operationSpans(input).flatMap((span) =>
    span.candidates.map((candidate) => candidate.operationId),
  );
}

function termIds(input: ClassifiedNodeInput): readonly string[] {
  return termSpans(input).flatMap((span) => span.candidates.map((candidate) => candidate.termId));
}

function leadingOperationIds(input: ClassifiedNodeInput): readonly OperationId[] {
  return operationSpans(input)
    .filter((span) => span.start === 0)
    .flatMap((span) => span.candidates.map((candidate) => candidate.operationId));
}

function hasOperation(input: ClassifiedNodeInput & { readonly operationId: OperationId }): boolean {
  return operationIds(input).includes(input.operationId);
}

function branchNode(
  node: ControlFlowNode,
): node is Extract<ControlFlowNode, { readonly kind: "branch" }> {
  return node.kind === "branch";
}

function rowKey(node: ClassifiedNode): string {
  return [
    node.headingPath.join("/"),
    metaText({ key: "row", node }),
    String(node.source.anchor.start.line),
  ].join(":");
}

function metaText(input: { readonly key: string; readonly node: ClassifiedNode }): string {
  const value = input.node.meta?.[input.key];

  return typeof value === "number" || typeof value === "string" ? String(value) : "";
}

function valueFor(node: ClassifiedNode): string | undefined {
  return quotedValue(node.source.text) ?? cleanValue(node.source.text);
}

function quotedValue(text: string): string | undefined {
  return /"([^"]+)"/u.exec(text)?.[1];
}

function cleanValue(text: string): string | undefined {
  const trimmed = text.trim();

  return trimmed.length === 0 ? undefined : trimmed;
}

function statementNode(node: ClassifiedNode): boolean {
  return node.nodeKind === "statement";
}

function tableCellNode(node: ClassifiedNode): boolean {
  return node.nodeKind === "tableCell";
}

function bodyTableCell(node: ClassifiedNode): boolean {
  return node.meta?.["header"] !== true;
}

function present<TValue>(value: TValue | undefined): value is TValue {
  return value !== undefined;
}
