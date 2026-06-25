import { Effect } from "effect";

import { applySentenceMergePolicies, foldSentences } from "@aaw/aaw/execution/sentence-fold";
import { fail, present, type World } from "@aaw/aaw/execution/world";

import assert from "node:assert/strict";
import test from "node:test";

type TestWorld = World & {
  readonly state: {
    readonly referents: readonly string[];
    readonly scope: string | undefined;
  };
};

void test("sentence fold threads state-like fields forward and resets scope-like fields", async () => {
  const result = await foldSentences({
    initialWorld: testWorld({ referents: [], scope: undefined }),
    sentences: [
      {
        id: "establish",
        program: present((world) => ({
          description: "establish referent",
          nextWorld: testWorld({
            referents: [...asTestWorld(world).state.referents, "thing"],
            scope: "sentence-local",
          }),
          trace: ["world: referent thing established"],
        })),
      },
      {
        id: "consume",
        program: present((world) => {
          const test = asTestWorld(world);

          return {
            description: "consume referent",
            trace: [
              `referents: ${test.state.referents.join(",")}`,
              `scope: ${test.state.scope ?? "<reset>"}`,
            ],
          };
        }),
      },
    ],
    settle: ({ world }) => settleTestWorld(world),
  });

  assert.deepEqual(result.rollup, {
    ambiguous: 0,
    blocked: 0,
    failed: 0,
    passed: 2,
    skipped: 0,
  });
  assert.deepEqual(asTestWorld(result.finalWorld).state, {
    referents: ["thing"],
    scope: undefined,
  });
  assert.deepEqual(result.outcomes[1]?.trace, ["referents: thing", "scope: <reset>"]);
});

void test("sentence fold records blocked dependencies without running the sentence", async () => {
  const result = await foldSentences({
    initialWorld: testWorld({ referents: [], scope: undefined }),
    sentences: [
      {
        id: "dependent",
        dependsOn: ["missing"],
        program: present(() => {
          throw new Error("should not run");
        }),
      },
    ],
  });

  assert.equal(result.outcomes[0]?.status, "blocked");
  assert.equal(result.outcomes[0]?.blockedBy?.[0], "missing");
});

void test("sentence fold turns Effect failures into failed outcomes", async () => {
  const result = await foldSentences({
    initialWorld: testWorld({ referents: [], scope: undefined }),
    sentences: [
      {
        id: "missing",
        program: fail({
          code: "world.referent.missing",
          message: "No referent is available.",
          trace: ["world: missing"],
        }),
      },
    ],
  });

  assert.equal(result.rollup.failed, 1);
  assert.equal(result.outcomes[0]?.diagnostics[0]?.code, "world.referent.missing");
});

function testWorld(state: TestWorld["state"]): TestWorld {
  return {
    state,
    target: () => ({
      shows: (value) =>
        Effect.succeed({
          description: `show ${value.value}`,
          trace: [],
        }),
    }),
    trace: ["world: test"],
  };
}

function settleTestWorld(world: World): TestWorld {
  const { state } = asTestWorld(world);

  return testWorld(
    applySentenceMergePolicies({
      baseline: {
        referents: state.referents,
        scope: undefined,
      },
      next: state,
      policies: {
        referents: "rideForward",
        scope: "reset",
      },
    }),
  );
}

function asTestWorld(world: World): TestWorld {
  return world as TestWorld;
}
