import { Effect } from "effect";

import {
  WorldService,
  fail,
  literal,
  present,
  type ActionResult,
  type BindingError,
  type Denotation,
  type Literal,
} from "./runtime.js";

export function add(input: {
  subject: Effect.Effect<Denotation, BindingError, WorldService>;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const subject = yield* input.subject;
    const control = yield* subject.as("control");

    return yield* control.add();
  });
}

export function asTarget<A, E, R>(
  complement: Effect.Effect<Denotation, BindingError, WorldService>,
  descendant: Effect.Effect<A, E, R>,
): Effect.Effect<A, E | BindingError, Exclude<R, WorldService> | WorldService> {
  return Effect.gen(function* () {
    const target = yield* complement;
    const world = yield* WorldService;

    return yield* Effect.provideService(descendant, WorldService, world.targeting(target));
  });
}

export function computedRemainingParticipantShare(): Effect.Effect<Literal, never, WorldService> {
  return Effect.flatMap(WorldService, (world) =>
    Effect.promise(async () => {
      const value = await world.queryRemainingParticipantShare();

      return {
        trace: [
          "query: declared async world query remainingParticipantShare",
          `query: resolved remainingParticipantShare="${value}"`,
        ],
        value,
      };
    }),
  );
}

export function forFilter<A, E, R>(
  complement: Effect.Effect<Denotation, BindingError, WorldService>,
  descendant: Effect.Effect<A, E, R>,
): Effect.Effect<A, E | BindingError, Exclude<R, WorldService> | WorldService> {
  return Effect.gen(function* () {
    const filterType = yield* complement;
    const world = yield* WorldService;

    return yield* Effect.provideService(descendant, WorldService, world.forFilter(filterType));
  });
}

export function including<A, E, R>(
  value: Effect.Effect<Literal>,
  descendant: Effect.Effect<A, E, R>,
): Effect.Effect<A, E, Exclude<R, WorldService> | WorldService> {
  return Effect.gen(function* () {
    const included = yield* value;
    const world = yield* WorldService;

    return yield* Effect.provideService(descendant, WorldService, world.including(included));
  });
}

export function onlyIf<E, R>(
  subject: Effect.Effect<Denotation, BindingError, WorldService>,
  descendant: Effect.Effect<ActionResult, E, R>,
): Effect.Effect<ActionResult, E | BindingError, Exclude<R, WorldService> | WorldService> {
  return Effect.gen(function* () {
    const guardedSubject = yield* subject;
    const world = yield* WorldService;
    const required = world.requires(guardedSubject);

    return required
      ? yield* Effect.provideService(
          descendant,
          WorldService,
          world.noted(`guard: if-needed -> ${guardedSubject.head} required, run descendant`),
        )
      : {
          description: `skip ${guardedSubject.head}; not needed`,
          effects: [],
          nextWorld: world,
          status: "skipped" as const,
          trace: [
            ...world.data.trace,
            `guard: if-needed -> ${guardedSubject.head} not required, skip descendant`,
          ],
        };
  });
}

export function select(input: {
  value: Effect.Effect<Literal>;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const world = yield* WorldService;
    const target = world.data.target;

    if (target === undefined) {
      return yield* fail({
        code: "world.target.missing",
        message: "select needs a focused target; use an as-handler first.",
        world,
      });
    }

    const value = yield* input.value;
    const inputTarget = yield* target.as("input");

    return yield* inputTarget.choose(value);
  });
}

export function set(input: {
  object: Effect.Effect<Denotation, BindingError, WorldService>;
  value: Effect.Effect<Literal, never, WorldService>;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const object = yield* input.object;
    const value = yield* input.value;
    const inputTarget = yield* object.as("input");

    return yield* inputTarget.set(value);
  });
}

export function term(head: string): Effect.Effect<Denotation, never, WorldService> {
  return present((world) => world.named(head));
}

export function value(text: string): Effect.Effect<Literal> {
  return literal(text);
}
