import { provide, type Resolve } from "../runtime.js";

export function given<A>(descendant: Resolve<A>): Resolve<A> {
  return provide((world) => world.mocked())(descendant);
}
