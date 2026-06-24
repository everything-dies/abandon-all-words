// Reproduces "the AST AAW produces today" for the north-star prompt.
//
//   npm run build           # compile src/ -> dist/
//   node prose-ast/01-current-state/examples/dump-current-ast.mjs
//
// Writes four JSON layers to ./generated/ next to this script. The one called "the AST" in
// the-gap.md (step 01) is the grammar layer (schemaVersion "grammar/v0").
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { surface, fragments, grammar, tree } from "../../../dist/src/index.js";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "generated");
await mkdir(outDir, { recursive: true });

const path = join(here, "standard-experiment.spec.md");
const content = await readFile(path, "utf8");
const document = { path: "standard-experiment.spec.md", content };

const surfaceArtifact = surface.parse(document);
const semanticTree = tree.sectionize({ document });
const fragmentArtifact = fragments.from(surfaceArtifact);
const grammarArtifact = grammar.analyze(fragmentArtifact);

const write = (name, value) => writeFile(join(outDir, name), `${JSON.stringify(value, null, 2)}\n`);
await write("standard-experiment.surface.json", surfaceArtifact);
await write("standard-experiment.tree.json", semanticTree);
await write("standard-experiment.fragments.json", fragmentArtifact);
await write("standard-experiment.grammar.json", grammarArtifact);

const counts = grammarArtifact.nodes.reduce((acc, n) => {
  acc[n.kind] = (acc[n.kind] ?? 0) + 1;
  return acc;
}, {});
console.log("grammar node counts:", counts);
console.log("grammar edges:", grammarArtifact.edges.length);
console.log(`wrote 4 layers to ${outDir}`);
