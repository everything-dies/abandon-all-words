import { Effect, Either } from "effect";

import {
  activate,
  contain,
  create,
  exist,
  given,
  named,
  no,
  save,
  set,
  standardExperiment,
  term,
  theExperiment,
  value,
} from "./bindings.js";
import { WorldService, createWorld, type PromptSentence, type SentenceOutcome } from "./runtime.js";

const experimentName = "DF Elasticity AB Test";
const hypothesis = "Lower Delivery Fee improves conversion";

const fullThread = [
  startingPoint(),
  createExperiment(),
  setHypothesis(),
  activateExperiment(),
  saveExperiment(),
  assertListContainsExperiment(),
];

const missingCreateThread = [
  startingPoint(),
  setHypothesis(),
  activateExperiment(),
  saveExperiment(),
  assertListContainsExperiment(),
];

const fullRun = await runThread({
  label: "full six-sentence thread",
  sentences: fullThread,
});
const missingCreateRun = await runThread({
  label: "missing Create demonstration",
  sentences: missingCreateThread,
});

console.log([fullRun, missingCreateRun].join("\n\n"));

function activateExperiment(): PromptSentence {
  return {
    id: "s4",
    program: activate({
      subject: theExperiment(),
    }),
    section: "Experiment configuration",
    text: "Activate the experiment.",
  };
}

function assertListContainsExperiment(): PromptSentence {
  return {
    id: "s6",
    program: contain({
      object: value(experimentName),
      subject: standardExperiment(),
    }),
    section: "Save result",
    text: `The Standard Experiment list contains "${experimentName}".`,
  };
}

function createExperiment(): PromptSentence {
  return {
    id: "s2",
    program: named(
      experimentName,
      create({
        object: standardExperiment(),
        value: value(experimentName),
      }),
    ),
    section: "Experiment configuration",
    text: `Create a new experiment named "${experimentName}".`,
  };
}

function saveExperiment(): PromptSentence {
  return {
    id: "s5",
    program: save({
      subject: theExperiment(),
    }),
    section: "Save result",
    text: "Save the experiment.",
  };
}

function setHypothesis(): PromptSentence {
  return {
    id: "s3",
    program: set({
      object: term("Experiment Hypothesis"),
      value: value(hypothesis),
    }),
    section: "Experiment configuration",
    text: `Set Experiment Hypothesis to "${hypothesis}".`,
  };
}

function startingPoint(): PromptSentence {
  return {
    id: "s1",
    program: given(
      no(
        named(
          experimentName,
          exist({
            subject: standardExperiment(),
          }),
        ),
      ),
    ),
    section: "Starting point",
    text: `There is no Standard Experiment named "${experimentName}".`,
  };
}

async function runThread(input: { label: string; sentences: PromptSentence[] }): Promise<string> {
  const result = await input.sentences.reduce(
    async (previous, sentence) => runSentence({ ...(await previous), sentence }),
    Promise.resolve({
      outcomes: [] as SentenceOutcome[],
      world: createWorld(),
    }),
  );

  return renderThread({
    label: input.label,
    outcomes: result.outcomes,
  });
}

async function runSentence(input: {
  outcomes: SentenceOutcome[];
  sentence: PromptSentence;
  world: ReturnType<typeof createWorld>;
}): Promise<{
  outcomes: SentenceOutcome[];
  world: ReturnType<typeof createWorld>;
}> {
  const result = await Effect.runPromise(
    Effect.either(Effect.provideService(input.sentence.program, WorldService, input.world)),
  );

  return Either.isRight(result)
    ? {
        outcomes: [
          ...input.outcomes,
          {
            description: result.right.description,
            id: input.sentence.id,
            section: input.sentence.section,
            status: "passed",
            text: input.sentence.text,
            trace: result.right.trace,
          },
        ],
        world: result.right.nextWorld.settle(),
      }
    : {
        outcomes: [
          ...input.outcomes,
          {
            error: result.left,
            id: input.sentence.id,
            section: input.sentence.section,
            status: "failed",
            text: input.sentence.text,
          },
        ],
        world: input.world.settle(),
      };
}

function renderOutcome(outcome: SentenceOutcome): string {
  return outcome.status === "passed"
    ? [
        `PASS ${outcome.id} [${outcome.section}] ${outcome.text}`,
        `effect: ${outcome.description}`,
        "trace:",
        ...outcome.trace.map((entry) => `  - ${entry}`),
      ].join("\n")
    : [
        `FAIL ${outcome.id} [${outcome.section}] ${outcome.text}`,
        `${outcome.error.code}: ${outcome.error.message}`,
        "trace:",
        ...outcome.error.trace.map((entry) => `  - ${entry}`),
      ].join("\n");
}

function renderThread(input: { label: string; outcomes: SentenceOutcome[] }): string {
  return [`# ${input.label}`, ...input.outcomes.map(renderOutcome)].join("\n\n");
}
