#!/usr/bin/env node
import { surface } from "./index.js";

type ParsedArgs = {
  command?: string;
  specsRoot: string;
};

async function main(argv: string[]): Promise<void> {
  const args = parseArgs(argv);

  if (args.command !== "surface") {
    printUsage();
    process.exitCode = 1;
    return;
  }

  const files = await surface.discover(args.specsRoot);
  const documents = await surface.read(files);
  const artifacts = documents.map(surface.parse);

  process.stdout.write(`${JSON.stringify({ artifacts }, null, 2)}\n`);
}

function parseArgs(argv: string[]): ParsedArgs {
  const [command, ...rest] = argv;
  let specsRoot = ".";

  for (let index = 0; index < rest.length; index += 1) {
    const value = rest[index];

    if (value === "--specs") {
      specsRoot = rest[index + 1] ?? specsRoot;
      index += 1;
    }
  }

  return {
    command,
    specsRoot,
  };
}

function printUsage(): void {
  process.stderr.write("Usage: aaw surface --specs <path-to-markdown-specs>\n");
}

await main(process.argv.slice(2));
