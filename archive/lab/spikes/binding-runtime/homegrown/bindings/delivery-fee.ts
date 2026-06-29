import type { Denotation, Resolve } from "../runtime.js";
import { present } from "../runtime.js";

export function deliveryFee(): Resolve<Denotation> {
  return present((world) => world.component("Delivery Fee"));
}
