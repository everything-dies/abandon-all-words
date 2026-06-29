import { Effect } from "effect";

import { WorldService } from "../runtime.js";

export function given<A, E, R>(
  descendant: Effect.Effect<A, E, R>,
): Effect.Effect<A, E, Exclude<R, WorldService> | WorldService> {
  return Effect.flatMap(WorldService, (world) =>
    Effect.provideService(descendant, WorldService, world.mocked()),
  );
}
