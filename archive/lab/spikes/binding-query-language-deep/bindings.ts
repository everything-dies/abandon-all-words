import { Effect } from "effect";

import {
  WorldService,
  doubled as runtimeDoubled,
  money as runtimeMoney,
  percent as runtimePercent,
  remainder as runtimeRemainder,
  value as runtimeValue,
  variant as runtimeVariant,
  variants as runtimeVariants,
  type FieldName,
  type BindingError,
  type QueryResult,
  type VariantBuilder,
  type VariantEntity,
  type VariantField,
  type VariantSet,
  type ValueRelation,
} from "./runtime.js";

export function doubled(): ValueRelation {
  return runtimeDoubled();
}

export function money(value: number): ReturnType<typeof runtimeMoney> {
  return runtimeMoney(value);
}

export function percent(value: number): ReturnType<typeof runtimePercent> {
  return runtimePercent(value);
}

export function remainder(): ValueRelation {
  return runtimeRemainder();
}

export function value(text: string): ReturnType<typeof runtimeValue> {
  return runtimeValue(text);
}

export function variant(): VariantBuilder {
  return runtimeVariant();
}

export function variants(): Effect.Effect<VariantSet, never, WorldService> {
  return runtimeVariants();
}

export function named(
  set: Effect.Effect<VariantSet, never, WorldService>,
  name: string,
): Effect.Effect<VariantEntity, never, WorldService> {
  return Effect.map(set, (variantSet) => variantSet.named(name));
}

export function field(
  entity: Effect.Effect<VariantEntity, never, WorldService>,
  name: FieldName,
): Effect.Effect<VariantField, never, WorldService> {
  return Effect.map(entity, (variantEntity) => variantEntity.field(name));
}

export function assertBelow(input: {
  amount: ReturnType<typeof runtimePercent>;
  left: Effect.Effect<VariantField, never, WorldService>;
  right: Effect.Effect<VariantField, never, WorldService>;
}): Effect.Effect<QueryResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const left = yield* input.left;
    const right = yield* input.right;

    return yield* left.below(right, input.amount);
  });
}

export function assertIs(input: {
  field: Effect.Effect<VariantField, never, WorldService>;
  relation: ValueRelation;
}): Effect.Effect<QueryResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const fieldToAssert = yield* input.field;

    return yield* fieldToAssert.is(input.relation);
  });
}

export function assertSumEquals(input: {
  expected: ReturnType<typeof runtimePercent>;
  fieldName: FieldName;
  set: Effect.Effect<VariantSet, never, WorldService>;
}): Effect.Effect<QueryResult, BindingError, WorldService> {
  return Effect.gen(function* () {
    const set = yield* input.set;

    return yield* set.field(input.fieldName).sum().equals(input.expected);
  });
}
