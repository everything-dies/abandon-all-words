import { Context, Effect } from "effect";

export class WorldService extends Context.Tag("aaw.spike.WorldService")<WorldService, World>() {}

export type AssertionEffect = {
  description: string;
  trace: string[];
  worldMode: WorldMode;
};

export type Denotation = {
  as: (role: "table") => Effect.Effect<TableSurface, never, WorldService>;
  head: string;
};

export type Literal = {
  value: string;
};

export type TableSurface = {
  shows: (literal: Literal) => Effect.Effect<AssertionEffect, never, WorldService>;
};

export type WorldMode = "mocked" | "plain";

export type World = {
  component: (name: string) => Denotation;
  in: (scope: string) => World;
  mocked: () => World;
  mode: WorldMode;
  scope: string;
  trace: string[];
};

export type TermScope = {
  head: string;
  present: <A>(resolve: (world: World) => A) => Effect.Effect<A, never, WorldService>;
};

export type VerbScope = {
  object: Effect.Effect<Literal>;
  subject: Effect.Effect<Denotation, never, WorldService>;
};

export function createWorld(input?: {
  mode?: WorldMode | undefined;
  scope?: string | undefined;
  trace?: string[] | undefined;
}): World {
  const mode = input?.mode ?? "plain";
  const scope = input?.scope ?? "document";
  const trace = input?.trace ?? [`world: start ${mode} in ${scope}`];

  return {
    component: (name) => component({ name, world: createWorld({ mode, scope, trace }) }),
    in: (nextScope) =>
      createWorld({
        mode,
        scope: nextScope,
        trace: [...trace, `world: scope ${scope} -> ${nextScope}`],
      }),
    mocked: () =>
      createWorld({
        mode: "mocked",
        scope,
        trace: [...trace, "given: provide world.mocked() for descendants"],
      }),
    mode,
    scope,
    trace,
  };
}

export function literal(value: string): Effect.Effect<Literal> {
  return Effect.succeed({ value });
}

export function present<A>(resolve: (world: World) => A): Effect.Effect<A, never, WorldService> {
  return Effect.map(WorldService, resolve);
}

function component(input: { name: string; world: World }): Denotation {
  return {
    as: (role) =>
      Effect.map(WorldService, () => ({
        shows: (literalValue) =>
          Effect.map(WorldService, (assertionWorld) => ({
            description: `${input.name} ${role} shows "${literalValue.value}"`,
            trace: [
              ...input.world.trace,
              `term: ${input.name} resolved as ${role} in ${input.world.mode} world`,
              `verb: contain asserts "${literalValue.value}" using ${assertionWorld.mode} world`,
            ],
            worldMode: assertionWorld.mode,
          })),
      })),
    head: input.name,
  };
}
