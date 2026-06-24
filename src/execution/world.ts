import { Context, Effect } from "effect";
import type { RequestHandler } from "msw";

export class WorldService extends Context.Tag("aaw.execution.WorldService")<
  WorldService,
  World
>() {}

export type ActionResult = {
  description: string;
  nextWorld?: World | undefined;
  status?: ActionStatus | undefined;
  steps?: readonly ActionStep[] | undefined;
  trace: string[];
};

export type ActionStatus = "passed" | "skipped";

export type ActionStep = {
  description: string;
  kind: "action" | "query";
  order: number;
  trace?: readonly string[] | undefined;
};

export type BindingError = {
  code: string;
  message: string;
  trace: string[];
};

export type Denotation = {
  as: (role: string) => Effect.Effect<Target, BindingError, WorldService>;
  head: string;
};

export type Literal = {
  value: string;
};

export type NetworkDriver = {
  seed: (input: NetworkSeed) => Effect.Effect<ActionResult, BindingError>;
};

export type NetworkSeed = {
  description: string;
  handlers: readonly RequestHandler[];
  trace?: readonly string[] | undefined;
};

export type RoleTarget = {
  selector: string;
};

export type Target = {
  shows: (value: Literal) => Effect.Effect<ActionResult, BindingError, WorldService>;
};

export type TermBinding = {
  head: string;
  roles: Readonly<Record<string, RoleTarget | undefined>>;
};

export type World = {
  network?: NetworkDriver | undefined;
  target: (input: { head: string; role: string; target: RoleTarget }) => Target;
  trace: string[];
};

// PROVISIONAL INTERNAL PRIMITIVE: not exported from src/index.ts.
export const $ = WorldService;

// PROVISIONAL INTERNAL PRIMITIVE: not exported from src/index.ts.
export function binding(input: TermBinding): Effect.Effect<Denotation, never, WorldService> {
  return present(() => ({
    as: (role) =>
      Effect.flatMap($, (world) => {
        const target = input.roles[role];

        return target === undefined
          ? fail({
              code: "world.role.unbound",
              message: `${input.head} has no "${role}" role binding.`,
              trace: world.trace,
            })
          : Effect.succeed(
              world.target({
                head: input.head,
                role,
                target,
              }),
            );
      }),
    head: input.head,
  }));
}

export function fail(input: {
  code: string;
  message: string;
  trace: string[];
}): Effect.Effect<never, BindingError> {
  return Effect.fail(input);
}

export function literal(value: string): Effect.Effect<Literal> {
  return Effect.succeed({ value });
}

// PROVISIONAL INTERNAL PRIMITIVE: not exported from src/index.ts.
export function seedNetwork(
  input: NetworkSeed,
): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.flatMap($, (world) =>
    world.network === undefined
      ? fail({
          code: "world.network.missing",
          message: "No network driver is available for this world.",
          trace: world.trace,
        })
      : world.network.seed(input),
  );
}

// PROVISIONAL INTERNAL PRIMITIVE: not exported from src/index.ts.
export function present<A>(resolve: (world: World) => A): Effect.Effect<A, never, WorldService> {
  return Effect.map($, resolve);
}

// PROVISIONAL INTERNAL PRIMITIVE: not exported from src/index.ts.
export function provide<A, E, R>(
  program: Effect.Effect<A, E, R>,
  world: World,
): Effect.Effect<A, E, Exclude<R, WorldService>> {
  return Effect.provideService(program, WorldService, world);
}
