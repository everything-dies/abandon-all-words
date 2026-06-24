import { Effect, Either } from "effect";

import {
  assertBelow,
  assertIs,
  assertSumEquals,
  doubled,
  field,
  money,
  named,
  percent,
  remainder,
  value,
  variant,
  variants,
} from "./bindings.js";
import {
  WorldService,
  createWorld,
  type BindingError,
  type QueryResult,
  type World,
} from "./runtime.js";

type Case = {
  id: string;
  program: Effect.Effect<QueryResult, BindingError, WorldService>;
  text: string;
  world?: World | undefined;
};

type CaseOutcome =
  | {
      id: string;
      result: QueryResult;
      status: "passed";
      text: string;
    }
  | {
      error: BindingError;
      id: string;
      status: "failed";
      text: string;
    };

const variantSet = variants();
const control = named(variantSet, "Control");
const variantA = named(variantSet, "Variant A");

const cases: Case[] = [
  {
    id: "field-relation",
    program: assertBelow({
      amount: percent(20),
      left: field(variantA, "Delivery Fee"),
      right: field(control, "Delivery Fee"),
    }),
    text: "Variant A's Delivery Fee is 20% below Control's.",
  },
  {
    id: "remainder",
    program: assertIs({
      field: field(control, "Participant Share"),
      relation: remainder(),
    }),
    text: "Control's Participant Share is the remainder.",
  },
  {
    id: "aggregate",
    program: assertSumEquals({
      expected: percent(100),
      fieldName: "Participant Share",
      set: variantSet,
    }),
    text: "The participant shares across all variants must sum to 100%.",
  },
  {
    id: "delta",
    program: Effect.gen(function* () {
      const controlVariant = yield* control;

      return yield* variant()
        .like(controlVariant)
        .with("Delivery Fee", doubled())
        .with("Zone", value("Zone B"))
        .write("Variant C");
    }),
    text: "Add a variant identical to Control except Delivery Fee doubled and Zone B.",
  },
  {
    id: "fail-missing-reference",
    program: assertBelow({
      amount: percent(20),
      left: field(named(variantSet, "Variant A"), "Delivery Fee"),
      right: field(named(variantSet, "Ghost"), "Delivery Fee"),
    }),
    text: "A relation referencing a missing variant fails loud.",
  },
  {
    id: "fail-aggregate",
    program: assertSumEquals({
      expected: percent(100),
      fieldName: "Participant Share",
      set: variantSet,
    }),
    text: "Broken participant shares fail loud.",
    world: createWorld({
      variants: {
        control: {
          id: "control",
          name: "Control",
          fields: {
            "Delivery Fee": money(2.5),
            "Participant Share": percent(50),
            Variant: value("Control"),
            Zone: value("Zone A"),
          },
        },
        "variant-a": {
          id: "variant-a",
          name: "Variant A",
          fields: {
            "Delivery Fee": money(2),
            "Participant Share": percent(30),
            Variant: value("Variant A"),
            Zone: value("Zone A"),
          },
        },
      },
    }),
  },
];

const outcomes = await Promise.all(cases.map(runCase));

console.log(["# deep query-language spike", ...outcomes.map(renderOutcome)].join("\n\n"));

async function runCase(input: Case): Promise<CaseOutcome> {
  const result = await Effect.runPromise(
    Effect.either(Effect.provideService(input.program, WorldService, input.world ?? createWorld())),
  );

  return Either.isRight(result)
    ? {
        id: input.id,
        result: result.right,
        status: "passed",
        text: input.text,
      }
    : {
        error: result.left,
        id: input.id,
        status: "failed",
        text: input.text,
      };
}

function renderOutcome(outcome: CaseOutcome): string {
  return outcome.status === "failed"
    ? [
        `FAIL ${outcome.id}: ${outcome.text}`,
        `${outcome.error.code}: ${outcome.error.message}`,
        "trace:",
        ...outcome.error.trace.map((entry) => `  - ${entry}`),
      ].join("\n")
    : [
        `PASS ${outcome.id}: ${outcome.text}`,
        `result: ${outcome.result.description}`,
        "trace:",
        ...outcome.result.trace.map((entry) => `  - ${entry}`),
      ].join("\n");
}
