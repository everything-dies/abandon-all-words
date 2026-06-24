import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import { constants } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

import { format } from "prettier";

import { parse as parseFromScratch } from "../../../prose-ast/prototype/parse.mjs";
import { collectFacts, mapAstSpans, renderScore, scoreFacts } from "./ast-utils.mjs";
import { fuseSpacyDoc } from "./fuse-spacy.mjs";
import { goldDraft } from "./gold-draft.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const outDir = join(here, "artifacts");
const prettierOptions = { printWidth: 100, proseWrap: "always" };
await mkdir(outDir, { recursive: true });

const sourcePath = join(root, "prose-ast/01-current-state/examples/standard-experiment.spec.md");
const source = await readFile(sourcePath, "utf8");

const statements = await extractStatements(source);
const offsetChecks = runOffsetChecks(statements, source);

const fromScratchRows = goldDraft.map((gold) => {
  const ast = parseFromScratch(gold.sentence);
  const facts = collectFacts(ast);
  return {
    id: gold.id,
    sentence: gold.sentence,
    ast,
    facts,
    score: scoreFacts(gold.expectedFacts, facts),
  };
});

const parser = runSpacy(goldDraft.map((g) => g.sentence));
let bridgeRows = [];
let bestOfTwoRows = [];
if (parser.ok) {
  bridgeRows = goldDraft.map((gold, i) => {
    const ast = fuseSpacyDoc(parser.value.docs[i]);
    const facts = collectFacts(ast);
    return {
      id: gold.id,
      sentence: gold.sentence,
      parserDoc: parser.value.docs[i],
      ast,
      facts,
      score: scoreFacts(gold.expectedFacts, facts),
    };
  });

  bestOfTwoRows = goldDraft.map((gold, i) => {
    const fromScratch = fromScratchRows[i];
    const bridge = bridgeRows[i];
    const winner = bridge.score.score >= fromScratch.score.score ? bridge : fromScratch;
    return {
      id: gold.id,
      sentence: gold.sentence,
      chosen: winner === bridge ? "bridge" : "from-scratch",
      score: winner.score,
    };
  });
}

const criticalIds = new Set(["s07", "s08", "s11", "s12"]);
const report = renderReport({
  parser,
  offsetChecks,
  fromScratchRows,
  bridgeRows,
  bestOfTwoRows,
  criticalIds,
});

const results = {
  generatedAt: new Date().toISOString(),
  parser: parser.ok ? { ok: true, parser: parser.value.parser, model: parser.value.model } : parser,
  offsetChecks,
  goldDraft: goldDraft.map(({ id, sentence, expectedFacts, expectedAst }) => ({
    id,
    sentence,
    expectedFacts,
    expectedAst,
  })),
  fromScratchRows,
  bridgeRows,
  bestOfTwoRows,
};

const formattedResults = await format(`${JSON.stringify(results, null, 2)}\n`, {
  ...prettierOptions,
  parser: "json",
});
const formattedReport = await format(report, {
  ...prettierOptions,
  parser: "markdown",
});

await writeFile(join(outDir, "latest-results.json"), formattedResults);
await writeFile(join(outDir, "latest-report.md"), formattedReport);
console.log(formattedReport);

async function extractStatements(content) {
  const mod = await import("../../../dist/src/index.js");
  const document = { path: "standard-experiment.spec.md", content };
  const semanticTree = mod.tree.sectionize({ document });
  const found = [];
  const visit = (n) => {
    if (n.kind === "statement") found.push(n);
    for (const child of n.children ?? []) visit(child);
  };
  visit(semanticTree.root);
  return found;
}

function runOffsetChecks(allStatements, content) {
  const checks = [];
  for (const gold of goldDraft.filter((g) => g.sentence.includes('"'))) {
    const statement = allStatements.find((s) => s.text === gold.sentence);
    if (!statement?.textMap) {
      checks.push({ id: gold.id, ok: false, message: "statement or textMap missing" });
      continue;
    }
    const quoteStart = gold.sentence.indexOf('"');
    const quoteEnd = gold.sentence.indexOf('"', quoteStart + 1) + 1;
    const mapped = mapRelativeSpanToDocument(
      { start: quoteStart, end: quoteEnd },
      statement.textMap,
    );
    checks.push({
      id: gold.id,
      sentence: gold.sentence,
      relativeSpan: { start: quoteStart, end: quoteEnd },
      documentSpan: mapped,
      textAtDocumentSpan: mapped ? content.slice(mapped.start, mapped.end) : null,
      ok: Boolean(
        mapped &&
        content.slice(mapped.start, mapped.end) === gold.sentence.slice(quoteStart, quoteEnd),
      ),
    });
  }
  return checks;
}

function mapRelativeSpanToDocument(span, textMap) {
  if (!span || span.start < 0 || span.end <= span.start) return null;
  const start = textMap[span.start]?.offset;
  const endLast = textMap[span.end - 1]?.offset;
  if (start === undefined || endLast === undefined) return null;
  return { start, end: endLast + 1 };
}

function runSpacy(sentences) {
  const py = process.env.SPACY_PYTHON || join(here, ".venv/bin/python");
  const executable = pythonExecutable(py);
  const script = join(here, "spacy-sidecar.py");
  const result = spawnSync(executable, [script, process.env.SPACY_MODEL || "en_core_web_sm"], {
    cwd: root,
    input: JSON.stringify({ sentences }),
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 20,
  });
  if (result.status !== 0) {
    return {
      ok: false,
      executable,
      status: result.status,
      stderr: result.error?.message ?? String(result.stderr ?? "").trim(),
      stdout: String(result.stdout ?? "").trim(),
    };
  }
  try {
    return { ok: true, value: JSON.parse(result.stdout) };
  } catch (error) {
    return {
      ok: false,
      executable,
      status: result.status,
      stderr: `invalid JSON from sidecar: ${error.message}`,
      stdout: result.stdout,
    };
  }
}

function pythonExecutable(candidate) {
  const result = spawnSync(candidate, ["--version"], { stdio: "ignore" });
  return result.status === 0 ? candidate : "python3";
}

function aggregate(rows) {
  if (rows.length === 0) return null;
  const matched = rows.reduce((sum, row) => sum + row.score.matched, 0);
  const expected = rows.reduce((sum, row) => sum + row.score.expected, 0);
  return {
    matched,
    expected,
    score: expected === 0 ? 1 : matched / expected,
  };
}

function renderReport({
  parser,
  offsetChecks,
  fromScratchRows,
  bridgeRows,
  bestOfTwoRows,
  criticalIds,
}) {
  const fromAgg = aggregate(fromScratchRows);
  const bridgeAgg = aggregate(bridgeRows);
  const bestAgg = aggregate(bestOfTwoRows);
  const criticalFrom = aggregate(fromScratchRows.filter((r) => criticalIds.has(r.id)));
  const criticalBridge = aggregate(bridgeRows.filter((r) => criticalIds.has(r.id)));

  const lines = [];
  lines.push("# Codex -> Claude: prose-ast bridge spike");
  lines.push("");
  lines.push("Status: generated by `.lab/spikes/prose-ast-bridge/run.mjs`.");
  lines.push("");
  lines.push("## Boundary honored");
  lines.push("");
  lines.push("- Markdown remains AAW-owned: statements come from `tree.sectionize`.");
  lines.push("- The grammar parser sees only clean statement strings.");
  lines.push("- Parser output is consumed as stand-off data and fused into the fixed AST shape.");
  lines.push("- Gold is a draft; scores are directional until Fernando/Claude ratify it.");
  lines.push("");
  lines.push("## Offset seam");
  lines.push("");
  for (const check of offsetChecks) {
    lines.push(
      `- ${check.ok ? "PASS" : "FAIL"} ${check.id}: sentence quote ${span(check.relativeSpan)} -> document ${span(check.documentSpan)} = ${JSON.stringify(check.textAtDocumentSpan)}`,
    );
  }
  lines.push("");
  lines.push("## Scores");
  lines.push("");
  lines.push(`- From-scratch prototype: ${renderScore(fromAgg)}`);
  if (parser.ok) {
    lines.push(`- Bridged spaCy fusion: ${renderScore(bridgeAgg)}`);
    lines.push(`- Best-of-two upper bound, not an implementation: ${renderScore(bestAgg)}`);
    lines.push(`- Critical attachment cases from-scratch: ${renderScore(criticalFrom)}`);
    lines.push(`- Critical attachment cases bridged: ${renderScore(criticalBridge)}`);
  } else {
    lines.push("- Bridged spaCy fusion: not run.");
    lines.push(`  - Executable: \`${parser.executable}\``);
    lines.push(
      `  - Error: \`${(parser.stderr || parser.stdout || "unknown failure").replace(/`/g, "'")}\``,
    );
  }
  lines.push("");
  lines.push("## Per sentence");
  lines.push("");
  lines.push("| id | sentence | from-scratch | bridged | bridge missing facts |");
  lines.push("|---|---|---:|---:|---|");
  for (const row of fromScratchRows) {
    const bridge = bridgeRows.find((r) => r.id === row.id);
    const missing = bridge ? bridge.score.missing.join("; ") || "-" : "not run";
    lines.push(
      `| ${row.id} | ${escapeCell(row.sentence)} | ${renderScore(row.score)} | ${bridge ? renderScore(bridge.score) : "-"} | ${escapeCell(missing)} |`,
    );
  }
  lines.push("");
  lines.push("## Attachment cases");
  lines.push("");
  for (const id of criticalIds) {
    const from = fromScratchRows.find((r) => r.id === id);
    const bridge = bridgeRows.find((r) => r.id === id);
    lines.push(`- ${id} ${from.sentence}`);
    lines.push(`  - from-scratch missing: ${from.score.missing.join("; ") || "-"}`);
    lines.push(
      `  - bridged missing: ${bridge ? bridge.score.missing.join("; ") || "-" : "not run"}`,
    );
  }
  lines.push("");
  lines.push("## Current recommendation");
  lines.push("");
  if (!parser.ok) {
    lines.push(
      "Install the real parser dependency and rerun before making the bridge-vs-hot-path call. The harness and offset seam are ready; the evidence column is missing because no spaCy parser/model is installed in this environment.",
    );
  } else if (bridgeAgg.score > fromAgg.score) {
    lines.push(
      "The bridged parser improves the scored AST facts. Keep the deterministic hot path, but use bridged grammar layers for the heavy precision tier and let the owned fusion/type gate decide canonical AST shape.",
    );
  } else {
    lines.push(
      "The bridged parser did not beat the deterministic prototype on this draft scoring pass. Inspect the missing facts before rejecting the bridge: the issue may be fusion mapping, not the parser layer.",
    );
  }
  lines.push("");
  return `${lines.join("\n")}\n`;
}

function span(value) {
  return value ? `[${value.start}, ${value.end})` : "<missing>";
}

function escapeCell(value) {
  return String(value).replace(/\|/g, "\\|").replace(/\n/g, " ");
}
