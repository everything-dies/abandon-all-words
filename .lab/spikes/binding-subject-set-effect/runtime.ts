import { Context, Effect } from "effect";

export class WorldService extends Context.Tag("aaw.subject-set-spike.WorldService")<
  WorldService,
  World
>() {}

export type ActionResult = {
  description: string;
  effects: RuntimeEffect[];
  nextWorld: World;
  status: "passed";
  trace: string[];
};

export type BindingError = {
  code: string;
  message: string;
  trace: string[];
};

export type ComponentField = {
  id: string;
  label: string;
  lowerPriorityValue?: string | undefined;
  state: "empty" | "explicitZero" | "filled";
  value?: string | undefined;
};

export type FieldPredicate =
  | {
      kind: "desired";
    }
  | {
      kind: "state";
      state: ComponentField["state"];
    };

export type ResolvedSubjectSet = {
  as: (role: string) => Effect.Effect<SetTarget, BindingError, WorldService>;
  fields: readonly ComponentField[];
  filters: readonly FieldPredicate[];
  head: string;
};

export type RuntimeEffect = {
  description: string;
  order: number;
};

export type SetTarget = {
  assertInheritedFromLowerPriorityAssignments: () => Effect.Effect<
    ActionResult,
    BindingError,
    WorldService
  >;
  leaveEmpty: () => Effect.Effect<ActionResult, BindingError, WorldService>;
};

export type SubjectSet = {
  all: () => Effect.Effect<ResolvedSubjectSet, BindingError, WorldService>;
  desired: () => SubjectSet;
  filters: readonly FieldPredicate[];
  head: string;
  some: () => Effect.Effect<ResolvedSubjectSet, BindingError, WorldService>;
  where: (predicate: FieldPredicate) => SubjectSet;
};

export type TargetGroup = {
  componentFields: readonly ComponentField[];
  id: string;
  name: string;
};

export type World = {
  componentFields: () => SubjectSet;
  data: WorldData;
  settle: () => World;
  withComponentFields: (fields: readonly ComponentField[]) => World;
};

export type WorldData = {
  activeTargetGroupId: string;
  desiredComponentFieldIds: readonly string[];
  targetGroups: Readonly<Record<string, TargetGroup>>;
  trace: string[];
};

export function createWorld(input?: Partial<WorldData>): World {
  const defaultTargetGroup: TargetGroup = {
    id: "tg-control",
    name: "Control target group",
    componentFields: [
      {
        id: "delivery-fee",
        label: "Delivery Fee",
        lowerPriorityValue: "ASA DF",
        state: "filled",
        value: "Experiment DF",
      },
      {
        id: "service-fee",
        label: "Service Fee",
        lowerPriorityValue: "ASA Service",
        state: "filled",
        value: "Experiment Service",
      },
      {
        id: "priority-fee",
        label: "Priority Fee",
        lowerPriorityValue: "ASA Priority",
        state: "explicitZero",
        value: "0",
      },
    ],
  };

  return makeWorld({
    activeTargetGroupId: input?.activeTargetGroupId ?? defaultTargetGroup.id,
    desiredComponentFieldIds: input?.desiredComponentFieldIds ?? ["delivery-fee", "service-fee"],
    targetGroups: input?.targetGroups ?? {
      [defaultTargetGroup.id]: defaultTargetGroup,
    },
    trace: input?.trace ?? ["world: start p206 subject-set world"],
  });
}

export function fail(input: {
  code: string;
  message: string;
  world: World;
}): Effect.Effect<never, BindingError> {
  return Effect.fail({
    code: input.code,
    message: input.message,
    trace: input.world.data.trace,
  });
}

export function present<A>(resolve: (world: World) => A): Effect.Effect<A, never, WorldService> {
  return Effect.map(WorldService, resolve);
}

function makeWorld(data: WorldData): World {
  const world: World = {
    componentFields: () =>
      subjectSet({
        filters: [],
        head: "component fields",
      }),
    data,
    settle: () =>
      makeWorld({
        ...data,
        trace: [...data.trace, "engine: settle sentence; subject filters do not ride forward"],
      }),
    withComponentFields: (fields) => {
      const targetGroup = activeTargetGroup(world);

      return makeWorld({
        ...data,
        targetGroups: {
          ...data.targetGroups,
          [targetGroup.id]: {
            ...targetGroup,
            componentFields: fields,
          },
        },
        trace: [...data.trace, "world: update active target group's component fields"],
      });
    },
  };

  return world;
}

function subjectSet(input: { filters: readonly FieldPredicate[]; head: string }): SubjectSet {
  const withPredicate = (predicate: FieldPredicate): SubjectSet =>
    subjectSet({
      filters: [...input.filters, predicate],
      head: input.head,
    });

  return {
    all: () => resolveSubjectSet({ cardinality: "all", filters: input.filters, head: input.head }),
    desired: () => withPredicate({ kind: "desired" }),
    filters: input.filters,
    head: input.head,
    some: () =>
      resolveSubjectSet({ cardinality: "some", filters: input.filters, head: input.head }),
    where: withPredicate,
  };
}

function resolveSubjectSet(input: {
  cardinality: "all" | "some";
  filters: readonly FieldPredicate[];
  head: string;
}): Effect.Effect<ResolvedSubjectSet, BindingError, WorldService> {
  return Effect.flatMap(WorldService, (world) => {
    const targetGroup = activeTargetGroup(world);
    const fields = applyFilters({
      fields: targetGroup.componentFields,
      filters: input.filters,
      world,
    });

    return fields.length === 0
      ? fail({
          code: "subject.set.empty",
          message: `${input.head}.${input.cardinality}() matched no component fields.`,
          world: worldWithTrace(
            world,
            `subject-set: ${input.head} filters=${describeFilters(input.filters)} -> 0 matches`,
          ),
        })
      : Effect.succeed({
          as: (role) =>
            role === "field-set"
              ? Effect.succeed(fieldSetTarget({ fields, filters: input.filters }))
              : fail({
                  code: "subject.set.role.unsupported",
                  message: `${input.head} cannot be viewed as "${role}".`,
                  world,
                }),
          fields,
          filters: input.filters,
          head: input.head,
        });
  });
}

function applyFilters(input: {
  fields: readonly ComponentField[];
  filters: readonly FieldPredicate[];
  world: World;
}): readonly ComponentField[] {
  return input.filters.reduce<readonly ComponentField[]>((fields, filter) => {
    if (filter.kind === "desired") {
      return fields.filter((field) => input.world.data.desiredComponentFieldIds.includes(field.id));
    }

    return fields.filter((field) => field.state === filter.state);
  }, input.fields);
}

function fieldSetTarget(input: {
  fields: readonly ComponentField[];
  filters: readonly FieldPredicate[];
}): SetTarget {
  return {
    assertInheritedFromLowerPriorityAssignments: () =>
      Effect.flatMap(WorldService, (world) => {
        const invalid = input.fields.filter(
          (field) => field.state !== "empty" || field.lowerPriorityValue === undefined,
        );

        return invalid.length > 0
          ? fail({
              code: "world.component_fields.not_inherited",
              message: `Expected empty component fields to inherit lower-priority values; invalid fields: ${invalid
                .map((field) => field.label)
                .join(", ")}.`,
              world,
            })
          : Effect.succeed({
              description: `assert ${labels(input.fields)} inherit from lower-priority assignments`,
              effects: input.fields.map((field, index) => ({
                description: `assert ${field.label} inherits "${field.lowerPriorityValue ?? ""}"`,
                order: index + 1,
              })),
              nextWorld: world,
              status: "passed" as const,
              trace: [
                ...world.data.trace,
                `subject-set: ${describeFilters(input.filters)} -> ${labels(input.fields)}`,
                "content: inherit assertion -> field-set.assertInheritedFromLowerPriorityAssignments()",
              ],
            });
      }),
    leaveEmpty: () =>
      Effect.flatMap(WorldService, (world) => {
        const active = activeTargetGroup(world);
        const selectedIds = new Set(input.fields.map((field) => field.id));
        const nextFields = active.componentFields.map((field) =>
          selectedIds.has(field.id)
            ? {
                ...field,
                state: "empty" as const,
                value: undefined,
              }
            : field,
        );
        const nextWorld = world.withComponentFields(nextFields);

        return Effect.succeed({
          description: `leave ${labels(input.fields)} empty`,
          effects: input.fields.map((field, index) => ({
            description: `leave ${field.label} empty`,
            order: index + 1,
          })),
          nextWorld,
          status: "passed" as const,
          trace: [
            ...world.data.trace,
            `subject-set: ${describeFilters(input.filters)} -> ${labels(input.fields)}`,
            "content: leave-empty -> field-set.leaveEmpty()",
          ],
        });
      }),
  };
}

function activeTargetGroup(world: World): TargetGroup {
  const targetGroup = world.data.targetGroups[world.data.activeTargetGroupId];

  if (targetGroup === undefined) {
    throw new Error(`Missing active target group "${world.data.activeTargetGroupId}".`);
  }

  return targetGroup;
}

function describeFilters(filters: readonly FieldPredicate[]): string {
  return filters.length === 0
    ? "none"
    : filters
        .map((filter) => (filter.kind === "desired" ? "desired" : `state:${filter.state}`))
        .join(",");
}

function labels(fields: readonly ComponentField[]): string {
  return fields.map((field) => field.label).join(", ");
}

function worldWithTrace(world: World, entry: string): World {
  return makeWorld({
    ...world.data,
    trace: [...world.data.trace, entry],
  });
}
