import { sortBy } from "ramda";

import { find } from "@aaw/aaw/files";

import type { DriverFactory, PublicConfig } from "./define.js";

import { promises as fs } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export type ConfigDiagnostic = {
  readonly code: string;
  readonly message: string;
  readonly severity: "error" | "warning";
  readonly source?: string | undefined;
};

export type LoadedConsumerConfig = {
  readonly bindings: readonly LoadedBindingModule[];
  readonly config: PublicConfig;
  readonly diagnostics: readonly ConfigDiagnostic[];
  readonly drivers: Readonly<Record<string, DriverFactory>>;
  readonly english: EnglishGrammarPack;
  readonly glossary: readonly LoadedGlossaryTerm[];
  readonly path: string;
  readonly root: string;
  readonly specs: readonly string[];
};

export type LoadedBindingModule = {
  readonly kind: "particle" | "term";
  readonly module: Record<string, unknown>;
  readonly path: string;
  readonly termId?: string | undefined;
};

export type LoadedGlossaryTerm = {
  readonly bindingPath?: string | undefined;
  readonly definitionPath: string;
  readonly id: string;
};

export type EnglishGrammarPack = {
  readonly particles: Readonly<Record<string, readonly string[]>>;
};

const defaultSpecExtensions = [".md"];

export async function loadConsumerConfig(filePath: string): Promise<LoadedConsumerConfig> {
  const resolved = path.resolve(filePath);
  const root = path.dirname(resolved);
  const config = await importConfig(modulePathFor(resolved));
  const glossaryRoots = toArray(config.glossary).map((configRoot) =>
    path.resolve(root, configRoot),
  );
  const diagnostics = diagnosticsForConfig(config);
  const [specs, glossary, particleBindings] = await Promise.all([
    resolveSpecs({ root, patterns: toArray(config.specs) }),
    loadGlossary({ roots: glossaryRoots }),
    loadParticleBindings({ root, roots: toArray(config.bindings) }),
  ]);
  const bindingDiagnostics = await bindingDiagnosticsFor({
    glossary,
    roots: glossaryRoots,
  });
  const coverageDiagnostics = coverageDiagnosticsFor({ glossary, specs });
  const driverDiagnostics = driverDiagnosticsFor(config.drivers);
  const termBindings = await loadTermBindings(glossary);

  return {
    bindings: [...termBindings, ...particleBindings],
    config,
    diagnostics: [
      ...diagnostics,
      ...bindingDiagnostics,
      ...coverageDiagnostics,
      ...driverDiagnostics,
    ],
    drivers: config.drivers,
    english: englishGrammarPack(),
    glossary,
    path: resolved,
    root,
    specs,
  };
}

export function englishGrammarPack(): EnglishGrammarPack {
  return {
    particles: {
      determiners: ["no", "the"],
      prepositions: ["as", "for", "including"],
      guards: ["if needed"],
      verbs: ["contain", "create", "provide", "save", "select", "set"],
    },
  };
}

async function importConfig(filePath: string): Promise<PublicConfig> {
  const imported: unknown = await import(pathToFileURL(filePath).href);
  const module = toModule(imported);
  const config = module["default"];

  if (!isPublicConfig(config)) {
    throw new Error(`Config module ${filePath} must default-export defineConfig(...).`);
  }

  return config;
}

async function resolveSpecs(input: {
  readonly root: string;
  readonly patterns: readonly string[];
}): Promise<readonly string[]> {
  const nested = await Promise.all(
    input.patterns.map((pattern) => resolveSpecPattern({ root: input.root, pattern })),
  );

  return [...new Set(nested.flat())].sort();
}

async function resolveSpecPattern(input: {
  readonly root: string;
  readonly pattern: string;
}): Promise<readonly string[]> {
  const absolute = path.resolve(input.root, input.pattern);

  if (!globLike(input.pattern)) {
    const stat = await fs.stat(absolute);

    return stat.isDirectory()
      ? find({ roots: [absolute], extensions: [...defaultSpecExtensions] })
      : [absolute];
  }

  const base = globBase(absolute);
  const regex = globRegex(absolute);
  const files = await find({ roots: [base], extensions: [...defaultSpecExtensions] });

  return files.filter((file) => regex.test(toPosix(file)));
}

async function loadGlossary(input: {
  readonly roots: readonly string[];
}): Promise<readonly LoadedGlossaryTerm[]> {
  const nested = await Promise.all(
    input.roots.map(async (root) => {
      const definitions = await find({ roots: [root], extensions: ["definition.md"] });

      return Promise.all(
        definitions.map(async (definitionPath) => {
          const bindingPath = path.join(path.dirname(definitionPath), "binding.ts");

          return {
            definitionPath,
            id: toPosix(path.relative(root, path.dirname(definitionPath))),
            ...((await exists(bindingPath)) ? { bindingPath } : {}),
          };
        }),
      );
    }),
  );

  return sortBy((item) => item.id, nested.flat());
}

async function loadTermBindings(
  glossary: readonly LoadedGlossaryTerm[],
): Promise<readonly LoadedBindingModule[]> {
  const nested = await Promise.all(
    glossary.map(async (term) => {
      const { bindingPath } = term;

      return bindingPath === undefined || !(await exists(bindingPath))
        ? []
        : [
            {
              kind: "term" as const,
              module: toModule(await import(pathToFileURL(modulePathFor(bindingPath)).href)),
              path: bindingPath,
              termId: term.id,
            },
          ];
    }),
  );

  return nested.flat();
}

async function loadParticleBindings(input: {
  readonly root: string;
  readonly roots: readonly string[];
}): Promise<readonly LoadedBindingModule[]> {
  const files = sortBy(
    (filePath) => filePath,
    (
      await Promise.all(
        input.roots.map((root) =>
          find({
            roots: [path.resolve(input.root, root)],
            extensions: [".ts", ".mjs"],
          }),
        ),
      )
    ).flat(),
  );
  const modules = await Promise.all(
    files.map(async (filePath) => ({
      kind: "particle" as const,
      module: toModule(await import(pathToFileURL(modulePathFor(filePath)).href)),
      path: filePath,
    })),
  );

  return modules;
}

function diagnosticsForConfig(config: PublicConfig): readonly ConfigDiagnostic[] {
  return [
    ...pathDiagnostics({ field: "specs", value: config.specs }),
    ...pathDiagnostics({ field: "glossary", value: config.glossary }),
    ...pathDiagnostics({ field: "bindings", value: config.bindings }),
  ];
}

async function bindingDiagnosticsFor(input: {
  readonly glossary: readonly LoadedGlossaryTerm[];
  readonly roots: readonly string[];
}): Promise<readonly ConfigDiagnostic[]> {
  const definitionFolders = new Set(
    input.glossary.map((term) => path.dirname(term.definitionPath)),
  );
  const nestedBindings = await Promise.all(
    input.roots.map((root) => find({ roots: [root], extensions: ["binding.ts"] })),
  );
  const orphanBindings = nestedBindings
    .flat()
    .filter((bindingPath) => !definitionFolders.has(path.dirname(bindingPath)));

  return orphanBindings.map((bindingPath) => ({
    code: "config.glossary.orphan_binding",
    message: `Glossary binding ${bindingPath} has no colocated definition.md.`,
    severity: "error" as const,
    source: bindingPath,
  }));
}

function coverageDiagnosticsFor(input: {
  readonly glossary: readonly LoadedGlossaryTerm[];
  readonly specs: readonly string[];
}): readonly ConfigDiagnostic[] {
  const emptyDiagnostics =
    input.glossary.length === 0 || input.specs.length === 0
      ? [
          {
            code: "config.coverage.empty",
            message: "Config resolved no specs or no glossary terms.",
            severity: "warning" as const,
          },
        ]
      : [];
  const unboundDiagnostics = input.glossary.flatMap((term) =>
    term.bindingPath === undefined
      ? [
          {
            code: "config.coverage.unbound_term",
            message: `Glossary term "${term.id}" has no colocated binding.ts.`,
            severity: "warning" as const,
            source: term.definitionPath,
          },
        ]
      : [],
  );

  return [...emptyDiagnostics, ...unboundDiagnostics];
}

function driverDiagnosticsFor(drivers: PublicConfig["drivers"]): readonly ConfigDiagnostic[] {
  return drivers["dom"] === undefined
    ? [
        {
          code: "config.driver.missing",
          message: 'Driver capability "dom" is required for the Playwright execution proof.',
          severity: "error",
        },
      ]
    : [];
}

function pathDiagnostics(input: {
  readonly field: string;
  readonly value: string | readonly string[];
}): readonly ConfigDiagnostic[] {
  return toArray(input.value).flatMap((value) =>
    value.length === 0
      ? [
          {
            code: "config.path.empty",
            message: `Config field "${input.field}" contains an empty path.`,
            severity: "error" as const,
          },
        ]
      : [],
  );
}

function globLike(value: string): boolean {
  return value.includes("*");
}

function globBase(pattern: string): string {
  const segments = pattern.split(path.sep);
  const index = segments.findIndex((segment) => segment.includes("*"));
  const base = index === -1 ? pattern : segments.slice(0, index).join(path.sep);

  return base.length === 0 ? path.sep : base;
}

function globRegex(pattern: string): RegExp {
  const escaped = toPosix(pattern)
    .split("**")
    .map((segment) =>
      segment
        .split("*")
        .map((part) => part.replace(/[.+?^${}()|[\]\\]/gu, "\\$&"))
        .join("[^/]*"),
    )
    .join(".*");

  return new RegExp(`^${escaped}$`, "u");
}

async function exists(filePath: string): Promise<boolean> {
  return fs
    .access(filePath)
    .then(() => true)
    .catch(() => false);
}

function toArray(value: string | readonly string[]): readonly string[] {
  return typeof value === "string" ? [value] : [...value];
}

function toModule(value: unknown): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  throw new Error("Imported binding/config module must export an object.");
}

function modulePathFor(filePath: string): string {
  return filePath.endsWith(".ts") && !filePath.endsWith(".d.ts")
    ? path.resolve("dist", path.relative(process.cwd(), filePath)).replace(/\.ts$/u, ".js")
    : filePath;
}

function isPublicConfig(value: unknown): value is PublicConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    "specs" in value &&
    "glossary" in value &&
    "bindings" in value &&
    "drivers" in value
  );
}

function toPosix(filePath: string): string {
  return filePath.split(path.sep).join(path.posix.sep);
}
