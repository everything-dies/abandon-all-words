import { Context, Effect } from "effect";

export class WorldService extends Context.Tag("aaw.prompt-spike.WorldService")<
  WorldService,
  World
>() {}

export type ActionResult = {
  description: string;
  nextWorld: World;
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
  present: () => Effect.Effect<ActionResult, BindingError, WorldService>;
};

export type ExperimentRecord = {
  active: boolean;
  exists: boolean;
  hypothesis?: string | undefined;
  name: string;
  saved: boolean;
  seed?: "absent" | undefined;
};

export type Literal = {
  value: string;
};

export type PromptSentence = {
  id: string;
  program: Effect.Effect<ActionResult, BindingError, WorldService>;
  section: string;
  text: string;
};

export type Role = "container" | "entity" | "input" | "toggle";

export type SentenceOutcome =
  | {
      description: string;
      id: string;
      section: string;
      status: "passed";
      text: string;
      trace: string[];
    }
  | {
      error: BindingError;
      id: string;
      section: string;
      status: "failed";
      text: string;
    };

export type Target = {
  create: (value: Literal) => Effect.Effect<ActionResult, BindingError, WorldService>;
  on: () => Effect.Effect<ActionResult, BindingError, WorldService>;
  save: () => Effect.Effect<ActionResult, BindingError, WorldService>;
  set: (value: Literal) => Effect.Effect<ActionResult, BindingError, WorldService>;
  shows: (value: Literal) => Effect.Effect<ActionResult, BindingError, WorldService>;
};

export type World = {
  calling: (name: string) => World;
  data: WorldData;
  entity: (id: "standard-experiment") => Denotation;
  named: (head: string) => Denotation;
  negated: () => World;
  referent: (id: string) => Effect.Effect<Denotation, BindingError>;
  seedMode: () => World;
  settle: () => World;
  withExperiment: (record: ExperimentRecord) => World;
  withReferent: (id: string, record: ExperimentRecord) => World;
};

export type WorldData = {
  activeName: string | undefined;
  experiments: Readonly<Record<string, ExperimentRecord>>;
  negated: boolean;
  referents: Readonly<Record<string, ExperimentRecord>>;
  seedMode: boolean;
  trace: string[];
};

export function createWorld(input?: Partial<WorldData>): World {
  const data: WorldData = {
    activeName: input?.activeName,
    experiments: input?.experiments ?? {},
    negated: input?.negated ?? false,
    referents: input?.referents ?? {},
    seedMode: input?.seedMode ?? false,
    trace: input?.trace ?? ["world: start plain execution world"],
  };

  return makeWorld(data);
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
  return Effect.succeed({ value });
}

export function namedExperiment(value: string): ExperimentRecord {
  return {
    active: false,
    exists: true,
    name: value,
    saved: false,
  };
}

export function present<A>(resolve: (world: World) => A): Effect.Effect<A, never, WorldService> {
  return Effect.map(WorldService, resolve);
}

function makeWorld(data: WorldData): World {
  const world: World = {
    calling: (name) =>
      makeWorld({
        ...data,
        activeName: name,
        trace: [...data.trace, `handler: named -> activeName("${name}")`],
      }),
    data,
    entity: (id) => standardExperimentDenotation({ head: "Standard Experiment", id }),
    named: (head) => genericDenotation({ head }),
    negated: () =>
      makeWorld({
        ...data,
        negated: true,
        trace: [...data.trace, "handler: no -> negated world for descendant content"],
      }),
    referent: (id) => {
      const record = data.referents[id];

      return record === undefined
        ? fail({
            code: "world.referent.missing",
            message: `No referent "${id}" is available in the forward world.`,
            world,
          })
        : Effect.succeed(standardExperimentDenotation({ head: id, record }));
    },
    seedMode: () =>
      makeWorld({
        ...data,
        seedMode: true,
        trace: [...data.trace, "handler: given -> seed mode rides forward"],
      }),
    settle: () =>
      makeWorld({
        ...data,
        activeName: undefined,
        negated: false,
        trace: [
          ...data.trace,
          "engine: reset sentence-local name/negation; keep seed state and referents",
        ],
      }),
    withExperiment: (record) =>
      makeWorld({
        ...data,
        experiments: {
          ...data.experiments,
          [record.name]: record,
        },
        trace: [
          ...data.trace,
          `world: record Standard Experiment "${record.name}" exists=${yesNo(record.exists)}`,
        ],
      }),
    withReferent: (id, record) =>
      makeWorld({
        ...data,
        referents: {
          ...data.referents,
          [id]: record,
        },
        trace: [...data.trace, `world: referent("${id}") <- Standard Experiment "${record.name}"`],
      }),
  };

  return world;
}

function standardExperimentDenotation(input: {
  head: string;
  id?: "standard-experiment" | undefined;
  record?: ExperimentRecord | undefined;
}): Denotation {
  return {
    as: (role) =>
      Effect.map(WorldService, (world) =>
        standardExperimentTarget({
          head: input.head,
          record: input.record,
          role,
          world,
        }),
      ),
    head: input.head,
    present: () =>
      Effect.flatMap(WorldService, (world) => {
        const name = world.data.activeName ?? input.record?.name;

        if (name === undefined) {
          return fail({
            code: "world.name.missing",
            message: "Standard Experiment presence needs a name.",
            world,
          });
        }

        const seedAbsent = world.data.seedMode && world.data.negated;
        const record: ExperimentRecord = {
          active: false,
          exists: !seedAbsent,
          name,
          saved: false,
          ...(seedAbsent ? { seed: "absent" } : {}),
        };
        const nextWorld = world.withExperiment(record);

        return Effect.succeed({
          description: seedAbsent
            ? `seed absent Standard Experiment "${name}"`
            : `assert Standard Experiment "${name}" exists`,
          nextWorld,
          trace: [
            ...world.data.trace,
            "content: exist -> subject.present() (modifier-blind)",
            seedAbsent
              ? `world action: seed absent record "${name}"`
              : `world action: present record "${name}"`,
          ],
        });
      }),
  };
}

function genericDenotation(input: { head: string }): Denotation {
  return {
    as: (role) =>
      Effect.map(WorldService, (world) =>
        genericTarget({
          head: input.head,
          role,
          world,
        }),
      ),
    head: input.head,
    present: () =>
      Effect.flatMap(WorldService, (world) =>
        fail({
          code: "world.generic.present.unsupported",
          message: `${input.head} has no standalone present() meaning in this spike.`,
          world,
        }),
      ),
  };
}

function genericTarget(input: { head: string; role: Role; world: World }): Target {
  return {
    create: (value) =>
      fail({
        code: "world.role.unsupported",
        message: `${input.head}.as("${input.role}") cannot create "${value.value}".`,
        world: input.world,
      }),
    on: () =>
      fail({
        code: "world.role.unsupported",
        message: `${input.head}.as("${input.role}") cannot activate.`,
        world: input.world,
      }),
    save: () =>
      fail({
        code: "world.role.unsupported",
        message: `${input.head}.as("${input.role}") cannot save.`,
        world: input.world,
      }),
    set: (value) =>
      input.role === "input"
        ? Effect.succeed({
            description: `set ${input.head} to "${value.value}"`,
            nextWorld: input.world,
            trace: [
              ...input.world.data.trace,
              `term: ${input.head}.as("input") resolved by generic term binding`,
              `content: set -> input.set("${value.value}")`,
            ],
          })
        : fail({
            code: "world.role.unsupported",
            message: `${input.head}.as("${input.role}") cannot set "${value.value}".`,
            world: input.world,
          }),
    shows: (value) =>
      fail({
        code: "world.role.unsupported",
        message: `${input.head}.as("${input.role}") cannot contain "${value.value}".`,
        world: input.world,
      }),
  };
}

function standardExperimentTarget(input: {
  head: string;
  record: ExperimentRecord | undefined;
  role: Role;
  world: World;
}): Target {
  return {
    create: (value) =>
      input.role === "entity"
        ? createExperiment({ value, world: input.world })
        : unsupported({ action: "create", head: input.head, role: input.role, world: input.world }),
    on: () =>
      input.role === "toggle" && input.record !== undefined
        ? updateExperiment({
            describe: (record) => `activate Standard Experiment "${record.name}"`,
            mutate: (record) => ({
              ...record,
              active: true,
            }),
            trace: (record) => `content: activate -> ${record.name}.as("toggle").on()`,
            world: input.world,
            record: input.record,
          })
        : unsupported({
            action: "activate",
            head: input.head,
            role: input.role,
            world: input.world,
          }),
    save: () =>
      input.role === "entity" && input.record !== undefined
        ? updateExperiment({
            describe: (record) => `save Standard Experiment "${record.name}"`,
            mutate: (record) => ({
              ...record,
              saved: true,
            }),
            trace: (record) => `content: save -> ${record.name}.as("entity").save()`,
            world: input.world,
            record: input.record,
          })
        : unsupported({ action: "save", head: input.head, role: input.role, world: input.world }),
    set: (value) =>
      unsupported({
        action: `set "${value.value}"`,
        head: input.head,
        role: input.role,
        world: input.world,
      }),
    shows: (value) =>
      input.role === "container"
        ? showExperimentInList({ value, world: input.world })
        : unsupported({
            action: `contain "${value.value}"`,
            head: input.head,
            role: input.role,
            world: input.world,
          }),
  };
}

function createExperiment(input: {
  value: Literal;
  world: World;
}): Effect.Effect<ActionResult, BindingError> {
  const existing = input.world.data.experiments[input.value.value];
  const record = {
    ...(existing ?? namedExperiment(input.value.value)),
    exists: true,
  };
  const nextWorld = input.world.withExperiment(record).withReferent("experiment", record);

  return Effect.succeed({
    description: `create Standard Experiment "${input.value.value}"`,
    nextWorld,
    trace: [
      ...input.world.data.trace,
      'content: create -> object.as("entity").create(value)',
      existing?.seed === "absent"
        ? `world action: create reuses absent seed record "${input.value.value}"`
        : `world action: create new Standard Experiment "${input.value.value}"`,
      `world action: provide referent("experiment") forward`,
    ],
  });
}

function showExperimentInList(input: {
  value: Literal;
  world: World;
}): Effect.Effect<ActionResult, BindingError> {
  const record = input.world.data.experiments[input.value.value];

  return record?.exists === true
    ? Effect.succeed({
        description: `assert Standard Experiment list contains "${input.value.value}"`,
        nextWorld: input.world,
        trace: [
          ...input.world.data.trace,
          'content: contain -> subject.as("container").shows(value)',
          `world action: list assertion sees "${input.value.value}" exists=${yesNo(record.exists)} saved=${yesNo(record.saved)}`,
        ],
      })
    : fail({
        code: "world.entity.missing",
        message: `Standard Experiment list does not contain "${input.value.value}".`,
        world: input.world,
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

function yesNo(value: boolean): "no" | "yes" {
  return value ? "yes" : "no";
}

function updateExperiment(input: {
  describe: (record: ExperimentRecord) => string;
  mutate: (record: ExperimentRecord) => ExperimentRecord;
  record: ExperimentRecord;
  trace: (record: ExperimentRecord) => string;
  world: World;
}): Effect.Effect<ActionResult, BindingError> {
  const record = input.mutate(input.record);
  const nextWorld = input.world.withExperiment(record).withReferent("experiment", record);

  return Effect.succeed({
    description: input.describe(record),
    nextWorld,
    trace: [
      ...input.world.data.trace,
      input.trace(record),
      `world action: keep referent("experiment") current after action`,
    ],
  });
}
