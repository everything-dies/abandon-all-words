import type { Effect } from "effect";

import type { Denotation, WorldService } from "../runtime.js";
import { present } from "../runtime.js";

export function deliveryFee(): Effect.Effect<Denotation, never, WorldService> {
  return present((world) => world.component("Delivery Fee"));
}
