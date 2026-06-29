import { Context, Effect } from "effect";
import type { RequestHandler } from "msw";

export class WorldService extends Context.Tag("aaw.execution.WorldService")<
  WorldService,
  World
>() {}

export type ActionResult = {
  readonly description: string;
  readonly nextWorld?: World | undefined;
  readonly status?: ActionStatus | undefined;
  readonly steps?: readonly ActionStep[] | undefined;
  readonly trace: readonly string[];
};

export type ActionStatus = "passed" | "skipped";

export type ActionStep = {
  readonly description: string;
  readonly kind: "action" | "query";
  readonly order: number;
  readonly trace?: readonly string[] | undefined;
};

export type BindingError = {
  readonly code: string;
  readonly message: string;
  readonly trace: readonly string[];
};

export type Denotation = {
  readonly as: (role: string) => Effect.Effect<Target, BindingError, WorldService>;
  readonly head: string;
};

export type Literal = {
  readonly value: string;
};

export type NetworkDriver = {
  readonly seed: (input: NetworkSeed) => Effect.Effect<ActionResult, BindingError>;
};

export type NetworkSeed = {
  readonly description: string;
  readonly handlers: readonly RequestHandler[];
  readonly trace?: readonly string[] | undefined;
};

export type RoleTarget = {
  readonly selector: string;
};

export type Target = {
  readonly shows: (value: Literal) => Effect.Effect<ActionResult, BindingError, WorldService>;
};

export type TermBinding = {
  readonly head: string;
  readonly roles: Readonly<Record<string, RoleTarget | undefined>>;
};

export type World = {
  readonly network?: NetworkDriver | undefined;
  readonly target: (input: {
    readonly head: string;
    readonly role: string;
    readonly target: RoleTarget;
  }) => Target;
  readonly trace: readonly string[];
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
  readonly code: string;
  readonly message: string;
  readonly trace: readonly string[];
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
