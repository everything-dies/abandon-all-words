import { Effect } from "effect";

import type { AssertionEffect, Denotation, Literal, WorldService } from "../runtime.js";

export function contain(input: {
  object: Effect.Effect<Literal>;
  subject: Effect.Effect<Denotation, never, WorldService>;
}): Effect.Effect<AssertionEffect, never, WorldService> {
  return Effect.gen(function* () {
    const subject = yield* input.subject;
    const object = yield* input.object;
    const table = yield* subject.as("table");

    return yield* table.shows(object);
  });
}
