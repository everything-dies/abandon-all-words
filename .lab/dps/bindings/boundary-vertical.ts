import path from "node:path";
import { pathToFileURL } from "node:url";

import { chromium, type Page } from "@playwright/test";
import { Effect } from "effect";

import { loadConsumerConfig } from "../../../src/config/consumer-loader.js";
import { playwrightWorld } from "../../../src/execution/playwright-world.js";
import { applySentenceMergePolicies, foldSentences } from "../../../src/execution/sentence-fold.js";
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

function configuredDeliveryFee(
  loaded: Awaited<ReturnType<typeof loadConsumerConfig>>,
): () => Effect.Effect<Denotation, BindingError, WorldService> {
  const term = loaded.bindings.find(
    (bindingModule) =>
      bindingModule.kind === "term" && bindingModule.termId === "components/delivery-fee",
  );
  const deliveryFeeBinding = term?.module["deliveryFee"];

  if (typeof deliveryFeeBinding !== "function") {
    throw new Error("Configured Delivery Fee binding must export deliveryFee().");
  }

  return deliveryFeeBinding as () => Effect.Effect<Denotation, BindingError, WorldService>;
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
  page: Page;
  state?: BoundaryState | undefined;
  trace?: string[] | undefined;
}): BoundaryWorld {
  const driver = playwrightWorld({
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
    const result = await runBoundaryVertical({ page });

    console.log(render(result));
  } finally {
    await browser.close();
  }
}

function fixtureUrl(): string {
  return pathToFileURL(path.resolve(".lab/dps/fixtures/create-flat.html")).href;
}

function render(result: ActionResult): string {
  return [
    "# boundary vertical",
    `effect: ${result.description}`,
    "trace:",
    ...result.trace.map((entry) => `  - ${entry}`),
  ].join("\n");
}
