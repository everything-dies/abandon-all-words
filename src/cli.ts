#!/usr/bin/env node
import { readFile } from "node:fs/promises";

import { chunk, mapValues } from "lodash-es";

import { advisory, config, fragments, grammar, runner, surface } from "./index.js";
import type { FragmentArtifact } from "./fragments/types.js";
import type { Project } from "./runner/types.js";

type ArgOptions = {
  configPath: string;
  configProvided: boolean;
  focus: string;
  model: string | undefined;
  provider: string;
  specPath: string;
  specsRoot: string;
};

type ParsedArgs = {
  command: string | undefined;
  configPath: string;
  configProvided: boolean;
  focus: string;
  model: string | undefined;
  provider: string;
  specPath: string;
  specsRoot: string;
};

async function main(argv: string[]): Promise<void> {
  const args = parseArgs(argv);

  switch (args.command) {
    case "advise":
      await runAdvise(args);
      return;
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

async function runAdvise(args: ParsedArgs): Promise<void> {
  const content = await readFile(requirePath(args.specPath, "--spec"), "utf8");
  const parsed = surface.parse({ path: args.specPath, content });
  const fragmentArtifact = fragments.from(parsed);
  const grammarArtifact = grammar.analyze(fragmentArtifact);
  const apiKey = advisory.apiKey();
  const provider = advisory.from({
    provider: args.provider,
    model: args.model ?? advisory.model(),
    ...(apiKey === undefined ? {} : { apiKey }),
  });
  const artifact = await provider.suggest({
    fragments: fragmentArtifact,
    grammar: grammarArtifact,
    glossary: await glossary(args),
    focus: args.focus,
  });

  process.stdout.write(`${JSON.stringify(artifact, null, 2)}\n`);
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
    configProvided: false,
    focus: "",
    model: undefined,
    provider: "openai",
    specPath: "",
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
    case "--config":
      return {
        ...options,
        configPath: value ?? options.configPath,
        configProvided: true,
      };
    case "--focus":
      return {
        ...options,
        focus: value ?? options.focus,
      };
    case "--model":
      return {
        ...options,
        model: value,
      };
    case "--provider":
      return {
        ...options,
        provider: value ?? options.provider,
      };
    case "--spec":
      return {
        ...options,
        specPath: value ?? options.specPath,
      };
    case "--specs":
      return {
        ...options,
        specsRoot: value ?? options.specsRoot,
      };
    default:
      return options;
  }
}

async function glossary(args: ParsedArgs): Promise<FragmentArtifact[]> {
  if (!args.configProvided) {
    return [];
  }

  const loaded = await config.load(args.configPath);
  const nested = await Promise.all(loaded.glossary.map(surface.discover));
  const documents = await surface.read(nested.flat());

  return documents.map(surface.parse).map(fragments.from);
}

function requirePath(value: string, name: string): string {
  if (value.length > 0) {
    return value;
  }

  throw new Error(`Missing required option ${name}.`);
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
      "  aaw advise --spec <path-to-markdown-spec> [--config <path-to-config>] [--provider openai|mock] [--model <model>] [--focus <question>]",
      "  aaw surface --specs <path-to-markdown-specs>",
      "  aaw project --config <path-to-config>",
    ].join("\n"),
  );
}

await main(process.argv.slice(2)).catch((error: unknown) => {
  process.stderr.write(`${message(error)}\n`);
  process.exitCode = 1;
});

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
