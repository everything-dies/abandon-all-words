#!/usr/bin/env node

import { map, splitEvery } from "ramda";

import type { FragmentArtifact } from "./fragments/types.js";
import { advisory, config, fragments, grammar, runner, surface, terms } from "./index.js";
import type { Project } from "./runner/types.js";
import type { TermIndex } from "./terms/types.js";

import { readFile } from "node:fs/promises";

type ArgOptions = {
  readonly baseUrl: string | undefined;
  readonly configPath: string;
  readonly configProvided: boolean;
  readonly focus: string;
  readonly model: string | undefined;
  readonly provider: string;
  readonly specPath: string;
  readonly specsRoot: string;
};

type ParsedArgs = {
  readonly baseUrl: string | undefined;
  readonly command: string | undefined;
  readonly configPath: string;
  readonly configProvided: boolean;
  readonly focus: string;
  readonly model: string | undefined;
  readonly provider: string;
  readonly specPath: string;
  readonly specsRoot: string;
};

async function main(argv: readonly string[]): Promise<void> {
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
      process.exit(1);
  }
}

async function runAdvise(args: ParsedArgs): Promise<void> {
  const content = await readFile(requirePath(args.specPath, "--spec"), "utf8");
  const parsed = surface.parse({ path: args.specPath, content });
  const fragmentArtifact = fragments.from(parsed);
  const grammarArtifact = grammar.analyze(fragmentArtifact);
  const glossaryInput = await glossary(args);
  const apiKey = advisory.apiKey();
  const provider = advisory.from({
    provider: args.provider,
    model: args.model ?? advisory.model({ provider: args.provider }),
    ...(apiKey === undefined ? {} : { apiKey }),
    ...(args.baseUrl === undefined ? {} : { baseUrl: args.baseUrl }),
  });
  const result = await provider.suggest({
    fragments: fragmentArtifact,
    grammar: grammarArtifact,
    glossary: glossaryInput.fragments,
    ...(glossaryInput.terms === undefined ? {} : { terms: glossaryInput.terms }),
    focus: args.focus,
  });
  const artifact = advisory.artifact({
    provider: provider.provider,
    result,
  });

  process.stdout.write(`${JSON.stringify(artifact, null, 2)}\n`);
}

async function runSurface(args: ParsedArgs): Promise<void> {
  const files = await surface.discover(args.specsRoot);
  const documents = await surface.read({ paths: files, root: args.specsRoot });
  const artifacts = documents.map(surface.parse);

  process.stdout.write(`${JSON.stringify({ artifacts }, null, 2)}\n`);
}

async function runProject(args: ParsedArgs): Promise<void> {
  const project = await runner.load({ config: args.configPath });

  process.stdout.write(`${JSON.stringify(summary(project), null, 2)}\n`);
}

function parseArgs(argv: readonly string[]): ParsedArgs {
  const [command, ...rest] = argv;
  const options = splitEvery(2, rest).reduce(parseOption, {
    baseUrl: undefined,
    configPath: ".aaw/e2i.json",
    configProvided: false,
    focus: "",
    model: undefined,
    provider: "mock",
    specPath: "",
    specsRoot: ".",
  });

  return {
    command,
    ...options,
  };
}

function parseOption(options: ArgOptions, pair: readonly string[]): ArgOptions {
  const [name, value] = pair;

  switch (name) {
    case "--base-url":
      return {
        ...options,
        baseUrl: value,
      };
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

async function glossary(args: ParsedArgs): Promise<{
  readonly fragments: readonly FragmentArtifact[];
  readonly terms?: TermIndex;
}> {
  if (!args.configProvided) {
    return {
      fragments: [],
    };
  }

  const loaded = await config.load(args.configPath);
  const nested = await Promise.all(
    loaded.glossary.map(async (root) =>
      surface.read({
        paths: await surface.discover(root),
        root,
      }),
    ),
  );
  const documents = nested.flat();

  return {
    fragments: documents.map(surface.parse).map(fragments.from),
    terms: terms.index({ documents }),
  };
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
      visitors: map((entries) => entries.length, project.visitors),
    },
  };
}

function printUsage(): void {
  process.stderr.write(
    [
      "Usage:",
      "  aaw advise --spec <path-to-markdown-spec> [--config <path-to-config>] [--provider mock|ollama|openai] [--model <model>] [--base-url <url>] [--focus <question>]",
      "    Advisory defaults to --provider mock. Remote providers must be selected explicitly.",
      "  aaw surface --specs <path-to-markdown-specs>",
      "  aaw project --config <path-to-config>",
    ].join("\n"),
  );
}

await main(process.argv.slice(2)).catch((error: unknown) => {
  process.stderr.write(`${message(error)}\n`);
  process.exit(1);
});

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
