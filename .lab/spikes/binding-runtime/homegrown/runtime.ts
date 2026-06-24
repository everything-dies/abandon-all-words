export type AssertionEffect = {
  description: string;
  trace: string[];
  worldMode: WorldMode;
};

export type Denotation = {
  as: (role: "table") => Resolve<TableSurface>;
  head: string;
};

export type Literal = {
  value: string;
};

export type Resolve<A> = (world: World) => Promise<A>;

export type TableSurface = {
  shows: (literal: Literal) => Resolve<AssertionEffect>;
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
  present: <A>(resolve: (world: World) => A) => Resolve<A>;
};

export function all<A extends Record<string, Resolve<unknown>>>(
  input: A,
): Resolve<{ [K in keyof A]: Awaited<ReturnType<A[K]>> }> {
  return async (world) => {
    const entries = await Promise.all(
      Object.entries(input).map(async ([key, resolve]) => [key, await resolve(world)] as const),
    );

    return Object.fromEntries(entries) as { [K in keyof A]: Awaited<ReturnType<A[K]>> };
  };
}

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

export function literal(value: string): Resolve<Literal> {
  return () => Promise.resolve({ value });
}

export function map<A, B>(resolve: Resolve<A>, project: (value: A) => B): Resolve<B> {
  return async (world) => project(await resolve(world));
}

export function pipe<A>(value: A, ...steps: ((input: A) => A)[]): A {
  return steps.reduce((current, step) => step(current), value);
}

export function present<A>(resolve: (world: World) => A): Resolve<A> {
  return (world) => Promise.resolve(resolve(world));
}

export function provide(change: (world: World) => World): <A>(resolve: Resolve<A>) => Resolve<A> {
  return (resolve) => async (world) => resolve(change(world));
}

function component(input: { name: string; world: World }): Denotation {
  return {
    as: (role) => () =>
      Promise.resolve({
        shows: (literalValue) => (assertionWorld) =>
          Promise.resolve({
            description: `${input.name} ${role} shows "${literalValue.value}"`,
            trace: [
              ...input.world.trace,
              `term: ${input.name} resolved as ${role} in ${input.world.mode} world`,
              `verb: contain asserts "${literalValue.value}" using ${assertionWorld.mode} world`,
            ],
            worldMode: assertionWorld.mode,
          }),
      }),
    head: input.name,
  };
}
