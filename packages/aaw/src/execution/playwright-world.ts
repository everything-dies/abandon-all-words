import { expect, type Page } from "@playwright/test";
import { Effect } from "effect";

import type {
  ActionResult,
  BindingError,
  Literal,
  NetworkDriver,
  RoleTarget,
  Target,
  World,
} from "./world.js";

export function playwrightWorld(input: {
  network?: NetworkDriver | undefined;
  page: Page;
  trace?: string[] | undefined;
}): World {
  return {
    network: input.network,
    target: (targetInput) => playwrightTarget({ ...targetInput, page: input.page }),
    trace: input.trace ?? ["world: start Playwright world"],
  };
}

function playwrightTarget(input: {
  head: string;
  page: Page;
  role: string;
  target: RoleTarget;
}): Target {
  return {
    shows: (value) => shows({ ...input, value }),
  };
}

function shows(input: {
  head: string;
  page: Page;
  role: string;
  target: RoleTarget;
  value: Literal;
}): Effect.Effect<ActionResult, BindingError> {
  return Effect.tryPromise({
    catch: (error) => ({
      code: "world.playwright.error",
      message: error instanceof Error ? error.message : String(error),
      trace: [],
    }),
    try: async () => {
      await expect(input.page.locator(input.target.selector)).toContainText(input.value.value);

      return {
        description: `${input.head}.as("${input.role}").shows("${input.value.value}")`,
        trace: [
          `driver: locator(${JSON.stringify(input.target.selector)})`,
          `driver: expect(locator).toContainText(${JSON.stringify(input.value.value)})`,
        ],
      };
    },
  });
}
