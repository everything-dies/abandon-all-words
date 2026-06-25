import { sortBy } from "ramda";

import { Dirent, promises as fs } from "node:fs";
import path from "node:path";

export type FindInput = {
  readonly roots: readonly string[];
  readonly extensions: readonly string[];
};

type WalkInput = {
  readonly directory: string;
  readonly extensions: readonly string[];
};

type EntryInput = WalkInput & {
  readonly entry: Dirent;
};

export async function find(input: FindInput): Promise<readonly string[]> {
  const nested = await Promise.all(
    input.roots.map((root) =>
      walk({ directory: path.resolve(root), extensions: input.extensions }),
    ),
  );

  return sortBy((file) => file, nested.flat());
}

async function walk(input: WalkInput): Promise<readonly string[]> {
  const entries = await fs.readdir(input.directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => filesFor({ ...input, entry })));

  return nested.flat();
}

async function filesFor(input: EntryInput): Promise<readonly string[]> {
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
