// Reference scorer for gold.json — pins the gold semantics unambiguously (the contract Codex's
// harness must match). Scores any parser that emits our ASTNode shape. Default target: the
// from-scratch prototype (parse.mjs), to establish the baseline number.
//
//   node prose-ast/prototype/score.mjs
import { readFile } from "node:fs/promises";

import { parse } from "./parse.mjs";

const gold = JSON.parse(await readFile(new URL("./gold.json", import.meta.url), "utf8"));

const childrenByRel = (n, rel) => n.edges.filter((e) => e.rel === rel).map((e) => e.node);
const descendants = (n) => n.edges.flatMap((e) => [e.node, ...descendants(e.node)]);
function resolve(root, path) {
  let set = [root];
  for (const part of path.split("/")) {
    set = part === "**"
      ? set.flatMap((n) => [n, ...descendants(n)])
      : set.flatMap((n) => childrenByRel(n, part));
  }
  return set;
}
function matches(n, f) {
  if (f.kind && n.kind !== f.kind) return false;
  if (f.text !== undefined && n.text !== f.text) return false;
  if (f.value !== undefined && n.attrs.value !== f.value) return false;
  if (f.attrs) for (const [k, v] of Object.entries(f.attrs)) if (n.attrs[k] !== v) return false;
  return true;
}

let passed = 0, total = 0;
for (const s of gold.sentences) {
  const root = parse(s.text);
  const fails = [];
  for (const e of s.expect ?? []) {
    total++;
    if (resolve(root, e.at).some((n) => matches(n, e))) passed++;
    else fails.push(`expect ${e.at} ${JSON.stringify({ kind: e.kind, attrs: e.attrs, text: e.text, value: e.value })}`);
  }
  for (const f of s.forbid ?? []) {
    total++;
    const set = resolve(root, f.at);
    const ok = f.where ? !set.some((n) => matches(n, f.where)) : set.length === 0;
    if (ok) passed++;
    else fails.push(`forbid ${f.at} ${f.where ? JSON.stringify(f.where) : ""}`.trim());
  }
  const mark = fails.length === 0 ? "\x1b[32m✓\x1b[0m" : "\x1b[31m✗\x1b[0m";
  console.log(`${mark} ${s.text}`);
  for (const f of fails) console.log(`    \x1b[31m· ${f}\x1b[0m`);
}
console.log(`\n\x1b[1mfrom-scratch prototype: ${passed}/${total} assertions (${Math.round((100 * passed) / total)}%)\x1b[0m`);
