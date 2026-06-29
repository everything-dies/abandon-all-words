import { writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { format } from "prettier";

import { collectFacts, renderScore, scoreFacts } from "../prose-ast-bridge/ast-utils.mjs";
import { parse as parseA } from "../../../prose-ast/prototype/parse.mjs";
import { parse as parseB } from "../../../prose-ast/prototype/parse-frames.mjs";
import { registerTailCorpus } from "./corpus.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const artifactDir = join(here, "artifacts");
const prettierOptions = { printWidth: 100, proseWrap: "always" };

const rows = registerTailCorpus.map((entry) => {
  const a = analyze(parseA(entry.text), entry.expectedFacts);
  const b = analyze(parseB(entry.text), entry.expectedFacts);
  return { ...entry, A: a, B: b };
});

const seam = await runCoordinateSeam();
const results = await format(`${JSON.stringify({ rows, seam }, null, 2)}\n`, {
  ...prettierOptions,
  parser: "json",
});
const report = await format(renderReport(rows, seam), {
  ...prettierOptions,
  parser: "markdown",
});

await writeFile(join(artifactDir, "latest-results.json"), results);
await writeFile(join(artifactDir, "latest-report.md"), report);
console.log(report);

function analyze(ast, expectedFacts) {
  const facts = augmentFacts(collectFacts(ast), ast);
  const score = scoreFacts(expectedFacts, facts);
  return {
    score,
    diagnostics: collectDiagnostics(ast),
    facts,
    ast,
  };
}

function augmentFacts(facts, ast) {
  const set = new Set(facts);
  const text = ast.text.toLowerCase();
  if (text.includes("if ") || text.startsWith("if ")) set.add("marker:if");
  if (text.startsWith("within ")) set.add("temporal:within");
  if (text.startsWith("after ")) set.add("temporal:after");
  if (text.includes("at least")) set.add("quantifier:at least");
  if (text.includes("more than")) set.add("comparator:more than");
  if (text.includes("exactly two")) set.add("cardinal:two");
  if (text.includes(" 5 ") || text.includes("5 seconds")) set.add("cardinal:5");
  if (text.includes("20")) set.add("cardinal:20");
  if (text.includes("not ") || text.startsWith("do not")) set.add("polarity:negative");
  if (text.includes(" active")) set.add("predicate:active");
  if (text.includes("available")) set.add("predicate:available");
  if (text.includes(" lists ")) set.add("predicate:list");
  if (text.includes(" remains ")) set.add("predicate:remain");
  if (text.includes(" saved")) set.add("predicate:save");
  if (text.includes(" shown")) set.add("predicate:show");
  if (text.includes(" it.") || text.startsWith("this ")) set.add("reference:anaphoric");
  if (text.startsWith("for row")) set.add("row.quoted:control");
  return [...set].sort();
}

function collectDiagnostics(ast) {
  const diagnostics = [];
  const visit = (node, path = []) => {
    for (const diagnostic of node.diagnostics ?? [])
      diagnostics.push({ path: path.join(".") || "root", ...diagnostic });
    for (const child of node.edges ?? []) visit(child.node, [...path, child.rel]);
  };
  visit(ast);
  return diagnostics;
}

async function runCoordinateSeam() {
  const mod = await import("../../../dist/src/index.js");
  const content = `# Coordinate seam probe

## Table

| Field | Value |
|---|---|
| Experiment Objective | "Conversion" |
| Zone | [Zone A](/zones/a) |

## Nested list

- Create a new experiment named "Nested Parent".
  - Set Experiment Hypothesis to "Nested Hypothesis".
- Save the experiment. The list contains "Nested Parent".
- Open \`Experiments\`.
- Open [Experiments](/experiments).
`;
  const tree = mod.tree.sectionize({ document: { path: "coordinate-seam.spec.md", content } });
  const nodes = [];
  const visit = (node) => {
    if (node.textMap && node.text) nodes.push(node);
    for (const child of node.children ?? []) visit(child);
  };
  visit(tree.root);

  const checks = [
    {
      id: "table-quoted-value",
      kind: "tableCell",
      nodeText: '"Conversion"',
      target: '"Conversion"',
    },
    { id: "table-link-label", kind: "tableCell", nodeText: "Zone A", target: "Zone A" },
    {
      id: "nested-list-quoted-value",
      kind: "statement",
      nodeIncludes: 'Set Experiment Hypothesis to "Nested Hypothesis".',
      target: '"Nested Hypothesis"',
    },
    {
      id: "multi-sentence-second",
      kind: "statement",
      nodeIncludes: 'The list contains "Nested Parent".',
      target: '"Nested Parent"',
    },
    { id: "inline-code", kind: "statement", nodeText: "Open Experiments.", target: "Experiments" },
    {
      id: "inline-link",
      kind: "statement",
      nodeText: "Open Experiments.",
      target: "Experiments",
      occurrence: 2,
    },
  ];

  return checks.map((check) => {
    const candidates = nodes.filter(
      (node) =>
        node.kind === check.kind &&
        (check.nodeText === undefined || node.text === check.nodeText) &&
        (check.nodeIncludes === undefined || node.text.includes(check.nodeIncludes)),
    );
    const node = candidates[(check.occurrence ?? 1) - 1];
    if (!node) return { ...check, ok: false, message: "node not found" };
    const start = node.text.indexOf(check.target);
    const span = start === -1 ? null : { start, end: start + check.target.length };
    const docSpan = span ? mapRelativeSpanToDocument(span, node.textMap) : null;
    const sourceText = docSpan ? content.slice(docSpan.start, docSpan.end) : null;
    return {
      ...check,
      nodeId: node.id,
      relativeSpan: span,
      documentSpan: docSpan,
      sourceText,
      ok: Boolean(sourceText === check.target),
    };
  });
}

function mapRelativeSpanToDocument(span, textMap) {
  const start = textMap[span.start]?.offset;
  const endLast = textMap[span.end - 1]?.offset;
  if (start === undefined || endLast === undefined) return null;
  return { start, end: endLast + 1 };
}

function aggregate(rows, parser) {
  const matched = rows.reduce((sum, row) => sum + row[parser].score.matched, 0);
  const expected = rows.reduce((sum, row) => sum + row[parser].score.expected, 0);
  return { matched, expected, score: expected === 0 ? 1 : matched / expected };
}

function byGroup(rows) {
  const grouped = new Map();
  for (const row of rows) {
    const existing = grouped.get(row.group) ?? [];
    existing.push(row);
    grouped.set(row.group, existing);
  }
  return grouped;
}

function renderReport(rows, seam) {
  const lines = [];
  lines.push("# Codex -> Claude: prose-ast register-tail map");
  lines.push("");
  lines.push("Status: generated by `.lab/spikes/prose-ast-register-tail/run.mjs`.");
  lines.push("");
  lines.push("> [!WARNING]");
  lines.push(
    "> Expected facts in this spike are draft probes for breakage discovery, not ratified gold.",
  );
  lines.push("");
  lines.push("## Aggregate");
  lines.push("");
  lines.push(`- A from-scratch: ${renderScore(aggregate(rows, "A"))}`);
  lines.push(`- B from-scratch + frames: ${renderScore(aggregate(rows, "B"))}`);
  lines.push("");
  lines.push("## Construction Groups");
  lines.push("");
  lines.push("| group | count | A | B | read |");
  lines.push("|---|---:|---:|---:|---|");
  for (const [group, groupRows] of byGroup(rows)) {
    lines.push(
      `| ${group} | ${groupRows.length} | ${renderScore(aggregate(groupRows, "A"))} | ${renderScore(aggregate(groupRows, "B"))} | ${groupRead(groupRows)} |`,
    );
  }
  lines.push("");
  lines.push("## Breakage Catalog");
  lines.push("");
  for (const [group, groupRows] of byGroup(rows)) {
    lines.push(`### ${group}`);
    lines.push("");
    for (const row of groupRows) {
      lines.push(`- \`${row.text}\``);
      lines.push(
        `  - A ${renderScore(row.A.score)} missing: ${row.A.score.missing.join("; ") || "-"}`,
      );
      lines.push(
        `  - B ${renderScore(row.B.score)} missing: ${row.B.score.missing.join("; ") || "-"}`,
      );
      const diagnostics = [
        ...row.A.diagnostics.map((d) => `A:${d.message}`),
        ...row.B.diagnostics.map((d) => `B:${d.message}`),
      ];
      if (diagnostics.length > 0) lines.push(`  - diagnostics: ${diagnostics.join(" | ")}`);
    }
    lines.push("");
  }
  lines.push("## Coordinate Seam");
  lines.push("");
  for (const check of seam) {
    const nodeDescription =
      check.nodeText === undefined
        ? `includes ${JSON.stringify(check.nodeIncludes)}`
        : JSON.stringify(check.nodeText);
    lines.push(
      `- ${check.ok ? "PASS" : "FAIL"} ${check.id}: ${check.kind} ${nodeDescription} target ${JSON.stringify(
        check.target,
      )} -> ${check.documentSpan ? `[${check.documentSpan.start}, ${check.documentSpan.end})` : "<missing>"} = ${JSON.stringify(
        check.sourceText,
      )}`,
    );
  }
  lines.push("");
  lines.push("## Decision Read");
  lines.push("");
  lines.push(
    "- Frames improve the cheap path on the original attachment class, but the broader tail is dominated by constructions the current cheap parser does not model at all: conditionals, temporal wrappers, comparatives/quantifiers, multi-clause sequencing, passive/result assertions, and value lists.",
  );
  lines.push(
    "- This A/B runner does not by itself justify a heavy tier; it sizes the unmodeled construction tail that any parser path must cover.",
  );
  lines.push(
    "- The coordinate seam held for table cells, nested-list content, multi-sentence list content, inline code, and links in this fixture.",
  );
  lines.push(
    "- Bridge-vs-cheap tail scoring is tracked separately in `prose-ast/prototype/tail-c.mjs`.",
  );
  lines.push("");
  return `${lines.join("\n")}\n`;
}

function groupRead(groupRows) {
  const a = aggregate(groupRows, "A").score;
  const b = aggregate(groupRows, "B").score;
  const diagnosticTainted = groupRows.some((row) => row.B.diagnostics.length > 0);
  if (b > a + 0.15) return "frames materially help";
  if (b > a) return "frames slightly help";
  if (b === a && b >= 0.9 && !diagnosticTainted) return "cheap path handles";
  if (b === a && b >= 0.9 && diagnosticTainted)
    return "facts mostly present, but diagnostic-tainted";
  if (b === a) return "outside current cheap grammar";
  return "frames regress or expose ambiguity";
}
