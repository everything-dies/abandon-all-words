import { Dirent, promises as fs } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { families, type CollectInput, type VisitorFamily, type VisitorRegistry } from "./types.js";

type WalkInput = {
  root: string;
};

type EntryInput = {
  entry: Dirent;
  root: string;
};

type ModuleInput = {
  path: string;
  module: Record<string, unknown>;
};

const extensions = [".js", ".mjs"] as const;

export async function collect(input: CollectInput): Promise<VisitorRegistry> {
  const files = await discover(input.roots);
  const modules = await Promise.all(files.map(load));

  return modules.reduce(push, empty());
}

async function discover(roots: string[]): Promise<string[]> {
  const discovered = await Promise.all(roots.map((root) => walk({ root: path.resolve(root) })));

  return discovered.flat().sort((left, right) => left.localeCompare(right));
}

async function walk(input: WalkInput): Promise<string[]> {
  const entries = await fs.readdir(input.root, { withFileTypes: true });
  const discovered = await Promise.all(
    entries.map((entry) => entryFiles({ entry, root: input.root })),
  );

  return discovered.flat();
}

async function entryFiles(input: EntryInput): Promise<string[]> {
  const entryPath = path.join(input.root, input.entry.name);

  if (ignore(input.entry)) {
    return [];
  }

  if (input.entry.isDirectory()) {
    return walk({ root: entryPath });
  }

  if (
    input.entry.isFile() &&
    extensions.some((extension) => input.entry.name.endsWith(extension))
  ) {
    return [entryPath];
  }

  return [];
}

async function load(filePath: string): Promise<ModuleInput> {
  const imported = await import(pathToFileURL(filePath).href);
  const module = imported as Record<string, unknown>;

  validate({ path: filePath, module });

  return {
    path: filePath,
    module,
  };
}

function validate(input: ModuleInput): void {
  for (const name of Object.keys(input.module)) {
    if (!isFamily(name)) {
      throw new Error(
        `Unknown visitor export group "${name}" in ${input.path}. Supported groups: ${families.join(
          ", ",
        )}.`,
      );
    }
  }
}

function push(registry: VisitorRegistry, input: ModuleInput): VisitorRegistry {
  return families.reduce((next, family) => {
    if (family in input.module) {
      next[family] = [
        ...next[family],
        {
          path: input.path,
          value: input.module[family],
        },
      ];
    }

    return next;
  }, registry);
}

function empty(): VisitorRegistry {
  return families.reduce((registry, family) => {
    registry[family] = [];
    return registry;
  }, {} as VisitorRegistry);
}

function isFamily(value: string): value is VisitorFamily {
  return families.includes(value as VisitorFamily);
}

function ignore(entry: Dirent): boolean {
  return entry.isDirectory() && (entry.name === "node_modules" || entry.name === ".git");
}
