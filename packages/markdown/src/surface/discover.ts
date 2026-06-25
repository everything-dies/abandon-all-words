import { promises as fs } from "node:fs";
import path from "node:path";

import type { SourceDocument } from "./types.js";

export type ReadInput =
  | string[]
  | {
      paths: string[];
      prefix?: string;
      root?: string;
    };

type ReadOptions = {
  paths: string[];
  prefix?: string;
  root?: string;
};

type WalkInput = {
  directory: string;
  extensions: string[];
};

export async function discover(root: string): Promise<string[]> {
  return walk({ directory: path.resolve(root), extensions: [".md"] });
}

export async function read(input: ReadInput): Promise<SourceDocument[]> {
  const options = readOptions(input);

  return Promise.all(
    options.paths.map(async (filePath) => ({
      path: sourcePath({ filePath, options }),
      content: await fs.readFile(filePath, "utf8"),
    })),
  );
}

function readOptions(input: ReadInput): ReadOptions {
  return Array.isArray(input) ? { paths: input } : input;
}

function sourcePath(input: { filePath: string; options: ReadOptions }): string {
  if (input.options.root === undefined) {
    return input.filePath;
  }

  const root = path.resolve(input.options.root);
  const prefix = input.options.prefix ?? path.basename(root);
  const relative = path.relative(root, input.filePath);

  return toPosix(path.join(prefix, relative));
}

function toPosix(filePath: string): string {
  return filePath.split(path.sep).join(path.posix.sep);
}

async function walk(input: WalkInput): Promise<string[]> {
  const entries = await fs.readdir(input.directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      if (entry.isDirectory() && (entry.name === "node_modules" || entry.name === ".git")) {
        return [];
      }

      const entryPath = path.join(input.directory, entry.name);

      if (entry.isDirectory()) {
        return walk({ ...input, directory: entryPath });
      }

      if (entry.isFile() && input.extensions.some((extension) => entry.name.endsWith(extension))) {
        return [entryPath];
      }

      return [];
    }),
  );

  return nested.flat().sort();
}
