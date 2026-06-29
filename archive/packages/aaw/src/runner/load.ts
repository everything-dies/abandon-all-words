import { from as classify } from "@aaw/aaw/classification/from";
import { load as loadConfig } from "@aaw/aaw/config/load";
import { index } from "@aaw/aaw/terms/index";
import { collect } from "@aaw/aaw/visitors/collect";
import { parse } from "@aaw/markdown/surface/analyze";
import { discover, read } from "@aaw/markdown/surface/discover";
import { sectionize } from "@aaw/markdown/tree/sectionize";

import type { LoadInput, Project } from "./types.js";

export async function load(input: LoadInput): Promise<Project> {
  const project = await loadConfig(input.config);
  const specs = await sourceDocuments(project.specs);
  const glossary = await sourceDocuments(project.glossary);
  const terms = index({ documents: glossary });
  const trees = specs.map((document) => sectionize({ document }));

  return {
    config: project,
    glossary: glossary.map(parse),
    terms,
    specs: specs.map(parse),
    trees,
    classifications: trees.map((tree) => classify({ tree, terms })),
    visitors: await collect({ roots: project.visitors }),
  };
}

async function sourceDocuments(roots: readonly string[]) {
  const nested = await Promise.all(
    roots.map(async (root) =>
      read({
        paths: await discover(root),
        root,
      }),
    ),
  );

  return nested.flat();
}
