// PROTOTYPE (throwaway) shell — drives parse.mjs by hand and surfaces the full AST.
//
//   node prose-ast/prototype/cli.mjs          # interactive
//   node prose-ast/prototype/cli.mjs --all     # print every register sentence's AST and exit
//
// The keeper is parse.mjs. This shell is disposable.
import readline from "node:readline";

import { parse } from "./parse.mjs";

const B = (s) => `\x1b[1m${s}\x1b[0m`;
const D = (s) => `\x1b[2m${s}\x1b[0m`;
const C = (s) => `\x1b[36m${s}\x1b[0m`;
const Y = (s) => `\x1b[33m${s}\x1b[0m`;

const SENTENCES = [
  'There is no Standard Experiment named "DF Elasticity AB Test".',
  "Saving a Standard Experiment is expected to succeed.",
  'A Delivery Fee component named "Control DF" exists.',
  "Open Experiments.",
  "Choose Standard Experiments.",
  'Create a new experiment named "DF Elasticity AB Test".',
  'Set Experiment Hypothesis to "Lower Delivery Fee improves conversion".',
  'Select "Conversion" as the Experiment Objective.',
  "Select AB Test.",
  'Select Zone "Zone A".',
  'Set Number of Variations to "1".',
  'Add a vendor filter for Vendor IDs including "10040".',
  "Add Target Group if needed.",
  "Activate the experiment.",
  'The Standard Experiment list contains "DF Elasticity AB Test".',
];

// optional baseline (today's keyword tagger) for side-by-side
let baseline = null;
try {
  const mod = await import("../../dist/src/index.js");
  baseline = (sentence) => {
    const g = mod.grammar.analyze(mod.fragments.from(mod.surface.parse({ path: "proto.md", content: `- ${sentence}\n` })));
    const s = g.nodes.find((n) => n.kind === "sentence");
    const kids = s ? g.nodes.filter((n) => n.parent === s.id) : [];
    const pick = (k) => kids.filter((n) => n.kind === k).map((n) => n.text);
    return { operations: pick("operation"), terms: pick("term"), values: pick("value") };
  };
} catch {
  /* dist not built — baseline column simply omitted */
}

function renderTree(n, depth = 0, rel = null) {
  const pad = "  ".repeat(depth);
  const relStr = rel ? D(`${rel}: `) : "";
  const attrs = Object.keys(n.attrs).length
    ? " " + C(Object.entries(n.attrs).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(" "))
    : "";
  const span = n.span ? " " + D(`[${n.span.start}–${n.span.end}]`) : "";
  const txt = n.text ? " " + D(`“${n.text}”`) : "";
  let out = `${pad}${relStr}${B(n.kind)}${attrs}${span}${txt}\n`;
  for (const d of n.diagnostics) out += `${pad}  ${Y(`! ${d.severity}: ${d.message}`)}\n`;
  for (const e of n.edges) out += renderTree(e.node, depth + 1, e.rel);
  return out;
}

function countNodes(n) {
  return 1 + n.edges.reduce((a, e) => a + countNodes(e.node), 0);
}
function maxDepth(n, d = 1) {
  return n.edges.length ? Math.max(...n.edges.map((e) => maxDepth(e.node, d + 1))) : d;
}

function render(i) {
  const sentence = SENTENCES[i];
  const ast = parse(sentence);
  let out = "";
  out += B("AAW prose-ast — prototype") + D("  (throwaway feasibility spike)\n");
  out += D("─".repeat(78)) + "\n";
  out += `${B(`Sentence ${i + 1}/${SENTENCES.length}`)}  ${sentence}\n\n`;
  out += B("DEEP AST") + D(`  (${countNodes(ast)} nodes, depth ${maxDepth(ast)})`) + "\n";
  out += renderTree(ast);
  if (baseline) {
    const b = baseline(sentence);
    out += "\n" + B("BASELINE (today's keyword tagger)") + "\n";
    out += `  ${D("operations:")} ${b.operations.join(" | ") || "—"}\n`;
    out += `  ${D("terms:")}      ${b.terms.join(" | ") || "—"}\n`;
    out += `  ${D("values:")}     ${b.values.join(" | ") || "—"}\n`;
  }
  return out;
}

if (process.argv.includes("--all")) {
  for (let i = 0; i < SENTENCES.length; i++) process.stdout.write(render(i) + "\n");
  process.exit(0);
}

let current = 0;
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
function frame() {
  console.clear();
  process.stdout.write(render(current));
  process.stdout.write(
    "\n" + D("─".repeat(78)) + "\n" +
    `${B("[n]")} next  ${B("[p]")} prev  ${B("[0-9…]")} jump  ${B("[type a sentence]")} parse it  ${B("[q]")} quit\n> `,
  );
}
frame();
rl.on("line", (line) => {
  const s = line.trim();
  if (s === "q") { rl.close(); return; }
  if (s === "n") current = (current + 1) % SENTENCES.length;
  else if (s === "p") current = (current - 1 + SENTENCES.length) % SENTENCES.length;
  else if (/^\d+$/.test(s)) current = Math.min(Math.max(Number(s) - 1, 0), SENTENCES.length - 1);
  else if (s.length > 0) {
    console.clear();
    process.stdout.write(B("Custom parse:\n") + renderTree(parse(s)) + "\n" + D("press enter to return") + "\n> ");
    return;
  }
  frame();
});
rl.on("close", () => process.exit(0));
