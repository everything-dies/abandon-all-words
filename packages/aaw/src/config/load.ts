import { promises as fs } from "node:fs";
import path from "node:path";

import type { ProjectConfig, RawConfig } from "./types.js";

export async function load(filePath: string): Promise<ProjectConfig> {
  const resolved = path.resolve(filePath);
  const root = path.dirname(resolved);
  const raw = parse(await fs.readFile(resolved, "utf8"));

  return {
    path: resolved,
    root,
    ...(raw.binding === undefined ? {} : { binding: resolveOne({ root, value: raw.binding }) }),
    glossary: resolve({ root, value: raw.glossary }),
    specs: resolve({ root, value: raw.specs }),
    visitors: resolve({ root, value: raw.visitors }),
  };
}

function parse(content: string): RawConfig {
  const raw = JSON.parse(content) as Partial<RawConfig>;

  return {
    ...(typeof raw.binding === "string" ? { binding: raw.binding } : {}),
    glossary: requirePath(raw.glossary, "glossary"),
    specs: requirePath(raw.specs, "specs"),
    visitors: requirePath(raw.visitors, "visitors"),
  };
}

function resolveOne(input: { readonly root: string; readonly value: string }): string {
  return path.resolve(input.root, input.value);
}

function resolve(input: {
  readonly root: string;
  readonly value: string | readonly string[];
}): readonly string[] {
  return toArray(input.value).map((value) => path.resolve(input.root, value));
}

function requirePath(value: unknown, name: string): string | readonly string[] {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value) && value.every((item) => typeof item === "string")) {
    return value;
  }

  throw new Error(`Config field "${name}" must be a string or string array.`);
}

function toArray(value: string | readonly string[]): readonly string[] {
  return typeof value === "string" ? [value] : value;
}
