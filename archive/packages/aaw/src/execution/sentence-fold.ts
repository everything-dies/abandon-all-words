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
  readonly id: string;
  readonly program: Effect.Effect<ActionResult, BindingError, WorldService>;
  readonly dependsOn?: readonly string[] | undefined;
  readonly section?: string | undefined;
  readonly text?: string | undefined;
};

export type SentenceFoldResult = ExecutionProgram & {
  readonly effects: readonly ExecutionEffect[];
  readonly finalWorld: World;
  readonly outcomes: readonly ExecutionOutcome[];
  readonly rollup: ExecutionRollup;
};

export type SentenceFoldInput = {
  readonly initialWorld: World;
  readonly sentences: readonly SentenceProgram[];
  readonly settle?: ((input: SentenceSettleInput) => World) | undefined;
};

export type SentenceSettleInput = {
  readonly outcome: ExecutionOutcome;
  readonly sentence: SentenceProgram;
  readonly world: World;
  readonly error?: BindingError | undefined;
  readonly result?: ActionResult | undefined;
};

export type SentenceMergePolicy = "append" | "reset" | "rideForward";

export type SentenceMergePolicies<Field extends string = string> = Readonly<
  Partial<Record<Field, SentenceMergePolicy>>
>;

export async function foldSentences(input: SentenceFoldInput): Promise<SentenceFoldResult> {
  const folded = await input.sentences.reduce<
    Promise<{
      readonly outcomes: readonly ExecutionOutcome[];
      readonly world: World;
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
>(input: {
  readonly baseline: State;
  readonly next: State;
  readonly policies: SentenceMergePolicies<Field>;
}): State {
  return (Object.keys(input.policies) as unknown as readonly Field[]).reduce<State>(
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
  readonly outcomes: readonly ExecutionOutcome[];
  readonly sentence: SentenceProgram;
}): readonly string[] {
  return (input.sentence.dependsOn ?? []).filter((dependency) => {
    const outcome = input.outcomes.find((candidate) => candidate.nodeId === dependency);

    return outcome?.status !== "passed";
  });
}

function settle(input: {
  readonly input: SentenceFoldInput;
  readonly outcome: ExecutionOutcome;
  readonly sentence: SentenceProgram;
  readonly world: World;
  readonly error?: BindingError | undefined;
  readonly result?: ActionResult | undefined;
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
