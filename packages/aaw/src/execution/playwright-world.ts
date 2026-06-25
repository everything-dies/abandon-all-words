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
  readonly network?: NetworkDriver | undefined;
  readonly page: Page;
  readonly trace?: readonly string[] | undefined;
}): World {
  return {
    network: input.network,
    target: (targetInput) => playwrightTarget({ ...targetInput, page: input.page }),
    trace: input.trace ?? ["world: start Playwright world"],
  };
}

function playwrightTarget(input: {
  readonly head: string;
  readonly page: Page;
  readonly role: string;
  readonly target: RoleTarget;
}): Target {
  return {
    shows: (value) => shows({ ...input, value }),
  };
}

function shows(input: {
  readonly head: string;
  readonly page: Page;
  readonly role: string;
  readonly target: RoleTarget;
  readonly value: Literal;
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
