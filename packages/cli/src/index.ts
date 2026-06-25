#!/usr/bin/env node
import { Command, CommanderError, InvalidArgumentError } from "commander";

import { analyzeMarkdownSpecs, type RawLinguisticsOptions } from "./linguistics/raw.js";
import { parseMarkdownSpecs, type ParseOptions } from "./parse.js";

import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";

export type CliIo = {
  readonly stderr: Pick<NodeJS.WriteStream, "write">;
  readonly stdout: Pick<NodeJS.WriteStream, "write">;
};

type ParseCommandOptions = {
  readonly concurrency?: number | undefined;
  readonly out: string;
};

type LinguisticsCommandOptions = ParseCommandOptions & {
  readonly queueLimit?: number | undefined;
  readonly toolArg: readonly string[];
  readonly toolCommand?: string | undefined;
};

export async function main(
  argv: readonly string[] = process.argv.slice(2),
  io: CliIo = { stderr: process.stderr, stdout: process.stdout },
): Promise<number> {
  try {
    await run(argv, io);

    return 0;
  } catch (error: unknown) {
    if (error instanceof CommanderError) {
      return error.exitCode;
    }

    io.stderr.write(`${messageFor(error)}\n`);

    return 1;
  }
}

export async function run(argv: readonly string[], io: CliIo): Promise<void> {
  await createProgram(io).parseAsync(argv, { from: "user" });
}

function createProgram(io: CliIo): Command {
  const program = new Command("prose-ast");

  program.exitOverride();
  program.showHelpAfterError();
  program.configureOutput({
    writeErr: (chunk) => {
      io.stderr.write(chunk);
    },
    writeOut: (chunk) => {
      io.stdout.write(chunk);
    },
  });

  program
    .command("parse")
    .argument("<specs-dir-or-file>")
    .requiredOption("--out <dir>", "output directory")
    .option("--concurrency <n>", "number of parse jobs to run in parallel", parseConcurrency)
    .action(async (inputPath: string, options: ParseCommandOptions) => {
      const outputs = await parseMarkdownSpecs(parseOptions({ inputPath, options }));

      io.stdout.write(`wrote ${String(outputs.length)} prose-ast/v1 document(s)\n`);
    });

  program
    .command("linguistics")
    .description("write raw linguistics tool JSON for Markdown specs")
    .argument("<specs-dir-or-file>")
    .requiredOption("--out <dir>", "output directory")
    .option("--concurrency <n>", "number of worker_threads to run", parseConcurrency)
    .option("--queue-limit <n>", "maximum queued documents per worker", parsePositiveInteger)
    .option("--tool-command <command>", "raw linguistics worker command")
    .option(
      "--tool-arg <arg>",
      "argument for the raw linguistics worker command",
      collectOption,
      [],
    )
    .action(async (inputPath: string, options: LinguisticsCommandOptions) => {
      const outputs = await analyzeMarkdownSpecs(linguisticsOptions({ inputPath, options }));

      io.stdout.write(`wrote ${String(outputs.length)} linguistics/raw document(s)\n`);
    });

  return program;
}

function parseOptions(input: {
  readonly inputPath: string;
  readonly options: ParseCommandOptions;
}): ParseOptions {
  return {
    ...(input.options.concurrency === undefined ? {} : { concurrency: input.options.concurrency }),
    inputPath: input.inputPath,
    outDir: input.options.out,
  };
}

function parseConcurrency(value: string): number {
  return parsePositiveInteger(value);
}

function parsePositiveInteger(value: string): number {
  const parsed = Number.parseInt(value, 10);

  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new InvalidArgumentError(`Invalid positive integer value "${value}".`);
  }

  return parsed;
}

function linguisticsOptions(input: {
  readonly inputPath: string;
  readonly options: LinguisticsCommandOptions;
}): RawLinguisticsOptions {
  return {
    ...(input.options.concurrency === undefined ? {} : { concurrency: input.options.concurrency }),
    ...(input.options.queueLimit === undefined ? {} : { queueLimit: input.options.queueLimit }),
    ...(input.options.toolCommand === undefined
      ? {}
      : {
          tool: {
            args: input.options.toolArg,
            command: input.options.toolCommand,
          },
        }),
    inputPath: input.inputPath,
    outDir: input.options.out,
  };
}

function collectOption(value: string, previous: readonly string[]): readonly string[] {
  return [...previous, value];
}

function messageFor(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isDirectEntrypoint(): boolean {
  const [, entrypoint] = process.argv;

  return entrypoint !== undefined && import.meta.url === entrypointUrl(entrypoint);
}

function entrypointUrl(path: string): string {
  try {
    return pathToFileURL(realpathSync(path)).href;
  } catch {
    return pathToFileURL(path).href;
  }
}

if (isDirectEntrypoint()) {
  void main().then((code) => {
    if (code !== 0) {
      process.exit(code);
    }
  });
}
