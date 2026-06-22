#!/usr/bin/env node
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const agents = ["codex", "claude"];
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const channel = path.join(root, ".feedback", "channel");
const stateDirectory = path.join(channel, ".state");
const command = process.argv[2] ?? "inbox";
const options = parse(process.argv.slice(3));

await run({ command, options }).catch((error) => {
  process.stderr.write(`${message(error)}\n`);
  process.exitCode = 1;
});

async function run(input) {
  switch (input.command) {
    case "inbox":
      await inbox({ markRead: Boolean(input.options["mark-read"]), options: input.options });
      return;
    case "mark-read":
      await inbox({ markRead: true, options: input.options });
      return;
    case "watch":
      await watch(input.options);
      return;
    default:
      usage();
  }
}

async function inbox(input) {
  const summaries = await Promise.all(targets(input.options).map((target) => unread({ target })));
  const messages = summaries.flatMap((summary) => summary.messages);

  print(messages);

  if (input.markRead) {
    await Promise.all(
      summaries.map((summary) => save({ target: summary.target, files: summary.files })),
    );
  }
}

async function watch(options) {
  const selected = targets(options);

  if (options["no-baseline"] !== true) {
    await Promise.all(selected.map(baseline));
  }

  await tick({ options, selected });

  if (options.once) {
    return;
  }

  setInterval(
    () => {
      void tick({ options, selected }).catch((error) => {
        process.stderr.write(`${message(error)}\n`);
      });
    },
    interval(options) * 1000,
  );
}

async function tick(input) {
  const summaries = await Promise.all(input.selected.map((target) => unread({ target })));
  const messages = summaries.flatMap((summary) => summary.messages);

  if (messages.length === 0) {
    return;
  }

  print(messages);
  await Promise.all(
    summaries.map((summary) => save({ target: summary.target, files: summary.files })),
  );

  if (input.options.notify) {
    notify(messages);
  }
}

async function unread(input) {
  const files = await filesFor(input.target);
  const seen = await state(input.target);

  return {
    target: input.target,
    files,
    messages: files
      .filter((file) => !seen.includes(file.path))
      .map((file) => ({
        target: input.target,
        ...file,
      })),
  };
}

async function baseline(target) {
  const seen = await state(target);

  if (seen.length > 0) {
    return;
  }

  await save({ target, files: await filesFor(target) });
}

async function filesFor(target) {
  const directory = path.join(channel, `to-${target}`);

  if (!existsSync(directory)) {
    return [];
  }

  const names = await readdir(directory);
  const files = await Promise.all(
    names
      .filter((name) => name.endsWith(".md"))
      .sort()
      .map(async (name) => {
        const filePath = path.join(directory, name);
        const metadata = await stat(filePath);

        return {
          name,
          path: relative(filePath),
          modifiedAt: metadata.mtime.toISOString(),
        };
      }),
  );

  return files;
}

async function state(target) {
  const file = stateFile(target);

  if (!existsSync(file)) {
    return [];
  }

  return JSON.parse(await readFile(file, "utf8")).seen ?? [];
}

async function save(input) {
  await mkdir(stateDirectory, { recursive: true });
  await writeFile(
    stateFile(input.target),
    `${JSON.stringify({ seen: input.files.map((file) => file.path).sort() }, null, 2)}\n`,
  );
}

function stateFile(target) {
  return path.join(stateDirectory, `${target}.json`);
}

function targets(options) {
  return options.all ? agents : [target(options)];
}

function target(options) {
  const value = options.to ?? "codex";

  if (!agents.includes(value)) {
    throw new Error(`Unknown channel target "${String(value)}".`);
  }

  return value;
}

function interval(options) {
  const value = Number(options.interval ?? 30);

  return Number.isFinite(value) && value > 0 ? value : 30;
}

function print(messages) {
  if (messages.length === 0) {
    process.stdout.write("No unread channel messages.\n");
    return;
  }

  process.stdout.write(
    messages
      .map((item) =>
        [`[to-${item.target}] ${item.name}`, `  ${item.path}`, `  ${item.modifiedAt}`].join("\n"),
      )
      .join("\n\n")
      .concat("\n"),
  );
}

function notify(messages) {
  if (process.platform !== "darwin") {
    process.stderr.write("Channel notifications are only supported on macOS.\n");
    return;
  }

  const child = spawn("osascript", [
    "-e",
    `display notification "${String(messages.length)} new agent-channel message(s)" with title "AAW Agent Channel"`,
  ]);

  child.on("error", (error) => {
    process.stderr.write(`Channel notification failed: ${message(error)}\n`);
  });
}

function parse(args) {
  return args.reduce((result, arg, index) => {
    if (!arg.startsWith("--")) {
      return result;
    }

    const key = arg.slice(2);
    const next = args[index + 1];

    return {
      ...result,
      [key]: next === undefined || next.startsWith("--") ? true : next,
    };
  }, {});
}

function relative(filePath) {
  return path.relative(root, filePath);
}

function usage() {
  process.stderr.write(
    [
      "Usage:",
      "  node scripts/channel.mjs inbox [--to codex|claude|--all] [--mark-read]",
      "  node scripts/channel.mjs mark-read [--to codex|claude|--all]",
      "  node scripts/channel.mjs watch [--to codex|claude|--all] [--interval seconds] [--notify] [--once] [--no-baseline]",
    ].join("\n"),
  );
  process.exitCode = 1;
}

function message(error) {
  return error instanceof Error ? error.message : String(error);
}
