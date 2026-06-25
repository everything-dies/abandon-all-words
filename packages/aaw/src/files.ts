import { Dirent, promises as fs } from "node:fs";
import path from "node:path";

import { flatMap, sortBy } from "lodash-es";

export type FindInput = {
  roots: string[];
  extensions: string[];
};

type WalkInput = {
  directory: string;
  extensions: string[];
};

type EntryInput = WalkInput & {
  entry: Dirent;
};

export async function find(input: FindInput): Promise<string[]> {
  const nested = await Promise.all(
    input.roots.map((root) =>
      walk({ directory: path.resolve(root), extensions: input.extensions }),
    ),
  );

  return sortBy(flatMap(nested));
}

async function walk(input: WalkInput): Promise<string[]> {
  const entries = await fs.readdir(input.directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => filesFor({ ...input, entry })));

  return flatMap(nested);
}

async function filesFor(input: EntryInput): Promise<string[]> {
  if (ignored(input.entry)) {
    return [];
  }

  const entryPath = path.join(input.directory, input.entry.name);

  if (input.entry.isDirectory()) {
    return walk({ directory: entryPath, extensions: input.extensions });
  }

  if (input.entry.isFile() && matches(input)) {
    return [entryPath];
  }

  return [];
}

function matches(input: EntryInput): boolean {
  return input.extensions.some((extension) => input.entry.name.endsWith(extension));
}

function ignored(entry: Dirent): boolean {
  return entry.isDirectory() && (entry.name === "node_modules" || entry.name === ".git");
}
