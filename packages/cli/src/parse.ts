import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";

import type { SourceDocument } from "@aaw/core/source/types";
import { v1 } from "@aaw/prose-ast";

import { runDocumentShards } from "./shards.js";

export type ParseOptions = {
  concurrency?: number | undefined;
  inputPath: string;
  outDir: string;
};

export type ParseOutput = {
  outputPath: string;
  sourcePath: string;
};

type MarkdownJob = {
  filePath: string;
  inputRoot: string;
  outDir: string;
};

export async function parseMarkdownSpecs(input: ParseOptions): Promise<ParseOutput[]> {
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

async function discoverMarkdown(inputPath: string): Promise<string[]> {
  const metadata = await stat(inputPath);

  if (metadata.isDirectory()) {
    return markdownFiles(inputPath);
  }

  return markdownFile(inputPath) ? [inputPath] : [];
}

async function markdownFiles(dir: string): Promise<string[]> {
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

  return nested.flat().sort((left, right) => left.localeCompare(right));
}

function markdownFile(path: string): boolean {
  return extname(path).toLowerCase() === ".md";
}

async function rootFor(path: string): Promise<string> {
  const metadata = await stat(path);

  return metadata.isDirectory() ? path : dirname(path);
}

function outputFilePath(input: { filePath: string; inputRoot: string; outDir: string }): string {
  const relativePath = relative(input.inputRoot, input.filePath) || basename(input.filePath);
  const normalized = normalizePath(relativePath).replace(/\.md$/iu, ".prose-ast.json");

  return join(input.outDir, normalized);
}

function normalizePath(path: string): string {
  return path.split(sep).join("/");
}
