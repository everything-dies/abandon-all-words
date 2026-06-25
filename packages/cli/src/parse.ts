import { sortBy } from "ramda";

import type { SourceDocument } from "@aaw/core/source/types";
import { v1 } from "@aaw/prose-ast";

import { runDocumentShards } from "./shards.js";

import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";

export type ParseOptions = {
  readonly concurrency?: number | undefined;
  readonly inputPath: string;
  readonly outDir: string;
};

export type ParseOutput = {
  readonly outputPath: string;
  readonly sourcePath: string;
};

type MarkdownJob = {
  readonly filePath: string;
  readonly inputRoot: string;
  readonly outDir: string;
};

export async function parseMarkdownSpecs(input: ParseOptions): Promise<readonly ParseOutput[]> {
  const root = resolve(input.inputPath);
  const files = await discoverMarkdown(root);
  const inputRoot = await rootFor(root);
  const jobs = files.map((filePath) => ({
    filePath,
    inputRoot,
    outDir: resolve(input.outDir),
  }));

  return runDocumentShards({
    concurrency: input.concurrency ?? 1,
    items: jobs,
    run: parseMarkdownJob,
  });
}

async function parseMarkdownJob(job: MarkdownJob): Promise<ParseOutput> {
  const sourcePath = normalizePath(relative(job.inputRoot, job.filePath) || basename(job.filePath));
  const document: SourceDocument = {
    path: sourcePath,
    content: await readFile(job.filePath, "utf8"),
  };
  const ast = v1.fromMarkdownDocument(document);
  const outputPath = outputFilePath({
    filePath: job.filePath,
    inputRoot: job.inputRoot,
    outDir: job.outDir,
  });

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(ast, null, 2)}\n`);

  return {
    outputPath,
    sourcePath,
  };
}

async function discoverMarkdown(inputPath: string): Promise<readonly string[]> {
  const metadata = await stat(inputPath);

  if (metadata.isDirectory()) {
    return markdownFiles(inputPath);
  }

  return markdownFile(inputPath) ? [inputPath] : [];
}

async function markdownFiles(dir: string): Promise<readonly string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const fullPath = join(dir, entry.name);

      if (entry.isDirectory()) {
        return markdownFiles(fullPath);
      }

      return Promise.resolve(markdownFile(fullPath) ? [fullPath] : []);
    }),
  );

  return sortBy((filePath) => filePath, nested.flat());
}

function markdownFile(path: string): boolean {
  return extname(path).toLowerCase() === ".md";
}

async function rootFor(path: string): Promise<string> {
  const metadata = await stat(path);

  return metadata.isDirectory() ? path : dirname(path);
}

function outputFilePath(input: {
  readonly filePath: string;
  readonly inputRoot: string;
  readonly outDir: string;
}): string {
  const relativePath = relative(input.inputRoot, input.filePath) || basename(input.filePath);
  const normalized = normalizePath(relativePath).replace(/\.md$/iu, ".prose-ast.json");

  return join(input.outDir, normalized);
}

function normalizePath(path: string): string {
  return path.split(sep).join("/");
}
