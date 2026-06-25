import type { Page, Route } from "@playwright/test";
import { Effect } from "effect";
import { getResponse, type RequestHandler } from "msw";

import type { BindingError, NetworkDriver } from "./world.js";

// PROVISIONAL INTERNAL DRIVER: endpoint knowledge stays in consumer-supplied MSW handlers.
export function mswNetwork(input: {
  page: Page;
  trace?: readonly string[] | undefined;
}): NetworkDriver {
  const handlers: RequestHandler[] = [];
  const state: {
    routeInstalled?: Promise<void> | undefined;
  } = {};

  const ensureRoute = (): Promise<void> => {
    state.routeInstalled ??= input.page
      .route("**/*", async (route) => {
        const request = requestFromRoute(route);
        const response = await getResponse(handlers, request);

        if (response === undefined) {
          await route.continue();
          return;
        }

        await fulfillFromResponse({ response, route });
      })
      .then(() => undefined);

    return state.routeInstalled;
  };

  return {
    seed: (seed) =>
      Effect.tryPromise({
        catch: (error) => networkError({ error, trace: input.trace }),
        try: async () => {
          handlers.push(...seed.handlers);
          await ensureRoute();

          return {
            description: seed.description,
            steps: [
              {
                description: seed.description,
                kind: "action" as const,
                order: 1,
                trace: [
                  "driver: register MSW handlers through Playwright routing",
                  `driver: handlers += ${String(seed.handlers.length)}`,
                ],
              },
            ],
            trace: [
              ...(input.trace ?? []),
              ...(seed.trace ?? []),
              "driver: register MSW handlers through Playwright routing",
              `driver: handlers += ${String(seed.handlers.length)}`,
            ],
          };
        },
      }),
  };
}

async function fulfillFromResponse(input: { response: Response; route: Route }): Promise<void> {
  await input.route.fulfill({
    body: Buffer.from(await input.response.arrayBuffer()),
    headers: Object.fromEntries(input.response.headers.entries()),
    status: input.response.status,
  });
}

function requestFromRoute(route: Route): Request {
  const request = route.request();
  const body = request.postDataBuffer();

  return new Request(request.url(), {
    ...(body === null ? {} : { body: body.toString("utf8") }),
    headers: request.headers(),
    method: request.method(),
  });
}

function networkError(input: {
  error: unknown;
  trace?: readonly string[] | undefined;
}): BindingError {
  return {
    code: "world.msw.error",
    message: input.error instanceof Error ? input.error.message : String(input.error),
    trace: [...(input.trace ?? []), "driver: MSW network operation failed"],
  };
}
