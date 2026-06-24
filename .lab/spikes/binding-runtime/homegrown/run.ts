import { contain } from "./bindings/contain.js";
import { deliveryFee } from "./bindings/delivery-fee.js";
import { given } from "./bindings/given.js";
import { createWorld, literal, type AssertionEffect, type Resolve } from "./runtime.js";

const sampleAssertion = contain({
  object: literal("Sample Flat DF"),
  subject: deliveryFee(),
});

const cases: {
  label: string;
  program: Resolve<AssertionEffect>;
}[] = [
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
      result: await scenario.program(createWorld()),
    }),
  ),
);

console.log(output.join(""));

function renderResult(input: { label: string; result: AssertionEffect }): string {
  return [
    `\n[homegrown] ${input.label}`,
    `effect: ${input.result.description}`,
    `world: ${input.result.worldMode}`,
    "trace:",
    ...input.result.trace.map((entry) => `- ${entry}`),
  ].join("\n");
}
