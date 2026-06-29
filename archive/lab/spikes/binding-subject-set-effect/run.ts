import { Effect, Either } from "effect";

import {
  all,
  assertInheritedFromLowerPriorityAssignments,
  componentFields,
  desired,
  empty,
  leaveEmpty,
  some,
  where,
} from "./bindings.js";
import {
  WorldService,
  createWorld,
  type ActionResult,
  type BindingError,
  type World,
} from "./runtime.js";

type CaseOutcome =
  | {
      id: string;
      outcomes: SentenceOutcome[];
      status: "passed";
      title: string;
    }
  | {
      id: string;
      outcomes: SentenceOutcome[];
      status: "failed";
      title: string;
    };

type Program = Effect.Effect<ActionResult, BindingError, WorldService>;

type Sentence = {
  id: string;
  program: Program;
  text: string;
};

type SentenceOutcome =
  | {
      id: string;
      result: ActionResult;
      status: "passed";
      text: string;
    }
  | {
      error: BindingError;
      id: string;
      status: "failed";
      text: string;
    };

const happySentences: Sentence[] = [
  {
    id: "p206-s1",
    program: leaveEmpty({
      subject: some(desired(componentFields())),
    }),
    text: "Leave the desired component fields empty.",
  },
  {
    id: "p206-s2",
    program: assertInheritedFromLowerPriorityAssignments({
      subject: all(where(desired(componentFields()), empty())),
    }),
    text: "The empty component fields are inherited from lower-priority assignments.",
  },
];

const cases = [
  runCase({
    id: "p206-happy",
    sentences: happySentences,
    title: "p206 subject-set traversal",
    world: createWorld(),
  }),
  runCase({
    id: "p206-empty-set",
    sentences: [
      {
        id: "p206-empty-s1",
        program: leaveEmpty({
          subject: some(desired(componentFields())),
        }),
        text: "Leave the desired component fields empty.",
      },
    ],
    title: "fail loud when desired component-field set is empty",
    world: createWorld({
      desiredComponentFieldIds: [],
    }),
  }),
  runCase({
    id: "p206-zero-is-not-empty",
    sentences: [
      {
        id: "p206-zero-s1",
        program: assertInheritedFromLowerPriorityAssignments({
          subject: some(where(desired(componentFields()), empty())),
        }),
        text: "A zero-value component is not the same as an empty component field.",
      },
    ],
    title: "explicit zero does not satisfy empty-field traversal",
    world: createWorld({
      desiredComponentFieldIds: ["priority-fee"],
    }),
  }),
];

const outcomes = await Promise.all(cases);

console.log(["# p206 subject-set query API spike", ...outcomes.map(renderCase)].join("\n\n"));

async function runCase(input: {
  id: string;
  sentences: readonly Sentence[];
  title: string;
  world: World;
}): Promise<CaseOutcome> {
  return runRemaining({
    ...input,
    outcomes: [],
  });
}

async function runRemaining(input: {
  id: string;
  outcomes: readonly SentenceOutcome[];
  sentences: readonly Sentence[];
  title: string;
  world: World;
}): Promise<CaseOutcome> {
  const [sentence, ...remaining] = input.sentences;

  if (sentence === undefined) {
    return {
      id: input.id,
      outcomes: [...input.outcomes],
      status: "passed",
      title: input.title,
    };
  }

  const outcome = await runSentence({ sentence, world: input.world });
  const outcomes = [...input.outcomes, outcome];

  return outcome.status === "failed"
    ? {
        id: input.id,
        outcomes,
        status: "failed",
        title: input.title,
      }
    : runRemaining({
        ...input,
        outcomes,
        sentences: remaining,
        world: outcome.result.nextWorld.settle(),
      });
}

async function runSentence(input: { sentence: Sentence; world: World }): Promise<SentenceOutcome> {
  const result = await Effect.runPromise(
    Effect.either(Effect.provideService(input.sentence.program, WorldService, input.world)),
  );

  return Either.isRight(result)
    ? {
        id: input.sentence.id,
        result: result.right,
        status: "passed",
        text: input.sentence.text,
      }
    : {
        error: result.left,
        id: input.sentence.id,
        status: "failed",
        text: input.sentence.text,
      };
}

function renderCase(outcome: CaseOutcome): string {
  return [
    `${outcome.status.toUpperCase()} ${outcome.id}: ${outcome.title}`,
    ...outcome.outcomes.flatMap(renderSentence),
  ].join("\n");
}

function renderSentence(outcome: SentenceOutcome): string[] {
  return outcome.status === "failed"
    ? [
        `  FAIL ${outcome.id}: ${outcome.text}`,
        `  ${outcome.error.code}: ${outcome.error.message}`,
        "  trace:",
        ...outcome.error.trace.map((entry) => `    - ${entry}`),
      ]
    : [
        `  PASS ${outcome.id}: ${outcome.text}`,
        `  result: ${outcome.result.description}`,
        "  effects:",
        ...outcome.result.effects.map(
          (effect) => `    ${effect.order.toString()}. ${effect.description}`,
        ),
        "  trace:",
        ...outcome.result.trace.map((entry) => `    - ${entry}`),
      ];
}
