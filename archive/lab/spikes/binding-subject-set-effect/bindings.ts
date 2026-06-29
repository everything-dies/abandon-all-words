import { Effect } from "effect";

import {
  WorldService,
  present,
  type ActionResult,
  type BindingError,
  type ComponentField,
  type FieldPredicate,
  type ResolvedSubjectSet,
  type SubjectSet,
} from "./runtime.js";

export function all(
  subject: SubjectSet,
): Effect.Effect<ResolvedSubjectSet, BindingError, WorldService> {
  return subject.all();
}

export function componentFields(): SubjectSet {
  return subjectSet((world) => world.componentFields());
}

export function desired(subject: SubjectSet): SubjectSet {
  return subject.desired();
}

export function empty(): FieldPredicate {
  return {
    kind: "state",
    state: "empty",
  };
}

export function assertInheritedFromLowerPriorityAssignments(input: {
  subject: Effect.Effect<ResolvedSubjectSet, BindingError, WorldService>;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const subject = yield* input.subject;
    const target = yield* subject.as("field-set");

    return yield* target.assertInheritedFromLowerPriorityAssignments();
  });
}

export function leaveEmpty(input: {
  subject: Effect.Effect<ResolvedSubjectSet, BindingError, WorldService>;
}): Effect.Effect<ActionResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const subject = yield* input.subject;
    const target = yield* subject.as("field-set");

    return yield* target.leaveEmpty();
  });
}

export function some(
  subject: SubjectSet,
): Effect.Effect<ResolvedSubjectSet, BindingError, WorldService> {
  return subject.some();
}

export function where(subject: SubjectSet, predicate: FieldPredicate): SubjectSet {
  return subject.where(predicate);
}

function subjectSet(
  resolve: (world: { componentFields: () => SubjectSet }) => SubjectSet,
): SubjectSet {
  return {
    all: () => Effect.flatMap(present(resolve), (subject) => subject.all()),
    desired: () => subjectSet((world) => resolve(world).desired()),
    filters: [],
    head: "component fields",
    some: () => Effect.flatMap(present(resolve), (subject) => subject.some()),
    where: (predicate) => subjectSet((world) => resolve(world).where(predicate)),
  };
}

export function fieldState(input: {
  fieldId: string;
  state: ComponentField["state"];
}): FieldPredicate {
  return {
    kind: "state",
    state: input.state,
  };
}
