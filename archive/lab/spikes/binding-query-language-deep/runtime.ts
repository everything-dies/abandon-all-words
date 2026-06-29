import { Context, Effect } from "effect";

export class WorldService extends Context.Tag("aaw.deep-query-spike.WorldService")<
  WorldService,
  World
>() {}

export type BindingError = {
  code: string;
  message: string;
  trace: string[];
};

export type FieldName = "Delivery Fee" | "Participant Share" | "Variant" | "Zone";

export type FieldRef = {
  entityId: string;
  field: FieldName;
  label: string;
};

export type NumericValue =
  | {
      kind: "money";
      value: number;
    }
  | {
      kind: "percent";
      value: number;
    };

export type QueryResult = {
  description: string;
  nextWorld: World;
  status: "passed";
  trace: string[];
};

export type Variant = {
  fields: Readonly<Record<FieldName, VariantValue | undefined>>;
  id: string;
  name: string;
};

export type VariantEntity = {
  field: (name: FieldName) => VariantField;
  id: string;
  name: string;
};

export type VariantField = {
  below: (
    other: VariantField,
    amount: NumericTransform,
  ) => Effect.Effect<QueryResult, BindingError, WorldService>;
  is: (relation: ValueRelation) => Effect.Effect<QueryResult, BindingError, WorldService>;
  ref: FieldRef;
  value: () => Effect.Effect<VariantValue, BindingError, WorldService>;
};

export type VariantPatch = {
  field: FieldName;
  relation: ValueRelation;
};

export type VariantSet = {
  field: (name: FieldName) => VariantFieldSet;
  named: (name: string) => VariantEntity;
};

export type VariantFieldSet = {
  sum: () => NumericAggregation;
};

export type VariantValue = NumericValue | TextValue | ComputedValue;

export type World = {
  data: WorldData;
  fieldValue: (ref: FieldRef) => Effect.Effect<VariantValue, BindingError>;
  recordVariant: (variant: Variant) => World;
  variants: () => VariantSet;
};

export type WorldData = {
  trace: string[];
  variants: Readonly<Record<string, Variant>>;
};

type ComputedValue =
  | {
      kind: "remainder";
    }
  | {
      kind: "same-as";
      ref: FieldRef;
    }
  | {
      amount: NumericTransform;
      kind: "below";
      ref: FieldRef;
    };

type NumericAggregation = {
  equals: (expected: NumericTransform) => Effect.Effect<QueryResult, BindingError, WorldService>;
};

type NumericTransform =
  | {
      kind: "double";
    }
  | NumericValue;

type TextValue = {
  kind: "text";
  value: string;
};

export type ValueRelation =
  | {
      kind: "double";
    }
  | {
      kind: "remainder";
    }
  | VariantValue;

export function createWorld(input?: Partial<WorldData>): World {
  const control: Variant = {
    id: "control",
    name: "Control",
    fields: {
      "Delivery Fee": money(2.5),
      "Participant Share": {
        kind: "remainder",
      },
      Variant: text("Control"),
      Zone: text("Zone A"),
    },
  };
  const variantA: Variant = {
    id: "variant-a",
    name: "Variant A",
    fields: {
      "Delivery Fee": {
        amount: percent(20),
        kind: "below",
        ref: fieldRef({
          entityId: control.id,
          field: "Delivery Fee",
          label: "Control.Delivery Fee",
        }),
      },
      "Participant Share": percent(30),
      Variant: text("Variant A"),
      Zone: text("Zone A"),
    },
  };
  const variantB: Variant = {
    id: "variant-b",
    name: "Variant B",
    fields: {
      "Delivery Fee": {
        kind: "same-as",
        ref: fieldRef({
          entityId: variantA.id,
          field: "Delivery Fee",
          label: "Variant A.Delivery Fee",
        }),
      },
      "Participant Share": percent(30),
      Variant: text("Variant B"),
      Zone: text("Zone B"),
    },
  };

  return makeWorld({
    trace: input?.trace ?? ["world: start deep entity query world"],
    variants: input?.variants ?? {
      [control.id]: control,
      [variantA.id]: variantA,
      [variantB.id]: variantB,
    },
  });
}

export function fail(input: {
  code: string;
  message: string;
  world: World;
}): Effect.Effect<never, BindingError> {
  return Effect.fail({
    code: input.code,
    message: input.message,
    trace: input.world.data.trace,
  });
}

export function money(value: number): NumericValue {
  return {
    kind: "money",
    value,
  };
}

export function percent(value: number): NumericValue {
  return {
    kind: "percent",
    value,
  };
}

export function text(value: string): TextValue {
  return {
    kind: "text",
    value,
  };
}

export function value(textValue: string): TextValue {
  return text(textValue);
}

export function doubled(): ValueRelation {
  return {
    kind: "double",
  };
}

export function remainder(): ValueRelation {
  return {
    kind: "remainder",
  };
}

function makeWorld(data: WorldData): World {
  const world: World = {
    data,
    fieldValue: (ref) => {
      const variant = data.variants[ref.entityId];
      const raw = variant?.fields[ref.field];

      return variant === undefined
        ? fail({
            code: "query.entity.missing",
            message: `No variant "${ref.entityId}" is available for ${ref.label}.`,
            world,
          })
        : raw === undefined
          ? fail({
              code: "query.field.missing",
              message: `${variant.name} has no "${ref.field}" field.`,
              world,
            })
          : Effect.succeed(raw);
    },
    recordVariant: (variant) =>
      makeWorld({
        ...data,
        trace: [...data.trace, `world: record variant ${variant.name}`],
        variants: {
          ...data.variants,
          [variant.id]: variant,
        },
      }),
    variants: () => variantSet(),
  };

  function variantSet(): VariantSet {
    return {
      field: (name) => ({
        sum: () => ({
          equals: (expected) => sumEquals({ expected, field: name, world }),
        }),
      }),
      named: (name) => variantEntity({ name, world }),
    };
  }

  return world;
}

function variantEntity(input: { name: string; world: World }): VariantEntity {
  const variant = Object.values(input.world.data.variants).find(
    (candidate) => candidate.name === input.name,
  );
  const entityId = variant?.id ?? normalizedId(input.name);

  return {
    field: (field) => ({
      below: (other, amount) =>
        Effect.flatMap(WorldService, (world) =>
          fieldBelow({
            amount,
            left: fieldRef({
              entityId,
              field,
              label: `${input.name}.${field}`,
            }),
            right: other.ref,
            world,
          }),
        ),
      is: (relation) =>
        Effect.flatMap(WorldService, (world) =>
          fieldIs({
            left: fieldRef({
              entityId,
              field,
              label: `${input.name}.${field}`,
            }),
            relation,
            world,
          }),
        ),
      ref: fieldRef({
        entityId,
        field,
        label: `${input.name}.${field}`,
      }),
      value: () =>
        Effect.flatMap(WorldService, (world) =>
          world.fieldValue(
            fieldRef({
              entityId,
              field,
              label: `${input.name}.${field}`,
            }),
          ),
        ),
    }),
    id: entityId,
    name: input.name,
  };
}

export function variants(): Effect.Effect<VariantSet, never, WorldService> {
  return Effect.map(WorldService, (world) => world.variants());
}

export function variant(): VariantBuilder {
  return {
    like: (template) =>
      variantDelta({
        patches: [],
        template,
      }),
  };
}

export type VariantBuilder = {
  like: (template: VariantEntity) => VariantDelta;
};

export type VariantDelta = {
  with: (field: FieldName, relation: ValueRelation) => VariantDelta;
  write: (name: string) => Effect.Effect<QueryResult, BindingError, WorldService>;
};

function variantDelta(input: {
  patches: readonly VariantPatch[];
  template: VariantEntity;
}): VariantDelta {
  const delta: VariantDelta = {
    with: (field, relation) =>
      variantDelta({
        ...input,
        patches: [
          ...input.patches,
          {
            field,
            relation,
          },
        ],
      }),
    write: (name) =>
      Effect.flatMap(WorldService, (world) =>
        writeDelta({
          name,
          patches: input.patches,
          template: input.template,
          world,
        }),
      ),
  };

  return delta;
}

function fieldBelow(input: {
  amount: NumericTransform;
  left: FieldRef;
  right: FieldRef;
  world: World;
}): Effect.Effect<QueryResult, BindingError> {
  return Effect.gen(function* () {
    const leftRaw = yield* input.world.fieldValue(input.left);
    const rightRaw = yield* input.world.fieldValue(input.right);
    const left = yield* numericValue({ ref: input.left, value: leftRaw, world: input.world });
    const right = yield* numericValue({ ref: input.right, value: rightRaw, world: input.world });
    const amount = yield* numericTransformValue({
      base: right,
      transform: input.amount,
      world: input.world,
    });
    const expected = {
      ...right,
      value: round(right.value - amount.value),
    };

    if (!sameNumeric(left, expected)) {
      return yield* fail({
        code: "query.relation.unsatisfied",
        message: `${input.left.label}=${format(left)} is not ${format(input.amount)} below ${
          input.right.label
        }=${format(right)}; expected ${format(expected)}.`,
        world: input.world,
      });
    }

    return pass({
      description: `${input.left.label} is ${format(input.amount)} below ${input.right.label}`,
      trace: [
        ...input.world.data.trace,
        `ref: ${input.right.label}=${format(right)}`,
        `compute: below(${format(right)}, ${format(input.amount)}) = ${format(expected)}`,
        `assert: ${input.left.label}=${format(left)}`,
      ],
      world: input.world,
    });
  });
}

function fieldIs(input: {
  left: FieldRef;
  relation: ValueRelation;
  world: World;
}): Effect.Effect<QueryResult, BindingError> {
  return Effect.gen(function* () {
    const actual = yield* resolveValue({
      field: input.left,
      relation: yield* input.world.fieldValue(input.left),
      world: input.world,
    });
    const expected = yield* resolveValue({
      field: input.left,
      relation: input.relation,
      world: input.world,
    });

    if (!sameValue(actual, expected)) {
      return yield* fail({
        code: "query.value.unsatisfied",
        message: `${input.left.label}=${format(actual)} does not equal ${format(expected)}.`,
        world: input.world,
      });
    }

    return pass({
      description: `${input.left.label} is ${format(expected)}`,
      trace: [
        ...input.world.data.trace,
        `compute: ${input.left.label}=${format(actual)}`,
        `assert: expected ${format(expected)}`,
      ],
      world: input.world,
    });
  });
}

function sumEquals(input: {
  expected: NumericTransform;
  field: FieldName;
  world: World;
}): Effect.Effect<QueryResult, BindingError> {
  return Effect.gen(function* () {
    const values = yield* Effect.all(
      Object.values(input.world.data.variants).map((variant) =>
        resolveValue({
          field: fieldRef({
            entityId: variant.id,
            field: input.field,
            label: `${variant.name}.${input.field}`,
          }),
          relation: variant.fields[input.field],
          world: input.world,
        }),
      ),
    );
    const numerics = yield* Effect.all(
      values.map((valueToCheck, index) =>
        numericValue({
          ref: fieldRef({
            entityId: Object.values(input.world.data.variants)[index]?.id ?? "unknown",
            field: input.field,
            label: Object.values(input.world.data.variants)[index]?.name ?? "unknown",
          }),
          value: valueToCheck,
          world: input.world,
        }),
      ),
    );
    const expected = yield* numericTransformValue({
      base: percent(100),
      transform: input.expected,
      world: input.world,
    });
    const actual = numerics.reduce<NumericValue>(
      (sum, item) => ({
        ...item,
        value: round(sum.value + item.value),
      }),
      {
        kind: expected.kind,
        value: 0,
      },
    );

    if (!sameNumeric(actual, expected)) {
      return yield* fail({
        code: "query.aggregate.unsatisfied",
        message: `${input.field} sum=${format(actual)}, expected ${format(expected)}.`,
        world: input.world,
      });
    }

    return pass({
      description: `${input.field} sum equals ${format(expected)}`,
      trace: [
        ...input.world.data.trace,
        `aggregate: ${input.field} values ${numerics.map(format).join(" + ")}`,
        `compute: sum=${format(actual)}`,
      ],
      world: input.world,
    });
  });
}

function writeDelta(input: {
  name: string;
  patches: readonly VariantPatch[];
  template: VariantEntity;
  world: World;
}): Effect.Effect<QueryResult, BindingError> {
  return Effect.gen(function* () {
    const template = input.world.data.variants[input.template.id];

    if (template === undefined) {
      return yield* fail({
        code: "query.entity.missing",
        message: `Cannot build ${input.name}; template variant ${input.template.name} is missing.`,
        world: input.world,
      });
    }

    const patchedFields = yield* applyPatches({
      fields: template.fields,
      patches: input.patches,
      template,
      world: input.world,
    });
    const nextVariant: Variant = {
      fields: {
        ...patchedFields,
        Variant: text(input.name),
      },
      id: normalizedId(input.name),
      name: input.name,
    };
    const nextWorld = input.world.recordVariant(nextVariant);

    return pass({
      description: `create ${input.name} like ${template.name} with ${input.patches.length.toString()} override(s)`,
      nextWorld,
      trace: [
        ...input.world.data.trace,
        `delta: template ${template.name}`,
        ...input.patches.map(
          (patch) => `delta: with ${patch.field}=${formatRelation(patch.relation)}`,
        ),
        `world: ${input.name}.${Object.entries(nextVariant.fields)
          .map(([field, valueToRender]) => `${field}=${format(valueToRender)}`)
          .join(", ")}`,
      ],
      world: input.world,
    });
  });
}

function applyPatches(input: {
  fields: Variant["fields"];
  patches: readonly VariantPatch[];
  template: Variant;
  world: World;
}): Effect.Effect<Variant["fields"], BindingError> {
  return Effect.reduce(input.patches, input.fields, (fields, patch) =>
    Effect.map(
      resolveValue({
        field: fieldRef({
          entityId: input.template.id,
          field: patch.field,
          label: `${input.template.name}.${patch.field}`,
        }),
        relation: patch.relation,
        world: input.world,
      }),
      (resolved) => ({
        ...fields,
        [patch.field]: resolved,
      }),
    ),
  );
}

function resolveValue(input: {
  field: FieldRef;
  relation: ValueRelation | VariantValue | undefined;
  world: World;
}): Effect.Effect<VariantValue, BindingError> {
  const relation = input.relation;

  if (relation === undefined) {
    return fail({
      code: "query.field.missing",
      message: `${input.field.label} has no value.`,
      world: input.world,
    });
  }

  if (relation.kind === "below") {
    return Effect.gen(function* () {
      const baseRaw = yield* input.world.fieldValue(relation.ref);
      const base = yield* numericValue({ ref: relation.ref, value: baseRaw, world: input.world });
      const amount = yield* numericTransformValue({
        base,
        transform: relation.amount,
        world: input.world,
      });

      return {
        ...base,
        value: round(base.value - amount.value),
      };
    });
  }

  if (relation.kind === "double") {
    return Effect.gen(function* () {
      const baseRaw = yield* input.world.fieldValue(input.field);
      const base = yield* numericValue({ ref: input.field, value: baseRaw, world: input.world });

      return {
        ...base,
        value: round(base.value * 2),
      };
    });
  }

  if (relation.kind === "remainder") {
    return remainderValue({ field: input.field, world: input.world });
  }

  if (relation.kind === "same-as") {
    return input.world.fieldValue(relation.ref);
  }

  return Effect.succeed(relation);
}

function remainderValue(input: {
  field: FieldRef;
  world: World;
}): Effect.Effect<NumericValue, BindingError> {
  return Effect.gen(function* () {
    const otherVariants = Object.values(input.world.data.variants).filter(
      (variant) => variant.id !== input.field.entityId,
    );
    const otherValues = yield* Effect.all(
      otherVariants.map((variant) =>
        resolveValue({
          field: fieldRef({
            entityId: variant.id,
            field: input.field.field,
            label: `${variant.name}.${input.field.field}`,
          }),
          relation: variant.fields[input.field.field],
          world: input.world,
        }),
      ),
    );
    const numerics = yield* Effect.all(
      otherValues.map((valueToCheck) =>
        numericValue({
          ref: input.field,
          value: valueToCheck,
          world: input.world,
        }),
      ),
    );
    const used = numerics.reduce((sum, item) => sum + item.value, 0);

    return {
      kind: "percent" as const,
      value: round(100 - used),
    };
  });
}

function numericValue(input: {
  ref: FieldRef;
  value: VariantValue;
  world: World;
}): Effect.Effect<NumericValue, BindingError> {
  return input.value.kind === "money" || input.value.kind === "percent"
    ? Effect.succeed(input.value)
    : resolveValue({
        field: input.ref,
        relation: input.value,
        world: input.world,
      }).pipe(
        Effect.flatMap((resolved) =>
          resolved.kind === "money" || resolved.kind === "percent"
            ? Effect.succeed(resolved)
            : fail({
                code: "query.value.not_numeric",
                message: `${input.ref.label} resolved to non-numeric value ${format(resolved)}.`,
                world: input.world,
              }),
        ),
      );
}

function numericTransformValue(input: {
  base: NumericValue;
  transform: NumericTransform;
  world: World;
}): Effect.Effect<NumericValue, BindingError> {
  return input.transform.kind === "double"
    ? Effect.succeed({
        ...input.base,
        value: round(input.base.value * 2),
      })
    : input.transform.kind === "percent" && input.base.kind === "money"
      ? Effect.succeed({
          kind: "money" as const,
          value: round(input.base.value * (input.transform.value / 100)),
        })
      : Effect.succeed(input.transform);
}

function pass(input: {
  description: string;
  nextWorld?: World;
  trace: string[];
  world: World;
}): QueryResult {
  return {
    description: input.description,
    nextWorld: input.nextWorld ?? input.world,
    status: "passed",
    trace: input.trace,
  };
}

function fieldRef(input: FieldRef): FieldRef {
  return input;
}

function format(valueToFormat: NumericTransform | VariantValue | undefined): string {
  if (valueToFormat === undefined) {
    return "<missing>";
  }

  if (valueToFormat.kind === "money") {
    return `$${valueToFormat.value.toFixed(2)}`;
  }

  if (valueToFormat.kind === "percent") {
    return `${valueToFormat.value.toString()}%`;
  }

  if (valueToFormat.kind === "text") {
    return `"${valueToFormat.value}"`;
  }

  if (valueToFormat.kind === "remainder") {
    return "remainder()";
  }

  if (valueToFormat.kind === "same-as") {
    return `sameAs(${valueToFormat.ref.label})`;
  }

  if (valueToFormat.kind === "below") {
    return `below(${valueToFormat.ref.label}, ${format(valueToFormat.amount)})`;
  }

  return "doubled()";
}

function formatRelation(relation: ValueRelation): string {
  return format(relation);
}

function normalizedId(name: string): string {
  return name
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "-")
    .replaceAll(/(^-|-$)/gu, "");
}

function round(valueToRound: number): number {
  return Math.round(valueToRound * 100) / 100;
}

function sameNumeric(left: NumericValue, right: NumericValue): boolean {
  return left.kind === right.kind && Math.abs(left.value - right.value) < 0.0001;
}

function sameValue(left: VariantValue, right: VariantValue): boolean {
  return left.kind === right.kind && valueText(left) === valueText(right);
}

function valueText(valueToRender: VariantValue): string {
  return "value" in valueToRender ? String(valueToRender.value) : format(valueToRender);
}
