import { Dirent, promises as fs } from "node:fs";
import path from "node:path";

import type { SourceDocument } from "./types.js";

export async function discoverMarkdownFiles(root: string): Promise<string[]> {
  const absoluteRoot = path.resolve(root);
  const files: string[] = [];

  await walkDirectory(absoluteRoot, files);

  return files.sort((left, right) => left.localeCompare(right));
}

export async function readMarkdownFiles(paths: string[]): Promise<SourceDocument[]> {
  return Promise.all(
    paths.map(async (filePath) => ({
      path: filePath,
      content: await fs.readFile(filePath, "utf8"),
    })),
  );
}

async function walkDirectory(directory: string, files: string[]): Promise<void> {
  const entries = await fs.readdir(directory, { withFileTypes: true });

  await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name);

      if (isIgnoredDirectory(entry)) {
        return;
      }

      if (entry.isDirectory()) {
        await walkDirectory(entryPath, files);
        return;
      }

      if (entry.isFile() && entry.name.endsWith(".md")) {
        files.push(entryPath);
      }
    }),
  );
}

function isIgnoredDirectory(entry: Dirent): boolean {
  return entry.isDirectory() && (entry.name === "node_modules" || entry.name === ".git");
}
