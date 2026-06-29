import { Context, Effect } from "effect";

export class WorldService extends Context.Tag("aaw.hard-grammar-spike.WorldService")<
  WorldService,
  World
>() {}

export type ActionResult = {
  description: string;
  effects: RuntimeEffect[];
  nextWorld: World;
  status: "passed" | "skipped";
  trace: string[];
};

export type BindingError = {
  code: string;
  message: string;
  trace: string[];
};

export type Denotation = {
  as: (role: Role) => Effect.Effect<Target, BindingError, WorldService>;
  head: string;
};

export type Literal = {
  trace: string[];
  value: string;
};

export type Role = "control" | "input";

export type RuntimeEffect = {
  description: string;
  order: number;
};

export type Target = {
  add: () => Effect.Effect<ActionResult, BindingError, WorldService>;
  choose: (value: Literal) => Effect.Effect<ActionResult, BindingError, WorldService>;
  set: (value: Literal) => Effect.Effect<ActionResult, BindingError, WorldService>;
};

export type World = {
  data: WorldData;
  forFilter: (filterType: Denotation) => World;
  including: (value: Literal) => World;
  named: (head: string) => Denotation;
  noted: (entry: string) => World;
  queryRemainingParticipantShare: () => Promise<string>;
  requires: (subject: Denotation) => boolean;
  targeting: (target: Denotation) => World;
};

export type WorldData = {
  filterType: Denotation | undefined;
  includedValue: Literal | undefined;
  remainingParticipantShare: string;
  requirements: Readonly<Record<string, boolean>>;
  target: Denotation | undefined;
  trace: string[];
};

export function createWorld(input?: {
  remainingParticipantShare?: string | undefined;
  requirements?: Readonly<Record<string, boolean>> | undefined;
  trace?: string[] | undefined;
}): World {
  return makeWorld({
    filterType: undefined,
    includedValue: undefined,
    remainingParticipantShare: input?.remainingParticipantShare ?? "25%",
    requirements: input?.requirements ?? {},
    target: undefined,
    trace: input?.trace ?? ["world: start hard-grammar Effect world"],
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

export function literal(value: string): Effect.Effect<Literal> {
  return Effect.succeed({
    trace: [`literal: "${value}"`],
    value,
  });
}

export function present<A>(resolve: (world: World) => A): Effect.Effect<A, never, WorldService> {
  return Effect.map(WorldService, resolve);
}

function makeWorld(data: WorldData): World {
  const world: World = {
    data,
    forFilter: (filterType) =>
      makeWorld({
        ...data,
        filterType,
        trace: [...data.trace, `handler: for -> filterType(${filterType.head})`],
      }),
    including: (value) =>
      makeWorld({
        ...data,
        includedValue: value,
        trace: [...data.trace, ...value.trace, `handler: including -> value("${value.value}")`],
      }),
    named: (head) => denotation({ head }),
    noted: (entry) =>
      makeWorld({
        ...data,
        trace: [...data.trace, entry],
      }),
    queryRemainingParticipantShare: () => Promise.resolve(data.remainingParticipantShare),
    requires: (subject) => data.requirements[subject.head] === true,
    targeting: (target) =>
      makeWorld({
        ...data,
        target,
        trace: [...data.trace, `handler: as -> target(${target.head})`],
      }),
  };

  return world;
}

function denotation(input: { head: string }): Denotation {
  return {
    as: (role) =>
      Effect.map(WorldService, (world) =>
        targetFor({
          head: input.head,
          role,
          world,
        }),
      ),
    head: input.head,
  };
}

function targetFor(input: { head: string; role: Role; world: World }): Target {
  return {
    add: () =>
      input.role === "control"
        ? addControl({ head: input.head, world: input.world })
        : unsupported({
            action: "add",
            head: input.head,
            role: input.role,
            world: input.world,
          }),
    choose: (value) =>
      input.role === "input"
        ? chooseInput({ head: input.head, value, world: input.world })
        : unsupported({
            action: `choose "${value.value}"`,
            head: input.head,
            role: input.role,
            world: input.world,
          }),
    set: (value) =>
      input.role === "input"
        ? setInput({ head: input.head, value, world: input.world })
        : unsupported({
            action: `set "${value.value}"`,
            head: input.head,
            role: input.role,
            world: input.world,
          }),
  };
}

function addControl(input: {
  head: string;
  world: World;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return input.head === "vendor filter"
    ? addVendorFilter(input)
    : Effect.succeed({
        description: `add ${input.head}`,
        effects: [
          {
            description: `add ${input.head}`,
            order: 1,
          },
        ],
        nextWorld: input.world,
        status: "passed",
        trace: [
          ...input.world.data.trace,
          `term: ${input.head}.as("control") resolved`,
          `content: add -> ${input.head}.as("control").add()`,
        ],
      });
}

function addVendorFilter(input: {
  head: string;
  world: World;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  const filterType = input.world.data.filterType;
  const includedValue = input.world.data.includedValue;

  if (filterType === undefined || includedValue === undefined) {
    return fail({
      code: "world.vendor_filter.incomplete",
      message: "Vendor filter needs both a filter type and an included value.",
      world: input.world,
    });
  }

  return Effect.succeed({
    description: `add ${input.head} for ${filterType.head} including "${includedValue.value}"`,
    effects: [
      {
        description: `add ${input.head}`,
        order: 1,
      },
      {
        description: `set ${input.head} type to ${filterType.head}`,
        order: 2,
      },
      {
        description: `include "${includedValue.value}" in ${filterType.head}`,
        order: 3,
      },
    ],
    nextWorld: input.world,
    status: "passed",
    trace: [
      ...input.world.data.trace,
      `term: ${input.head}.as("control") resolved`,
      "content: add -> ordered sub-graph",
      "sub-effect 1: add filter shell",
      `sub-effect 2: set filter type ${filterType.head}`,
      `sub-effect 3: include "${includedValue.value}"`,
    ],
  });
}

function chooseInput(input: {
  head: string;
  value: Literal;
  world: World;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.succeed({
    description: `select "${input.value.value}" as ${input.head}`,
    effects: [
      {
        description: `choose "${input.value.value}" in ${input.head}`,
        order: 1,
      },
    ],
    nextWorld: input.world,
    status: "passed",
    trace: [
      ...input.world.data.trace,
      ...input.value.trace,
      `term: ${input.head}.as("input") resolved`,
      'content: select -> target.as("input").choose(value)',
    ],
  });
}

function setInput(input: {
  head: string;
  value: Literal;
  world: World;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.succeed({
    description: `set ${input.head} to "${input.value.value}"`,
    effects: [
      {
        description: `set ${input.head} to "${input.value.value}"`,
        order: 1,
      },
    ],
    nextWorld: input.world,
    status: "passed",
    trace: [
      ...input.world.data.trace,
      ...input.value.trace,
      `term: ${input.head}.as("input") resolved`,
      `content: set -> input.set("${input.value.value}")`,
    ],
  });
}

function unsupported(input: {
  action: string;
  head: string;
  role: Role;
  world: World;
}): Effect.Effect<never, BindingError> {
  return fail({
    code: "world.role.unsupported",
    message: `${input.head}.as("${input.role}") cannot ${input.action}.`,
    world: input.world,
  });
}
