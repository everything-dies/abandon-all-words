import { pathToFileURL } from "node:url";

import { change } from "@aaw/aaw/change";
import { find } from "@aaw/aaw/files";

import {
  families,
  type CollectInput,
  type VisitorFamily,
  type VisitorGroup,
  type VisitorRegistry,
} from "./types.js";

type ExportInput = {
  readonly path: string;
  readonly name: string;
  readonly value: unknown;
};

type VisitorInput = ExportInput & {
  readonly visitor: string;
  readonly fn: unknown;
};

type AppendInput = {
  readonly registry: VisitorRegistry;
  readonly module: ModuleInput;
  readonly family: VisitorFamily;
};

type ModuleInput = {
  readonly path: string;
  readonly module: Record<string, unknown>;
};

const extensions = [".js", ".mjs"] as const;

export async function collect(input: CollectInput): Promise<VisitorRegistry> {
  const files = await find({ roots: input.roots, extensions: [...extensions] });
  const modules = await Promise.all(files.map(load));

  return modules.reduce(push, empty());
}

async function load(filePath: string): Promise<ModuleInput> {
  const imported: unknown = await import(pathToFileURL(filePath).href);
  const module = toModule(imported);

  validate({ path: filePath, module });

  return {
    path: filePath,
    module,
  };
}

function validate(input: ModuleInput): void {
  const [error] = Object.entries(input.module).flatMap(([name, value]) =>
    exportErrors({ path: input.path, name, value }),
  );

  if (error) {
    throw new Error(error);
  }
}

function push(registry: VisitorRegistry, input: ModuleInput): VisitorRegistry {
  return families.reduce(
    (next, family) => append({ registry: next, module: input, family }),
    registry,
  );
}

function empty(): VisitorRegistry {
  return {
    dispatch: [],
    normalize: [],
    report: [],
    resources: [],
    surface: [],
    vocabulary: [],
    waits: [],
  };
}

function exportErrors(input: ExportInput): readonly string[] {
  if (!isFamily(input.name)) {
    return [
      `Unknown visitor export group "${input.name}" in ${
        input.path
      }. Supported groups: ${families.join(", ")}.`,
    ];
  }

  if (!isGroup(input.value)) {
    return [`Visitor export group "${input.name}" in ${input.path} must be an object.`];
  }

  return Object.entries(input.value).flatMap(([visitor, fn]) =>
    visitorErrors({ ...input, visitor, fn }),
  );
}

function visitorErrors(input: VisitorInput): readonly string[] {
  if (typeof input.fn === "function") {
    return [];
  }

  return [
    `Visitor "${input.name}.${input.visitor}" in ${
      input.path
    } must be a function that accepts context.`,
  ];
}

function append(input: AppendInput): VisitorRegistry {
  if (!(input.family in input.module.module)) {
    return input.registry;
  }

  return change(input.registry, {
    [input.family]: {
      $push: [
        {
          path: input.module.path,
          group: input.module.module[input.family] as VisitorGroup,
        },
      ],
    },
  });
}

function isFamily(value: string): value is VisitorFamily {
  return families.includes(value as VisitorFamily);
}

function toModule(value: unknown): Record<string, unknown> {
  if (isGroup(value)) {
    return value;
  }

  throw new Error("Visitor module must export an object.");
}

function isGroup(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
