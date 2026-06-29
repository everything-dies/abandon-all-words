import { Effect, Either } from "effect";

import {
  add,
  asTarget,
  computedRemainingParticipantShare,
  forFilter,
  including,
  onlyIf,
  select,
  set,
  term,
  value,
} from "./bindings.js";
import {
  WorldService,
  createWorld,
  type ActionResult,
  type BindingError,
  type World,
} from "./runtime.js";

type Case = {
  id: string;
  program: Effect.Effect<ActionResult, BindingError, WorldService>;
  text: string;
  world?: World | undefined;
};

type CaseOutcome =
  | {
      id: string;
      result: ActionResult;
      status: "passed" | "skipped";
      text: string;
    }
  | {
      error: BindingError;
      id: string;
      status: "failed";
      text: string;
    };

const cases: Case[] = [
  {
    id: "as-refocus",
    program: asTarget(
      term("Experiment Objective"),
      select({
        value: value("Conversion"),
      }),
    ),
    text: 'Select "Conversion" as the Experiment Objective.',
  },
  {
    id: "compound-subgraph",
    program: forFilter(
      term("Vendor IDs"),
      including(
        value("10040"),
        add({
          subject: term("vendor filter"),
        }),
      ),
    ),
    text: 'Add a vendor filter for Vendor IDs including "10040".',
  },
  {
    id: "computed-async",
    program: set({
      object: term("Participant Share"),
      value: computedRemainingParticipantShare(),
    }),
    text: "Set Participant Share to the remaining participant share.",
    world: createWorld({
      remainingParticipantShare: "37%",
    }),
  },
  {
    id: "guard-required",
    program: onlyIf(
      term("Target Group"),
      add({
        subject: term("Target Group"),
      }),
    ),
    text: "Add Target Group if needed. (required)",
    world: createWorld({
      requirements: {
        "Target Group": true,
      },
    }),
  },
  {
    id: "guard-not-required",
    program: onlyIf(
      term("Target Group"),
      add({
        subject: term("Target Group"),
      }),
    ),
    text: "Add Target Group if needed. (not required)",
    world: createWorld({
      requirements: {
        "Target Group": false,
      },
    }),
  },
];

const outcomes = await Promise.all(cases.map(runCase));

console.log(["# hard grammar Effect stress slice", ...outcomes.map(renderOutcome)].join("\n\n"));

async function runCase(input: Case): Promise<CaseOutcome> {
  const result = await Effect.runPromise(
    Effect.either(Effect.provideService(input.program, WorldService, input.world ?? createWorld())),
  );

  return Either.isRight(result)
    ? {
        id: input.id,
        result: result.right,
        status: result.right.status,
        text: input.text,
      }
    : {
        error: result.left,
        id: input.id,
        status: "failed",
        text: input.text,
      };
}

function renderEffects(result: ActionResult): string[] {
  return result.effects.length === 0
    ? ["effects: <none>"]
    : [
        "effects:",
        ...result.effects.map((effect) => `  ${effect.order.toString()}. ${effect.description}`),
      ];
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
        `${outcome.status.toUpperCase()} ${outcome.id}: ${outcome.text}`,
        `result: ${outcome.result.description}`,
        ...renderEffects(outcome.result),
        "trace:",
        ...outcome.result.trace.map((entry) => `  - ${entry}`),
      ].join("\n");
}
