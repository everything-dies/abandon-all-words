// Isolation experiment: score A / B / C against the SAME ratified gold (gold.json), so the only
// variable is the parser.
//   A = from-scratch            (parse.mjs)
//   B = from-scratch + frames   (parse-frames.mjs)
//   C = bridged spaCy fusion    (Codex's fuse-spacy.mjs over the spaCy sidecar)
// Question: does spaCy beat from-scratch+frames on the controlled register, or do the frames alone
// close the gap?
//
//   npm run build && node prose-ast/prototype/isolation.mjs
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { parse as parseA } from "./parse.mjs";
import { parse as parseB } from "./parse-frames.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const spike = join(root, ".lab/spikes/prose-ast-bridge");

const gold = JSON.parse(await readFile(join(here, "gold.json"), "utf8"));

// --- my gold semantics (same as score.mjs) ---
const childrenByRel = (n, rel) => n.edges.filter((e) => e.rel === rel).map((e) => e.node);
const descendants = (n) => n.edges.flatMap((e) => [e.node, ...descendants(e.node)]);
function resolvePath(rootNode, path) {
  let set = [rootNode];
  for (const part of path.split("/")) set = part === "**" ? set.flatMap((n) => [n, ...descendants(n)]) : set.flatMap((n) => childrenByRel(n, part));
  return set;
}
function matches(n, f) {
  if (f.kind && n.kind !== f.kind) return false;
  if (f.text !== undefined && n.text !== f.text) return false;
  if (f.value !== undefined && n.attrs.value !== f.value) return false;
  if (f.attrs) for (const [k, v] of Object.entries(f.attrs)) if (n.attrs[k] !== v) return false;
  return true;
}
function scoreOne(ast, s) {
  let passed = 0, total = 0;
  for (const e of s.expect ?? []) { total++; if (resolvePath(ast, e.at).some((n) => matches(n, e))) passed++; }
  for (const f of s.forbid ?? []) { total++; const set = resolvePath(ast, f.at); if (f.where ? !set.some((n) => matches(n, f.where)) : set.length === 0) passed++; }
  return { passed, total };
}

// --- C: bridged via Codex's sidecar + fusion ---
let fuseSpacyDoc = null, docs = null, spacyErr = null;
try {
  ({ fuseSpacyDoc } = await import(join(spike, "fuse-spacy.mjs")));
  const py = join(spike, ".venv/bin/python");
  const r = spawnSync(py, [join(spike, "spacy-sidecar.py"), "en_core_web_sm"], {
    cwd: root, input: JSON.stringify({ sentences: gold.sentences.map((s) => s.text) }), encoding: "utf8", maxBuffer: 20 * 1024 * 1024,
  });
  if (r.status !== 0) spacyErr = (r.stderr || r.error?.message || "spacy failed").toString().split("\n")[0];
  else docs = JSON.parse(r.stdout).docs;
} catch (e) { spacyErr = e.message; }

const agg = { A: { p: 0, t: 0 }, B: { p: 0, t: 0 }, C: { p: 0, t: 0 } };
const pct = (x) => `${Math.round((100 * x.p) / x.t)}%`;
console.log("id  A(scratch) B(+frames) C(bridged)  sentence");
gold.sentences.forEach((s, i) => {
  const a = scoreOne(parseA(s.text), s);
  const b = scoreOne(parseB(s.text), s);
  const c = docs ? scoreOne(fuseSpacyDoc(docs[i]), s) : null;
  agg.A.p += a.passed; agg.A.t += a.total;
  agg.B.p += b.passed; agg.B.t += b.total;
  if (c) { agg.C.p += c.passed; agg.C.t += c.total; }
  const cell = (x) => (x ? `${x.passed}/${x.total}`.padEnd(10) : "—".padEnd(10));
  console.log(`s${String(i + 1).padStart(2, "0")}  ${cell(a)} ${cell(b)} ${c ? cell(c) : "(no spacy)".padEnd(10)} ${s.text.slice(0, 42)}`);
});
console.log("\n--- aggregate (against the ratified gold) ---");
console.log(`A  from-scratch          ${agg.A.p}/${agg.A.t}  ${pct(agg.A)}`);
console.log(`B  from-scratch + frames ${agg.B.p}/${agg.B.t}  ${pct(agg.B)}`);
if (docs) console.log(`C  bridged spaCy fusion  ${agg.C.p}/${agg.C.t}  ${pct(agg.C)}`);
else console.log(`C  bridged spaCy fusion  unavailable (${spacyErr})`);
