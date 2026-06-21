#!/usr/bin/env node
import { chunk, mapValues } from "lodash-es";

import { runner, surface } from "./index.js";
import type { Project } from "./runner/types.js";

type ArgOptions = {
  configPath: string;
  specsRoot: string;
};

type ParsedArgs = {
  command: string | undefined;
  configPath: string;
  specsRoot: string;
};

async function main(argv: string[]): Promise<void> {
  const args = parseArgs(argv);

  switch (args.command) {
    case "surface":
      await runSurface(args);
      return;
    case "project":
      await runProject(args);
      return;
    default:
      printUsage();
      process.exitCode = 1;
  }
}

async function runSurface(args: ParsedArgs): Promise<void> {
  const files = await surface.discover(args.specsRoot);
  const documents = await surface.read(files);
  const artifacts = documents.map(surface.parse);

  process.stdout.write(`${JSON.stringify({ artifacts }, null, 2)}\n`);
}

async function runProject(args: ParsedArgs): Promise<void> {
  const project = await runner.load({ config: args.configPath });

  process.stdout.write(`${JSON.stringify(summary(project), null, 2)}\n`);
}

function parseArgs(argv: string[]): ParsedArgs {
  const [command, ...rest] = argv;
  const options = chunk(rest, 2).reduce(parseOption, {
    configPath: ".aaw/e2i.json",
    specsRoot: ".",
  });

  return {
    command,
    ...options,
  };
}

function parseOption(options: ArgOptions, pair: string[]): ArgOptions {
  const [name, value] = pair;

  switch (name) {
    case "--specs":
      return {
        ...options,
        specsRoot: value ?? options.specsRoot,
      };
    case "--config":
      return {
        ...options,
        configPath: value ?? options.configPath,
      };
    default:
      return options;
  }
}

function summary(project: Project) {
  return {
    config: project.config,
    counts: {
      glossary: project.glossary.length,
      specs: project.specs.length,
      visitors: mapValues(project.visitors, (entries) => entries.length),
    },
  };
}

function printUsage(): void {
  process.stderr.write(
    [
      "Usage:",
      "  aaw surface --specs <path-to-markdown-specs>",
      "  aaw project --config <path-to-config>",
    ].join("\n"),
  );
}

await main(process.argv.slice(2));
