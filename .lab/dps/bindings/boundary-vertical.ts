import path from "node:path";
import { pathToFileURL } from "node:url";

import { chromium, type Page } from "@playwright/test";
import { Effect } from "effect";

import { loadConsumerConfig } from "../../../src/config/consumer-loader.js";
import { mswNetwork } from "../../../src/execution/msw-network.js";
import { playwrightWorld } from "../../../src/execution/playwright-world.js";
import { applySentenceMergePolicies, foldSentences } from "../../../src/execution/sentence-fold.js";
import { from as reportFrom, type Report } from "../../../src/report/from.js";
import { terminal as renderTerminalReport } from "../../../src/report/render.js";
import {
  $,
  binding,
  fail,
  literal,
  provide,
  type ActionResult,
  type BindingError,
  type Denotation,
  type Literal,
  type NetworkDriver,
  type RoleTarget,
  type World,
  type WorldService,
} from "../../../src/execution/world.js";
import type { SentenceFoldResult, SentenceProgram } from "../../../src/execution/sentence-fold.js";

type BoundaryState = {
  referents: Readonly<Record<string, Denotation | undefined>>;
  scope: string | undefined;
};

type BoundaryWorld = World & {
  boundary: BoundaryState & {
    page: Page;
  };
};

type ConfiguredDeliveryFeeModule = {
  deliveryFee: () => Effect.Effect<Denotation, BindingError, WorldService>;
  deliveryFeeComponentSeed: (input: {
    name: string;
    type: "Delivery Fee" | "Flat Delivery Fee";
    value: string;
  }) => Effect.Effect<ActionResult, BindingError, WorldService>;
  deliveryFeeComponentsEndpoint: string;
};

export function contain(input: {
  object: Effect.Effect<Literal>;
  subject: Effect.Effect<Denotation, BindingError, WorldService>;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const subject = yield* input.subject;
    const object = yield* input.object;
    const container = yield* subject.as("container");

    return yield* container.shows(object);
  });
}

export function deliveryFee(): Effect.Effect<Denotation, never, WorldService> {
  return binding({
    head: "Delivery Fee",
    roles: {
      container: {
        selector: "[data-testid='delivery-fee-table']",
      },
    },
  });
}

export async function runBoundaryVertical(input: { page: Page }): Promise<ActionResult> {
  await input.page.goto(fixtureUrl());

  return Effect.runPromise(
    provide(
      contain({
        object: literal("Delivery Fee"),
        subject: deliveryFee(),
      }),
      playwrightWorld({
        page: input.page,
      }),
    ),
  );
}

export async function runBoundaryThread(input: {
  includeEstablishingSentence?: boolean | undefined;
  page: Page;
  subject?: (() => Effect.Effect<Denotation, BindingError, WorldService>) | undefined;
}): Promise<SentenceFoldResult> {
  await input.page.goto(fixtureUrl());

  return foldSentences({
    initialWorld: boundaryWorld({ page: input.page }),
    sentences: [
      ...(input.includeEstablishingSentence === false
        ? []
        : [establishDeliveryFeeReferent({ subject: input.subject ?? deliveryFee })]),
      assertReferencedDeliveryFee(),
      addTargetGroupIfNeeded(),
    ],
    settle: ({ world }) => settleBoundaryWorld(world),
  });
}

export async function runConfiguredBoundaryThread(input: { page: Page }): Promise<{
  loaded: Awaited<ReturnType<typeof loadConsumerConfig>>;
  result: SentenceFoldResult;
}> {
  const loaded = await loadConsumerConfig(".lab/dps/aaw.config.ts");
  const errors = loaded.diagnostics.filter((diagnostic) => diagnostic.severity === "error");

  if (errors.length > 0) {
    throw new Error(errors.map((diagnostic) => diagnostic.message).join("\n"));
  }

  return {
    loaded,
    result: await runBoundaryThread({
      page: input.page,
      subject: configuredDeliveryFee(loaded),
    }),
  };
}

export async function runMswSeededBoundaryThread(input: {
  includeSeed?: boolean | undefined;
  page: Page;
}): Promise<{
  loaded: Awaited<ReturnType<typeof loadConsumerConfig>>;
  result: SentenceFoldResult;
}> {
  await input.page.goto(fixtureUrl());

  const loaded = await loadConsumerConfig(".lab/dps/aaw.config.ts");
  const errors = loaded.diagnostics.filter((diagnostic) => diagnostic.severity === "error");

  if (errors.length > 0) {
    throw new Error(errors.map((diagnostic) => diagnostic.message).join("\n"));
  }

  const deliveryFeeModule = configuredDeliveryFeeModule(loaded);
  const seededName = "MSW Seeded Flat DF";
  const seedSentence = seedDeliveryFeeComponent({
    seed: () =>
      deliveryFeeModule.deliveryFeeComponentSeed({
        name: seededName,
        type: "Flat Delivery Fee",
        value: "3.75",
      }),
  });
  const loadSentence = loadSeededDeliveryFees({
    endpoint: deliveryFeeModule.deliveryFeeComponentsEndpoint,
    page: input.page,
  });
  const assertSentence = assertDeliveryFeeTableContains({
    subject: deliveryFeeModule.deliveryFee,
    value: seededName,
  });

  return {
    loaded,
    result: await foldSentences({
      initialWorld: boundaryWorld({
        network: mswNetwork({ page: input.page }),
        page: input.page,
      }),
      sentences: [
        ...(input.includeSeed === false ? [] : [seedSentence]),
        loadSentence,
        assertSentence,
      ],
      settle: ({ world }) => settleBoundaryWorld(world),
    }),
  };
}

export async function runMswSeededBoundaryReport(input: { page: Page }): Promise<{
  failed: Report;
  failedText: string;
  passed: Report;
  passedText: string;
}> {
  const passed = await runMswSeededBoundaryThread({ page: input.page });
  const failed = await runMswSeededBoundaryThread({
    includeSeed: false,
    page: input.page,
  });

  const passedReport = reportFrom({
    program: passed.result,
    specId: "create-flat/msw-seeded",
  });
  const failedReport = reportFrom({
    program: failed.result,
    specId: "create-flat/msw-seed-missing",
  });

  return {
    failed: failedReport,
    failedText: renderTerminalReport(failedReport),
    passed: passedReport,
    passedText: renderTerminalReport(passedReport),
  };
}

function establishDeliveryFeeReferent(input: {
  subject: () => Effect.Effect<Denotation, BindingError, WorldService>;
}): SentenceProgram {
  return {
    id: "s1",
    program: Effect.gen(function* () {
      const subject = yield* input.subject();
      const result = yield* contain({
        object: literal("Delivery Fee"),
        subject: Effect.succeed(subject),
      });
      const nextWorld = yield* Effect.map($, (world) =>
        withBoundaryReferent({
          id: "component",
          referent: subject,
          world,
        }),
      );

      return {
        description: "establish Delivery Fee referent",
        nextWorld,
        steps: [
          {
            description: result.description,
            kind: "action" as const,
            order: 1,
            trace: result.trace,
          },
        ],
        trace: [...result.trace, 'world: referent("component") <- Delivery Fee'],
      };
    }),
    section: "Starting point",
    text: "A Delivery Fee component is present.",
  };
}

function seedDeliveryFeeComponent(input: {
  seed: () => Effect.Effect<ActionResult, BindingError, WorldService>;
}): SentenceProgram {
  return {
    id: "msw-seed-delivery-fee",
    program: input.seed(),
    section: "Starting point",
    text: "A Delivery Fee component exists in the network seed.",
  };
}

function loadSeededDeliveryFees(input: { endpoint: string; page: Page }): SentenceProgram {
  return {
    dependsOn: ["msw-seed-delivery-fee"],
    id: "load-delivery-fees",
    program: Effect.tryPromise({
      catch: (error) => ({
        code: "world.network.load_failed",
        message: error instanceof Error ? error.message : String(error),
        trace: [`app: loadDeliveryFees(${input.endpoint}) failed`],
      }),
      try: async () => {
        await input.page.evaluate(async (endpoint) => {
          const loadDeliveryFees = (
            globalThis as {
              loadDeliveryFees?: (endpoint: string) => Promise<void>;
            }
          ).loadDeliveryFees;

          if (loadDeliveryFees === undefined) {
            throw new Error("Fixture does not expose loadDeliveryFees(endpoint).");
          }

          await loadDeliveryFees(endpoint);
        }, input.endpoint);

        return {
          description: "load Delivery Fee components from the seeded network endpoint",
          trace: [`app: loadDeliveryFees(${input.endpoint})`],
        };
      },
    }),
    section: "Starting point",
    text: "Load Delivery Fee components from the seeded endpoint.",
  };
}

function configuredDeliveryFee(
  loaded: Awaited<ReturnType<typeof loadConsumerConfig>>,
): () => Effect.Effect<Denotation, BindingError, WorldService> {
  return configuredDeliveryFeeModule(loaded).deliveryFee;
}

function configuredDeliveryFeeModule(
  loaded: Awaited<ReturnType<typeof loadConsumerConfig>>,
): ConfiguredDeliveryFeeModule {
  const term = loaded.bindings.find(
    (bindingModule) =>
      bindingModule.kind === "term" && bindingModule.termId === "components/delivery-fee",
  );
  const deliveryFeeBinding = term?.module["deliveryFee"];
  const deliveryFeeComponentSeed = term?.module["deliveryFeeComponentSeed"];
  const deliveryFeeComponentsEndpoint = term?.module["deliveryFeeComponentsEndpoint"];

  if (typeof deliveryFeeBinding !== "function") {
    throw new Error("Configured Delivery Fee binding must export deliveryFee().");
  }

  if (typeof deliveryFeeComponentSeed !== "function") {
    throw new Error("Configured Delivery Fee binding must export deliveryFeeComponentSeed().");
  }

  if (typeof deliveryFeeComponentsEndpoint !== "string") {
    throw new Error("Configured Delivery Fee binding must export deliveryFeeComponentsEndpoint.");
  }

  return {
    deliveryFee: deliveryFeeBinding as () => Effect.Effect<Denotation, BindingError, WorldService>,
    deliveryFeeComponentSeed:
      deliveryFeeComponentSeed as ConfiguredDeliveryFeeModule["deliveryFeeComponentSeed"],
    deliveryFeeComponentsEndpoint,
  };
}

function assertReferencedDeliveryFee(): SentenceProgram {
  return {
    id: "s2",
    program: contain({
      object: literal("Delivery Fee"),
      subject: boundaryReferent("component"),
    }),
    section: "Expected outcome",
    text: "The component appears in the Delivery Fee table.",
  };
}

function assertDeliveryFeeTableContains(input: {
  subject: () => Effect.Effect<Denotation, BindingError, WorldService>;
  value: string;
}): SentenceProgram {
  return {
    dependsOn: ["load-delivery-fees"],
    id: "assert-delivery-fee-table",
    program: contain({
      object: literal(input.value),
      subject: input.subject(),
    }),
    section: "Expected outcome",
    text: `The Delivery Fee table contains "${input.value}".`,
  };
}

function addTargetGroupIfNeeded(): SentenceProgram {
  return {
    id: "s3",
    program: Effect.map($, (world) => ({
      description: "skip Target Group because it is not needed",
      status: "skipped" as const,
      steps: [],
      trace: [...world.trace, "guard: onlyIf -> Target Group not needed; skipped"],
    })),
    section: "Experiment configuration",
    text: "Add Target Group if needed.",
  };
}

function boundaryReferent(id: string): Effect.Effect<Denotation, BindingError, WorldService> {
  return Effect.flatMap($, (world) => {
    const referent = asBoundaryWorld(world).boundary.referents[id];

    return referent === undefined
      ? fail({
          code: "world.referent.missing",
          message: `No referent "${id}" is available in the forward world.`,
          trace: world.trace,
        })
      : Effect.succeed(referent);
  });
}

function boundaryWorld(input: {
  network?: NetworkDriver | undefined;
  page: Page;
  state?: BoundaryState | undefined;
  trace?: string[] | undefined;
}): BoundaryWorld {
  const driver = playwrightWorld({
    network: input.network,
    page: input.page,
    trace: input.trace,
  });

  return {
    ...driver,
    boundary: {
      page: input.page,
      referents: input.state?.referents ?? {},
      scope: input.state?.scope,
    },
    target: (targetInput: { head: string; role: string; target: RoleTarget }) =>
      driver.target(targetInput),
    trace: driver.trace,
  };
}

function withBoundaryReferent(input: {
  id: string;
  referent: Denotation;
  world: World;
}): BoundaryWorld {
  const world = asBoundaryWorld(input.world);

  return boundaryWorld({
    page: world.boundary.page,
    state: {
      referents: {
        ...world.boundary.referents,
        [input.id]: input.referent,
      },
      scope: "sentence-local",
    },
    trace: [...world.trace, `world: referent("${input.id}") <- ${input.referent.head}`],
  });
}

function settleBoundaryWorld(world: World): BoundaryWorld {
  const boundary = asBoundaryWorld(world);
  const settled = applySentenceMergePolicies({
    baseline: {
      referents: boundary.boundary.referents,
      scope: undefined,
    },
    next: {
      referents: boundary.boundary.referents,
      scope: boundary.boundary.scope,
    },
    policies: {
      referents: "rideForward",
      scope: "reset",
    },
  });

  return boundaryWorld({
    network: boundary.network,
    page: boundary.boundary.page,
    state: settled,
    trace: [...boundary.trace, "engine: reset sentence scope; keep referents"],
  });
}

function asBoundaryWorld(world: World): BoundaryWorld {
  return world as BoundaryWorld;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const browser = await chromium.launch();

  try {
    const page = await browser.newPage();
    const result = await runMswSeededBoundaryReport({ page });

    console.log([result.passedText, result.failedText].join("\n\n---\n\n"));
  } finally {
    await browser.close();
  }
}

function fixtureUrl(): string {
  return pathToFileURL(path.resolve(".lab/dps/fixtures/create-flat.html")).href;
}
