import { Effect } from "effect";

import {
  blockedOutcome,
  executionProgramFromOutcomes,
  failedOutcome,
  outcomeFromActionResult,
  type ExecutionEffect,
  type ExecutionOutcome,
  type ExecutionProgram,
  type ExecutionRollup,
} from "./effect-program.js";
import {
  provide,
  type ActionResult,
  type BindingError,
  type World,
  type WorldService,
} from "./world.js";

export type SentenceProgram = {
  id: string;
  program: Effect.Effect<ActionResult, BindingError, WorldService>;
  dependsOn?: readonly string[] | undefined;
  section?: string | undefined;
  text?: string | undefined;
};

export type SentenceFoldResult = ExecutionProgram & {
  effects: readonly ExecutionEffect[];
  finalWorld: World;
  outcomes: readonly ExecutionOutcome[];
  rollup: ExecutionRollup;
};

export type SentenceFoldInput = {
  initialWorld: World;
  sentences: readonly SentenceProgram[];
  settle?: ((input: SentenceSettleInput) => World) | undefined;
};

export type SentenceSettleInput = {
  outcome: ExecutionOutcome;
  sentence: SentenceProgram;
  world: World;
  error?: BindingError | undefined;
  result?: ActionResult | undefined;
};

export type SentenceMergePolicy = "append" | "reset" | "rideForward";

export type SentenceMergePolicies<Field extends string = string> = Readonly<
  Partial<Record<Field, SentenceMergePolicy>>
>;

export async function foldSentences(input: SentenceFoldInput): Promise<SentenceFoldResult> {
  const folded = await input.sentences.reduce<
    Promise<{
      outcomes: ExecutionOutcome[];
      world: World;
    }>
  >(
    async (previous, sentence) => {
      const state = await previous;
      const blockedBy = blockedDependencies({
        outcomes: state.outcomes,
        sentence,
      });

      if (blockedBy.length > 0) {
        const outcome = blockedOutcome({
          blockedBy,
          nodeId: sentence.id,
          section: sentence.section,
          text: sentence.text,
        });

        return {
          outcomes: [...state.outcomes, outcome],
          world: settle({ input, outcome, sentence, world: state.world }),
        };
      }

      const result = await Effect.runPromise(Effect.either(provide(sentence.program, state.world)));

      if (result._tag === "Right") {
        const outcome = outcomeFromActionResult({
          nodeId: sentence.id,
          result: result.right,
          section: sentence.section,
          text: sentence.text,
        });

        return {
          outcomes: [...state.outcomes, outcome],
          world: settle({
            input,
            outcome,
            result: result.right,
            sentence,
            world: result.right.nextWorld ?? state.world,
          }),
        };
      }

      const outcome = failedOutcome({
        error: result.left,
        nodeId: sentence.id,
        section: sentence.section,
        text: sentence.text,
      });

      return {
        outcomes: [...state.outcomes, outcome],
        world: settle({
          error: result.left,
          input,
          outcome,
          sentence,
          world: state.world,
        }),
      };
    },
    Promise.resolve({ outcomes: [], world: input.initialWorld }),
  );

  return {
    ...executionProgramFromOutcomes(folded.outcomes),
    finalWorld: folded.world,
  };
}

export function applySentenceMergePolicies<
  State extends Record<string, unknown>,
  Field extends Extract<keyof State, string>,
>(input: { baseline: State; next: State; policies: SentenceMergePolicies<Field> }): State {
  return (Object.keys(input.policies) as Field[]).reduce<State>(
    (settled, field) =>
      input.policies[field] === "reset"
        ? {
            ...settled,
            [field]: input.baseline[field],
          }
        : settled,
    { ...input.next },
  );
}

function blockedDependencies(input: {
  outcomes: readonly ExecutionOutcome[];
  sentence: SentenceProgram;
}): string[] {
  return (input.sentence.dependsOn ?? []).filter((dependency) => {
    const outcome = input.outcomes.find((candidate) => candidate.nodeId === dependency);

    return outcome?.status !== "passed";
  });
}

function settle(input: {
  input: SentenceFoldInput;
  outcome: ExecutionOutcome;
  sentence: SentenceProgram;
  world: World;
  error?: BindingError | undefined;
  result?: ActionResult | undefined;
}): World {
  return (
    input.input.settle?.({
      error: input.error,
      outcome: input.outcome,
      result: input.result,
      sentence: input.sentence,
      world: input.world,
    }) ?? input.world
  );
}
