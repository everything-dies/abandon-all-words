import { Dirent, promises as fs } from "node:fs";
import path from "node:path";

import type { SourceDocument } from "./types.js";

export async function discover(root: string): Promise<string[]> {
  const absoluteRoot = path.resolve(root);
  const files = await walkDirectory(absoluteRoot);

  return files.sort((left, right) => left.localeCompare(right));
}

export async function read(paths: string[]): Promise<SourceDocument[]> {
  return Promise.all(
    paths.map(async (filePath) => ({
      path: filePath,
      content: await fs.readFile(filePath, "utf8"),
    })),
  );
}

async function walkDirectory(directory: string): Promise<string[]> {
  const entries = await fs.readdir(directory, { withFileTypes: true });

  const discovered = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name);

      if (isIgnoredDirectory(entry)) {
        return [];
      }

      if (entry.isDirectory()) {
        return walkDirectory(entryPath);
      }

      if (entry.isFile() && entry.name.endsWith(".md")) {
        return [entryPath];
      }

      return [];
    }),
  );

  return discovered.flat();
}

function isIgnoredDirectory(entry: Dirent): boolean {
  return entry.isDirectory() && (entry.name === "node_modules" || entry.name === ".git");
}
