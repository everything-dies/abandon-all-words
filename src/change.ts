import { Context, type CustomCommands, type Spec } from "immutability-helper";

const context = new Context();

export function change<T, C extends CustomCommands<object> = never>(value: T, spec: Spec<T, C>): T {
  return context.update(value, spec);
}
