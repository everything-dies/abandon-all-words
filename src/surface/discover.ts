import { promises as fs } from "node:fs";

import { find } from "../files.js";
import type { SourceDocument } from "./types.js";

export async function discover(root: string): Promise<string[]> {
  return find({ roots: [root], extensions: [".md"] });
}

export async function read(paths: string[]): Promise<SourceDocument[]> {
  return Promise.all(
    paths.map(async (filePath) => ({
      path: filePath,
      content: await fs.readFile(filePath, "utf8"),
    })),
  );
}
