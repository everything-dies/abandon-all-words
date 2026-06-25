#!/usr/bin/env node
import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { parseMarkdownSpecs, type ParseOptions } from "./parse.js";

export type CliIo = {
  stderr: Pick<NodeJS.WriteStream, "write">;
  stdout: Pick<NodeJS.WriteStream, "write">;
};

type ParseArgs = {
  command: "parse";
  options: ParseOptions;
};

type ParseArgsDraft = {
  concurrency?: number | undefined;
  inputPath?: string | undefined;
  outDir?: string | undefined;
};

const usage = [
  "Usage:",
  "  prose-ast parse <specs-dir-or-file> --out <dir> [--concurrency <n>]",
].join("\n");

export async function main(
  argv: string[] = process.argv.slice(2),
  io: CliIo = { stderr: process.stderr, stdout: process.stdout },
): Promise<number> {
  return run(argv, io).then(
    () => 0,
    (error: unknown) => {
      io.stderr.write(`${messageFor(error)}\n`);
      io.stderr.write(`${usage}\n`);

      return 1;
    },
  );
}

export async function run(argv: string[], io: CliIo): Promise<void> {
  const args = parseCliArgs(argv);

  if (args.command === "parse") {
    const outputs = await parseMarkdownSpecs(args.options);

    io.stdout.write(`wrote ${String(outputs.length)} prose-ast/v1 document(s)\n`);
  }
}

function parseCliArgs(argv: string[]): ParseArgs {
  const [command, ...rest] = argv;

  if (command !== "parse") {
    throw new Error(`Unknown command "${command ?? ""}".`);
  }

  const options = finishParseArgs(readParseArgs(rest));

  return {
    command,
    options,
  };
}

function readParseArgs(args: string[], draft: ParseArgsDraft = {}): ParseArgsDraft {
  const [head, ...tail] = args;

  if (head === undefined) {
    return draft;
  }

  if (head === "--out") {
    const value = optionValue({ name: head, tail });

    return readParseArgs(value.tail, {
      ...draft,
      outDir: value.value,
    });
  }

  if (head === "--concurrency") {
    const value = optionValue({ name: head, tail });

    return readParseArgs(value.tail, {
      ...draft,
      concurrency: parseConcurrency(value.value),
    });
  }

  if (head.startsWith("-")) {
    throw new Error(`Unknown option "${head}".`);
  }

  if (draft.inputPath !== undefined) {
    throw new Error(`Unexpected positional argument "${head}".`);
  }

  return readParseArgs(tail, {
    ...draft,
    inputPath: head,
  });
}

function finishParseArgs(draft: ParseArgsDraft): ParseOptions {
  if (draft.inputPath === undefined) {
    throw new Error("Missing specs path.");
  }

  if (draft.outDir === undefined) {
    throw new Error("Missing --out <dir>.");
  }

  return {
    ...(draft.concurrency === undefined ? {} : { concurrency: draft.concurrency }),
    inputPath: draft.inputPath,
    outDir: draft.outDir,
  };
}

function optionValue(input: { name: string; tail: string[] }): { tail: string[]; value: string } {
  const [value, ...remaining] = input.tail;

  if (value === undefined || value.startsWith("-")) {
    throw new Error(`Missing value for ${input.name}.`);
  }

  return {
    tail: remaining,
    value,
  };
}

function parseConcurrency(value: string): number {
  const parsed = Number.parseInt(value, 10);

  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`Invalid --concurrency value "${value}".`);
  }

  return parsed;
}

function messageFor(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isDirectEntrypoint(): boolean {
  const entrypoint = process.argv[1];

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
    process.exitCode = code;
  });
}
