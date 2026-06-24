import { Effect } from "effect";

import { contain } from "./bindings/contain.js";
import { deliveryFee } from "./bindings/delivery-fee.js";
import { given } from "./bindings/given.js";
import { createWorld, literal, WorldService, type AssertionEffect } from "./runtime.js";

const sampleAssertion = contain({
  object: literal("Sample Flat DF"),
  subject: deliveryFee(),
});

const cases = [
  {
    label: "with given",
    program: given(sampleAssertion),
  },
  {
    label: "without given",
    program: sampleAssertion,
  },
];

const output = await Promise.all(
  cases.map(async (scenario) =>
    renderResult({
      label: scenario.label,
      result: await Effect.runPromise(
        Effect.provideService(scenario.program, WorldService, createWorld()),
      ),
    }),
  ),
);

console.log(output.join(""));

function renderResult(input: { label: string; result: AssertionEffect }): string {
  return [
    `\n[effect] ${input.label}`,
    `effect: ${input.result.description}`,
    `world: ${input.result.worldMode}`,
    "trace:",
    ...input.result.trace.map((entry) => `- ${entry}`),
  ].join("\n");
}
