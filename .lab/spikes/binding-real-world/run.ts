import path from "node:path";
import { pathToFileURL } from "node:url";

import { chromium, type Page } from "@playwright/test";
import { Effect, Either } from "effect";

import {
  asTarget,
  contain,
  create,
  exist,
  given,
  named,
  no,
  save,
  select,
  set,
  standardExperiment,
  term,
  value,
} from "./bindings.js";
import { WorldService, createWorld, type PromptSentence, type SentenceOutcome } from "./runtime.js";

const componentName = "Sample Flat DF";
const componentValue = "2.50";
const seededExperimentName = "DF Elasticity AB Test";

const browser = await chromium.launch();

try {
  const page = await browser.newPage();

  await page.goto(fixtureUrl());

  const output = await runThread({
    label: "real Playwright-backed create-flat world",
    page,
    sentences: [
      seedAbsentExperiment(),
      createDeliveryFee(),
      selectFlatDeliveryFee(),
      setDeliveryFeeValue(),
      saveDeliveryFee(),
      assertDeliveryFeeTableContainsName(),
      assertDeliveryFeeTableContainsType(),
    ],
  });

  console.log(output);
} finally {
  await browser.close();
}

function assertDeliveryFeeTableContainsName(): PromptSentence {
  return {
    id: "r6",
    program: contain({
      object: value(componentName),
      subject: term("Delivery Fee"),
    }),
    section: "Expected outcome",
    text: `The Delivery Fee table contains "${componentName}".`,
  };
}

function assertDeliveryFeeTableContainsType(): PromptSentence {
  return {
    id: "r7",
    program: contain({
      object: value("Flat Delivery Fee"),
      subject: term("Delivery Fee"),
    }),
    section: "Expected outcome",
    text: 'The Delivery Fee table contains "Flat Delivery Fee".',
  };
}

function createDeliveryFee(): PromptSentence {
  return {
    id: "r2",
    program: create({
      object: term("Delivery Fee"),
      value: value(componentName),
    }),
    section: "Workflow",
    text: `Create Delivery Fee named "${componentName}".`,
  };
}

function saveDeliveryFee(): PromptSentence {
  return {
    id: "r5",
    program: save({
      subject: term("Delivery Fee"),
    }),
    section: "Workflow",
    text: "Save Delivery Fee.",
  };
}

function selectFlatDeliveryFee(): PromptSentence {
  return {
    id: "r3",
    program: asTarget(
      term("Flat Delivery Fee"),
      select({
        value: value("Checked"),
      }),
    ),
    section: "Workflow",
    text: 'Select "Checked" as the Flat Delivery Fee option.',
  };
}

function seedAbsentExperiment(): PromptSentence {
  return {
    id: "r1",
    program: given(
      no(
        named(
          seededExperimentName,
          exist({
            subject: standardExperiment(),
          }),
        ),
      ),
    ),
    section: "Starting point",
    text: `There is no Standard Experiment named "${seededExperimentName}".`,
  };
}

function setDeliveryFeeValue(): PromptSentence {
  return {
    id: "r4",
    program: set({
      object: term("Delivery Fee"),
      value: value(componentValue),
    }),
    section: "Workflow",
    text: `Set Delivery Fee to "${componentValue}".`,
  };
}

async function runThread(input: {
  label: string;
  page: Page;
  sentences: PromptSentence[];
}): Promise<string> {
  const result = await input.sentences.reduce(
    async (previous, sentence) => runSentence({ ...(await previous), sentence }),
    Promise.resolve({
      outcomes: [] as SentenceOutcome[],
      world: createWorld({ page: input.page }),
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

function fixtureUrl(): string {
  return pathToFileURL(path.resolve(".lab/dps/fixtures/create-flat.html")).href;
}
