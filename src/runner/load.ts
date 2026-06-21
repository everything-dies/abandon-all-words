import { load as loadConfig } from "../config/load.js";
import { parse } from "../surface/analyze.js";
import { discover, read } from "../surface/discover.js";
import { collect } from "../visitors/collect.js";

import type { LoadInput, Project } from "./types.js";

export async function load(input: LoadInput): Promise<Project> {
  const project = await loadConfig(input.config);
  const specs = await analyze(project.specs);
  const glossary = await analyze(project.glossary);

  return {
    config: project,
    glossary,
    specs,
    visitors: await collect({ roots: project.visitors }),
  };
}

async function analyze(roots: string[]) {
  const nested = await Promise.all(roots.map(discover));
  const documents = await read(nested.flat());

  return documents.map(parse);
}
