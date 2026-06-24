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

// Copied from ../binding-prompt-effect/bindings.ts. The bodies are intentionally unchanged;
// #12 swaps the World implementation underneath them.
export function activate(input: {
  subject: Effect.Effect<Denotation, BindingError, WorldService>;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const subject = yield* input.subject;
    const toggle = yield* subject.as("toggle");

    return yield* toggle.on();
  });
}

// Copied from ../binding-hard-grammar-effect/bindings.ts. The body is intentionally unchanged;
// #12 swaps the World implementation underneath it.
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

export function create(input: {
  object: Effect.Effect<Denotation, BindingError, WorldService>;
  value: Effect.Effect<Literal>;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const object = yield* input.object;
    const value = yield* input.value;
    const entity = yield* object.as("entity");

    return yield* entity.create(value);
  });
}

export function exist(input: {
  subject: Effect.Effect<Denotation, BindingError, WorldService>;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.flatMap(input.subject, (subject) => subject.present());
}

export function given<A, E, R>(
  descendant: Effect.Effect<A, E, R>,
): Effect.Effect<A, E, Exclude<R, WorldService> | WorldService> {
  return Effect.flatMap(WorldService, (world) =>
    Effect.provideService(descendant, WorldService, world.seedMode()),
  );
}

export function named<A, E, R>(
  value: string,
  descendant: Effect.Effect<A, E, R>,
): Effect.Effect<A, E, Exclude<R, WorldService> | WorldService> {
  return Effect.flatMap(WorldService, (world) =>
    Effect.provideService(descendant, WorldService, world.calling(value)),
  );
}

export function no<A, E, R>(
  descendant: Effect.Effect<A, E, R>,
): Effect.Effect<A, E, Exclude<R, WorldService> | WorldService> {
  return Effect.flatMap(WorldService, (world) =>
    Effect.provideService(descendant, WorldService, world.negated()),
  );
}

export function save(input: {
  subject: Effect.Effect<Denotation, BindingError, WorldService>;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const subject = yield* input.subject;
    const entity = yield* subject.as("entity");

    return yield* entity.save();
  });
}

export function set(input: {
  object: Effect.Effect<Denotation, BindingError, WorldService>;
  value: Effect.Effect<Literal>;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const object = yield* input.object;
    const value = yield* input.value;
    const inputTarget = yield* object.as("input");

    return yield* inputTarget.set(value);
  });
}

// Copied from ../binding-hard-grammar-effect/bindings.ts. The body is intentionally unchanged;
// #12 swaps the World implementation underneath it.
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

export function standardExperiment(): Effect.Effect<Denotation, never, WorldService> {
  return present((world) => world.entity("standard-experiment"));
}

export function term(head: string): Effect.Effect<Denotation, never, WorldService> {
  return present((world) => world.named(head));
}

export function theExperiment(): Effect.Effect<Denotation, BindingError, WorldService> {
  return Effect.flatMap(WorldService, (world) =>
    Effect.mapError(world.referent("experiment"), (error) => ({
      ...error,
      message: `the experiment failed loud: ${error.message}`,
    })),
  );
}

export function value(text: string): Effect.Effect<Literal> {
  return literal(text);
}

export function unsupportedSentence(
  message: string,
): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.flatMap(WorldService, (world) =>
    fail({
      code: "sentence.unsupported",
      message,
      world,
    }),
  );
}
