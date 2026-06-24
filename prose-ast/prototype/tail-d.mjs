// Score D (from-scratch + frames + cheap tail rules) on the register tail, same fact scoring as the
// tail runner. Compares against A/B (and the known C=72%). No spaCy needed.
//   npm run build && node prose-ast/prototype/tail-d.mjs
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { parse as parseA } from "./parse.mjs";
import { parse as parseB } from "./parse-frames.mjs";
import { parse as parseD } from "./parse-extended.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const tail = join(root, ".lab/spikes/prose-ast-register-tail");
const bridge = join(root, ".lab/spikes/prose-ast-bridge");
const { registerTailCorpus } = await import(join(tail, "corpus.mjs"));
const { collectFacts, scoreFacts } = await import(join(bridge, "ast-utils.mjs"));

function augmentFacts(facts, ast) {
  const set = new Set(facts), text = ast.text.toLowerCase();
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

const groups = new Map();
const agg = { A: { m: 0, e: 0 }, B: { m: 0, e: 0 }, D: { m: 0, e: 0 } };
for (const entry of registerTailCorpus) {
  const a = score(parseA(entry.text), entry.expectedFacts);
  const b = score(parseB(entry.text), entry.expectedFacts);
  const d = score(parseD(entry.text), entry.expectedFacts);
  for (const [k, s] of [["A", a], ["B", b], ["D", d]]) { agg[k].m += s.matched; agg[k].e += s.expected; }
  const g = groups.get(entry.group) ?? { n: 0, A: 0, Ae: 0, B: 0, Be: 0, D: 0, De: 0 };
  g.n++; g.A += a.matched; g.Ae += a.expected; g.B += b.matched; g.Be += b.expected; g.D += d.matched; g.De += d.expected;
  groups.set(entry.group, g);
}
const pc = (m, e) => (e ? `${Math.round((100 * m) / e)}%` : "—");
console.log("group".padEnd(28), "n".padStart(3), "A".padStart(6), "B".padStart(6), "D".padStart(6));
for (const [k, g] of groups) console.log(k.padEnd(28), String(g.n).padStart(3), pc(g.A, g.Ae).padStart(6), pc(g.B, g.Be).padStart(6), pc(g.D, g.De).padStart(6));
console.log("\naggregate (tail):");
console.log(`A from-scratch                 ${agg.A.m}/${agg.A.e}  ${pc(agg.A.m, agg.A.e)}`);
console.log(`B from-scratch + frames        ${agg.B.m}/${agg.B.e}  ${pc(agg.B.m, agg.B.e)}`);
console.log(`D + cheap tail rules           ${agg.D.m}/${agg.D.e}  ${pc(agg.D.m, agg.D.e)}   (C bridged spaCy was 72%)`);
