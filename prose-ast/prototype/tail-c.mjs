// Measure C (the bridge) on the register tail — the comparison Codex's run.mjs left out.
// Uses the SAME corpus, the SAME fact scoring (collectFacts/augmentFacts/scoreFacts) as the tail
// runner, so A/B/C are apples-to-apples. Question: does the bridge actually beat the cheap path on
// the tail, or does it fail the same unmodeled constructions?
//
//   npm run build && node prose-ast/prototype/tail-c.mjs
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { parse as parseA } from "./parse.mjs";
import { parse as parseB } from "./parse-frames.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const tail = join(root, ".lab/spikes/prose-ast-register-tail");
const bridge = join(root, ".lab/spikes/prose-ast-bridge");

const { registerTailCorpus } = await import(join(tail, "corpus.mjs"));
const { collectFacts, scoreFacts } = await import(join(bridge, "ast-utils.mjs"));
const { fuseSpacyDoc } = await import(join(bridge, "fuse-spacy.mjs"));

// copied verbatim from the tail run.mjs so scoring is identical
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
const score = (ast, expected) => scoreFacts(expected, augmentFacts(collectFacts(ast), ast));
const safe = (fn) => { try { return fn(); } catch { return null; } };

const r = spawnSync(join(bridge, ".venv/bin/python"), [join(bridge, "spacy-sidecar.py"), "en_core_web_sm"],
  { cwd: root, input: JSON.stringify({ sentences: registerTailCorpus.map((e) => e.text) }), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
let docs = null, err = null;
if (r.status !== 0) err = (r.stderr || r.error?.message || "failed").toString().split("\n")[0];
else docs = JSON.parse(r.stdout).docs;

const groups = new Map();
const agg = { A: { m: 0, e: 0 }, B: { m: 0, e: 0 }, C: { m: 0, e: 0, err: 0 } };
registerTailCorpus.forEach((entry, i) => {
  const a = score(parseA(entry.text), entry.expectedFacts);
  const b = score(parseB(entry.text), entry.expectedFacts);
  const cAst = docs ? safe(() => fuseSpacyDoc(docs[i])) : null;
  const c = cAst ? score(cAst, entry.expectedFacts) : null;
  if (docs && !cAst) agg.C.err++;
  agg.A.m += a.matched; agg.A.e += a.expected; agg.B.m += b.matched; agg.B.e += b.expected;
  if (c) { agg.C.m += c.matched; agg.C.e += c.expected; }
  const g = groups.get(entry.group) ?? { n: 0, A: 0, Ae: 0, B: 0, Be: 0, C: 0, Ce: 0 };
  g.n++; g.A += a.matched; g.Ae += a.expected; g.B += b.matched; g.Be += b.expected;
  if (c) { g.C += c.matched; g.Ce += c.expected; }
  groups.set(entry.group, g);
});

const pc = (m, e) => (e ? `${Math.round((100 * m) / e)}%` : "—");
console.log("group".padEnd(28), "n".padStart(3), "A".padStart(6), "B".padStart(6), "C".padStart(6));
for (const [k, g] of groups) console.log(k.padEnd(28), String(g.n).padStart(3), pc(g.A, g.Ae).padStart(6), pc(g.B, g.Be).padStart(6), (g.Ce ? pc(g.C, g.Ce) : "—").padStart(6));
console.log("\naggregate (tail, same fact scoring as Codex's run):");
console.log(`A from-scratch          ${agg.A.m}/${agg.A.e}  ${pc(agg.A.m, agg.A.e)}`);
console.log(`B from-scratch + frames ${agg.B.m}/${agg.B.e}  ${pc(agg.B.m, agg.B.e)}`);
if (docs) console.log(`C bridged spaCy fusion  ${agg.C.m}/${agg.C.e}  ${pc(agg.C.m, agg.C.e)}  (${agg.C.err} fusion errors)`);
else console.log(`C bridged spaCy fusion  unavailable (${err})`);
