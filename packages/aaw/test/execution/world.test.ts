import { Effect } from "effect";

import {
  binding,
  literal,
  provide,
  type ActionResult,
  type BindingError,
  type Denotation,
  type Literal,
  type RoleTarget,
  type World,
  type WorldService,
} from "@aaw/aaw/execution/world";

import assert from "node:assert/strict";
import test from "node:test";

void test("internal world binding routes role targets through the supplied world", async () => {
  const seen: {
    readonly head: string;
    readonly role: string;
    readonly selector: string;
    readonly value: string;
  }[] = [];
  const program = contain({
    object: literal("expected text"),
    subject: binding({
      head: "Generic Thing",
      roles: {
        container: {
          selector: "consumer-owned-selector",
        },
      },
    }),
  });
  const result = await Effect.runPromise(provide(program, fakeWorld({ seen })));

  assert.equal(result.description, 'Generic Thing.as("container").shows("expected text")');
  assert.deepEqual(seen, [
    {
      head: "Generic Thing",
      role: "container",
      selector: "consumer-owned-selector",
      value: "expected text",
    },
  ]);
});

void test("internal world binding fails loud for unbound roles", async () => {
  const program = contain({
    object: literal("expected text"),
    subject: binding({
      head: "Generic Thing",
      roles: {},
    }),
  });
  const result = await Effect.runPromise(Effect.either(provide(program, fakeWorld({ seen: [] }))));

  assert.equal(result._tag, "Left");
  if (result._tag === "Left") {
    assert.equal(result.left.code, "world.role.unbound");
    assert.equal(result.left.message, 'Generic Thing has no "container" role binding.');
  }
});

function contain(input: {
  readonly object: Effect.Effect<Literal>;
  readonly subject: Effect.Effect<Denotation, BindingError, WorldService>;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const subject = yield* input.subject;
    const object = yield* input.object;
    const container = yield* subject.as("container");

    return yield* container.shows(object);
  });
}

function fakeWorld(input: {
  readonly seen: {
    readonly head: string;
    readonly role: string;
    readonly selector: string;
    readonly value: string;
  }[];
}): World {
  return {
    target: (targetInput: {
      readonly head: string;
      readonly role: string;
      readonly target: RoleTarget;
    }) => ({
      shows: (value) =>
        Effect.succeed({
          description: `${targetInput.head}.as("${targetInput.role}").shows("${value.value}")`,
          trace: [],
        }).pipe(
          Effect.tap(() =>
            Effect.sync(() => {
              input.seen.push({
                head: targetInput.head,
                role: targetInput.role,
                selector: targetInput.target.selector,
                value: value.value,
              });
            }),
          ),
        ),
    }),
    trace: ["world: fake"],
  };
}
