import path from "node:path";
import { pathToFileURL } from "node:url";

import { chromium, type Page } from "@playwright/test";
import { Effect } from "effect";

import { playwrightWorld } from "../../../src/execution/playwright-world.js";
import {
  binding,
  literal,
  provide,
  type ActionResult,
  type BindingError,
  type Denotation,
  type Literal,
  type WorldService,
} from "../../../src/execution/world.js";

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
