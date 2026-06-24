import type { AssertionEffect, Denotation, Literal, Resolve } from "../runtime.js";
import { all } from "../runtime.js";

export function contain(input: {
  object: Resolve<Literal>;
  subject: Resolve<Denotation>;
}): Resolve<AssertionEffect> {
  return async (world) => {
    const { object, subject } = await all(input)(world);
    const table = await subject.as("table")(world);

    return table.shows(object)(world);
  };
}
