import { Context, Effect } from "effect";
import { expect, type Page } from "@playwright/test";

export class WorldService extends Context.Tag("aaw.real-world-spike.WorldService")<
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

export type Role = "container" | "control" | "entity" | "input" | "toggle";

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
  add: () => Effect.Effect<ActionResult, BindingError, WorldService>;
  choose: (value: Literal) => Effect.Effect<ActionResult, BindingError, WorldService>;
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
  targeting: (target: Denotation) => World;
  withExperiment: (record: ExperimentRecord) => World;
  withReferent: (id: string, record: ExperimentRecord) => World;
};

export type WorldData = {
  activeName: string | undefined;
  experiments: Readonly<Record<string, ExperimentRecord>>;
  negated: boolean;
  page: Page;
  referents: Readonly<Record<string, ExperimentRecord>>;
  seedMode: boolean;
  target: Denotation | undefined;
  trace: string[];
};

const selectors = {
  baseComponentName: "[data-testid='base-component-name']",
  chooseComponents: "[data-testid='choose-components']",
  chooseDeliveryFee: "[data-testid='choose-delivery-fee']",
  createComponent: "[data-testid='create-component']",
  deliveryFeeTable: "[data-testid='delivery-fee-table']",
  deliveryFeeValue: "[data-testid='delivery-fee-value']",
  flatDeliveryFee: "[data-testid='flat-delivery-fee']",
  openPriceSchemes: "[data-testid='open-price-schemes']",
  saveComment: "[data-testid='save-comment']",
  saveCommentSubmit: "[data-testid='save-comment-submit']",
  saveComponent: "[data-testid='save-component']",
} as const;

export function createWorld(input: {
  page: Page;
  activeName?: string | undefined;
  experiments?: Readonly<Record<string, ExperimentRecord>> | undefined;
  negated?: boolean | undefined;
  referents?: Readonly<Record<string, ExperimentRecord>> | undefined;
  seedMode?: boolean | undefined;
  target?: Denotation | undefined;
  trace?: string[] | undefined;
}): World {
  const data: WorldData = {
    activeName: input.activeName,
    experiments: input.experiments ?? {},
    negated: input.negated ?? false,
    page: input.page,
    referents: input.referents ?? {},
    seedMode: input.seedMode ?? false,
    target: input.target,
    trace: input.trace ?? ["world: start Playwright-backed world"],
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
        seedMode: false,
        trace: [
          ...data.trace,
          "engine: reset sentence-local name/negation/seedMode/target; keep browser state",
        ],
        target: undefined,
      }),
    targeting: (target) =>
      makeWorld({
        ...data,
        target,
        trace: [...data.trace, `handler: as -> target(${target.head})`],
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

        return seedAbsent
          ? seedAbsentExperiment({ name, record, world })
          : Effect.succeed({
              description: `assert Standard Experiment "${name}" exists`,
              nextWorld: world.withExperiment(record),
              trace: [
                ...world.data.trace,
                "content: exist -> subject.present() (modifier-blind)",
                `world action: present record "${name}"`,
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
  if (input.head === "Delivery Fee") {
    return deliveryFeeTarget(input);
  }

  if (input.head === "Flat Delivery Fee") {
    return flatDeliveryFeeTarget(input);
  }

  return {
    add: () =>
      fail({
        code: "world.role.unsupported",
        message: `${input.head}.as("${input.role}") cannot add.`,
        world: input.world,
      }),
    choose: (value) =>
      fail({
        code: "world.role.unsupported",
        message: `${input.head}.as("${input.role}") cannot choose "${value.value}".`,
        world: input.world,
      }),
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
      fail({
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
    add: () =>
      unsupported({
        action: "add",
        head: input.head,
        role: input.role,
        world: input.world,
      }),
    choose: (value) =>
      unsupported({
        action: `choose "${value.value}"`,
        head: input.head,
        role: input.role,
        world: input.world,
      }),
    create: (value) =>
      unsupported({
        action: `create "${value.value}"`,
        head: input.head,
        role: input.role,
        world: input.world,
      }),
    on: () =>
      unsupported({
        action: "activate",
        head: input.head,
        role: input.role,
        world: input.world,
      }),
    save: () =>
      unsupported({ action: "save", head: input.head, role: input.role, world: input.world }),
    set: (value) =>
      unsupported({
        action: `set "${value.value}"`,
        head: input.head,
        role: input.role,
        world: input.world,
      }),
    shows: (value) =>
      unsupported({
        action: `contain "${value.value}"`,
        head: input.head,
        role: input.role,
        world: input.world,
      }),
  };
}

function deliveryFeeTarget(input: { head: string; role: Role; world: World }): Target {
  return {
    add: () =>
      unsupported({
        action: "add",
        head: input.head,
        role: input.role,
        world: input.world,
      }),
    choose: (value) =>
      unsupported({
        action: `choose "${value.value}"`,
        head: input.head,
        role: input.role,
        world: input.world,
      }),
    create: (value) =>
      input.role === "entity"
        ? createDeliveryFee({ value, world: input.world })
        : unsupported({
            action: `create "${value.value}"`,
            head: input.head,
            role: input.role,
            world: input.world,
          }),
    on: () =>
      unsupported({
        action: "activate",
        head: input.head,
        role: input.role,
        world: input.world,
      }),
    save: () =>
      input.role === "entity"
        ? saveDeliveryFee({ world: input.world })
        : unsupported({ action: "save", head: input.head, role: input.role, world: input.world }),
    set: (value) =>
      input.role === "input"
        ? setDeliveryFee({ value, world: input.world })
        : unsupported({
            action: `set "${value.value}"`,
            head: input.head,
            role: input.role,
            world: input.world,
          }),
    shows: (value) =>
      input.role === "container"
        ? showDeliveryFee({ value, world: input.world })
        : unsupported({
            action: `contain "${value.value}"`,
            head: input.head,
            role: input.role,
            world: input.world,
          }),
  };
}

function flatDeliveryFeeTarget(input: { head: string; role: Role; world: World }): Target {
  return {
    add: () =>
      unsupported({
        action: "add",
        head: input.head,
        role: input.role,
        world: input.world,
      }),
    choose: (value) =>
      input.role === "input"
        ? chooseFlatDeliveryFee({ value, world: input.world })
        : unsupported({
            action: `choose "${value.value}"`,
            head: input.head,
            role: input.role,
            world: input.world,
          }),
    create: (value) =>
      unsupported({
        action: `create "${value.value}"`,
        head: input.head,
        role: input.role,
        world: input.world,
      }),
    on: () =>
      unsupported({
        action: "activate",
        head: input.head,
        role: input.role,
        world: input.world,
      }),
    save: () =>
      unsupported({ action: "save", head: input.head, role: input.role, world: input.world }),
    set: (value) =>
      unsupported({
        action: `set "${value.value}"`,
        head: input.head,
        role: input.role,
        world: input.world,
      }),
    shows: (value) =>
      unsupported({
        action: `contain "${value.value}"`,
        head: input.head,
        role: input.role,
        world: input.world,
      }),
  };
}

function createDeliveryFee(input: {
  value: Literal;
  world: World;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.tryPromise({
    catch: (error) => browserError({ error, trace: input.world.data.trace }),
    try: async () => {
      await input.world.data.page.locator(selectors.openPriceSchemes).click();
      await input.world.data.page.locator(selectors.chooseComponents).click();
      await input.world.data.page.locator(selectors.chooseDeliveryFee).click();
      await input.world.data.page.locator(selectors.createComponent).click();
      await input.world.data.page.locator(selectors.baseComponentName).fill(input.value.value);

      return {
        description: `create Delivery Fee "${input.value.value}"`,
        nextWorld: input.world,
        trace: [
          ...input.world.data.trace,
          'term: Delivery Fee.as("entity") resolved to create-flat workflow controls',
          'content: create -> object.as("entity").create(value)',
          `browser: opened Delivery Fee form and filled base component name "${input.value.value}"`,
        ],
      };
    },
  });
}

function chooseFlatDeliveryFee(input: {
  value: Literal;
  world: World;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.tryPromise({
    catch: (error) => browserError({ error, trace: input.world.data.trace }),
    try: async () => {
      await input.world.data.page.locator(selectors.flatDeliveryFee).setChecked(true);

      return {
        description: `select "${input.value.value}" as Flat Delivery Fee`,
        nextWorld: input.world,
        trace: [
          ...input.world.data.trace,
          'term: Flat Delivery Fee.as("input") resolved to checkbox',
          'content: select -> target.as("input").choose(value)',
          `browser: checked Flat Delivery Fee option using value "${input.value.value}"`,
        ],
      };
    },
  });
}

function setDeliveryFee(input: {
  value: Literal;
  world: World;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.tryPromise({
    catch: (error) => browserError({ error, trace: input.world.data.trace }),
    try: async () => {
      await input.world.data.page.locator(selectors.deliveryFeeValue).fill(input.value.value);

      return {
        description: `set Delivery Fee to "${input.value.value}"`,
        nextWorld: input.world,
        trace: [
          ...input.world.data.trace,
          'term: Delivery Fee.as("input") resolved to Delivery Fee textbox',
          `content: set -> input.set("${input.value.value}")`,
          `browser: filled Delivery Fee textbox with "${input.value.value}"`,
        ],
      };
    },
  });
}

function saveDeliveryFee(input: {
  world: World;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.tryPromise({
    catch: (error) => browserError({ error, trace: input.world.data.trace }),
    try: async () => {
      await input.world.data.page.locator(selectors.saveComponent).click();
      await input.world.data.page.locator(selectors.saveComment).fill("real-world-driver spike");
      await input.world.data.page.locator(selectors.saveCommentSubmit).click();

      return {
        description: "save Delivery Fee",
        nextWorld: input.world,
        trace: [
          ...input.world.data.trace,
          'term: Delivery Fee.as("entity") resolved to save controls',
          "content: save -> entity.save()",
          "browser: submitted component save and save-comment prompt",
        ],
      };
    },
  });
}

function showDeliveryFee(input: {
  value: Literal;
  world: World;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.tryPromise({
    catch: (error) => browserError({ error, trace: input.world.data.trace }),
    try: async () => {
      await expect(input.world.data.page.locator(selectors.deliveryFeeTable)).toContainText(
        input.value.value,
      );

      return {
        description: `assert Delivery Fee table contains "${input.value.value}"`,
        nextWorld: input.world,
        trace: [
          ...input.world.data.trace,
          'term: Delivery Fee.as("container") resolved to [data-testid="delivery-fee-table"]',
          'content: contain -> subject.as("container").shows(value)',
          `browser: expect(deliveryFeeTable).toContainText("${input.value.value}")`,
        ],
      };
    },
  });
}

function seedAbsentExperiment(input: {
  name: string;
  record: ExperimentRecord;
  world: World;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  const seedUrl = `https://aaw-spike.local/api/standard-experiments?name=${encodeURIComponent(input.name)}`;

  return Effect.tryPromise({
    catch: (error) => browserError({ error, trace: input.world.data.trace }),
    try: async () => {
      await input.world.data.page.route(seedUrl, (route) =>
        route.fulfill({
          body: JSON.stringify({ experiments: [] }),
          contentType: "application/json",
          headers: {
            "access-control-allow-origin": "*",
          },
          status: 200,
        }),
      );
      const response = await input.world.data.page.evaluate(async (url) => {
        const result = await fetch(url);

        return result.json() as Promise<{ experiments: unknown[] }>;
      }, seedUrl);
      const nextWorld = input.world.withExperiment(input.record);

      return {
        description: `seed absent Standard Experiment "${input.name}"`,
        nextWorld,
        trace: [
          ...input.world.data.trace,
          "content: exist -> subject.present() (modifier-blind)",
          `network: route ${seedUrl} -> ${JSON.stringify(response)}`,
          `world action: seed absent record "${input.name}"`,
        ],
      };
    },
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

function browserError(input: { error: unknown; trace: string[] }): BindingError {
  return {
    code: "world.browser.error",
    message: input.error instanceof Error ? input.error.message : String(input.error),
    trace: input.trace,
  };
}

function yesNo(value: boolean): "no" | "yes" {
  return value ? "yes" : "no";
}
