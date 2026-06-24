// Volume test: does the "frames" conclusion hold beyond the 15 curated sentences?
//
// Generates a larger, structurally-varied corpus IN the AAW register (same known verbs, but far more
// variety: nesting depth, multiword/compound nouns, optional determiners, frames, naming, guards,
// polarity). Gold is derived from the GENERATIVE TEMPLATE — never from running a parser — so it isn't
// biased toward A, B, or C. Scores all three against it.
//
//   npm run build && node prose-ast/prototype/volume.mjs [N]
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { parse as parseA } from "./parse.mjs";
import { parse as parseB } from "./parse-frames.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const spike = join(root, ".lab/spikes/prose-ast-bridge");
const N = Number(process.argv[2] ?? 240);

// --- seeded RNG (reproducible) ---
let seed = 1234567;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const maybe = (p = 0.5) => rnd() < p;
const cap = (s) => s[0].toUpperCase() + s.slice(1);

const HEADS = ["zone", "experiment", "objective", "hypothesis", "variant", "filter", "group",
  "budget", "region", "segment", "channel", "campaign", "delivery fee", "target group",
  "price scheme", "participant share", "standard experiment", "vendor filter", "experiment objective"];
const VALUES = ["Zone A", "Conversion", "Lower fee wins", "High", "Control DF", "Variant DF", "AB Test"];
const NUMS = ["1", "2", "20", "10040", "2.5", "100"];
const detStr = () => pick(["", "a ", "the ", ""]);

// build a (possibly nested) field surface: "X", "X of Y", "X of Y of Z"
function field() {
  const depth = maybe(0.45) ? (maybe(0.4) ? 2 : 1) : 0;
  let parts = [pick(HEADS)];
  for (let i = 0; i < depth; i++) parts.push(pick(HEADS));
  return parts.join(" of ");
}

// --- gold assertion helpers (parser-shape-agnostic; only discriminating facts) ---
const E = (at, f = {}) => ({ at, ...f });
const F = (at, where) => ({ at, ...(where ? { where } : {}) });

const TEMPLATES = [
  function simpleImperative() {
    const verb = pick(["open", "choose", "activate", "save"]);
    const d = detStr(), head = pick(HEADS);
    return {
      text: `${cap(verb)} ${d}${head}.`,
      template: "imperative.simple",
      expect: [E("clause", { kind: "ImperativeClause", attrs: { verb, mood: "imperative" } }),
        E("clause/object/head", { text: head })],
      forbid: [],
    };
  },
  function setFrame() {
    const f = field(), v = maybe(0.5) ? pick(VALUES) : pick(NUMS);
    return {
      text: `Set ${f} to "${v}".`,
      template: "imperative.set-frame" + (f.includes(" of ") ? ".nested" : ""),
      expect: [E("clause", { kind: "ImperativeClause", attrs: { verb: "set" } }),
        E("clause/target/object", { value: v })],
      forbid: [F("clause/object/**", { value: v })], // the to-value must NOT live inside the object
    };
  },
  function selectAs() {
    const v = pick(VALUES), d = detStr(), head = pick(HEADS);
    return {
      text: `Select "${v}" as ${d}${head}.`,
      template: "imperative.select-as",
      expect: [E("clause", { kind: "ImperativeClause", attrs: { verb: "select" } }),
        E("clause/object", { value: v }), E("clause/focus", { attrs: { prep: "as" } })],
      forbid: [],
    };
  },
  function createNamed() {
    const d = detStr(), head = pick(HEADS), name = pick(VALUES);
    return {
      text: `Create ${d}${head} named "${name}".`,
      template: "imperative.create-named",
      expect: [E("clause", { kind: "ImperativeClause", attrs: { verb: "create" } }),
        E("clause/object/naming/value", { value: name })],
      forbid: [],
    };
  },
  function addForIncluding() {
    const d = detStr(), head = pick(HEADS), ids = pick(HEADS), id = pick(NUMS);
    return {
      text: `Add ${d}${head} for ${ids} including "${id}".`,
      template: "imperative.add-for",
      expect: [E("clause", { kind: "ImperativeClause", attrs: { verb: "add" } }),
        E("clause/**", { value: id })], // value recoverable somewhere (attachment ruling not tested here)
      forbid: [],
    };
  },
  function guardImperative() {
    const head = pick(HEADS);
    return {
      text: `Add ${head} if needed.`,
      template: "imperative.guard",
      expect: [E("clause", { kind: "ImperativeClause", attrs: { verb: "add" } }),
        E("clause/guard", { attrs: { marker: "if" } })],
      forbid: [],
    };
  },
  function existential() {
    const neg = maybe(0.5), head = pick(HEADS), name = pick(VALUES);
    return {
      text: `There is ${neg ? "no" : "a"} ${head} named "${name}".`,
      template: "existential" + (neg ? ".negative" : ""),
      expect: [E("clause", { kind: "ExistentialClause", attrs: { polarity: neg ? "negative" : "positive" } }),
        E("clause/subject/naming/value", { value: name })],
      forbid: [],
    };
  },
  function declExists() {
    const head = pick(HEADS), name = pick(VALUES);
    return {
      text: `A ${head} named "${name}" exists.`,
      template: "declarative.exists",
      expect: [E("clause", { kind: "DeclarativeClause", attrs: { existence: true } }),
        E("clause/subject/naming/value", { value: name }),
        E("clause/predicate", { kind: "ExistencePredicate" })],
      forbid: [],
    };
  },
  function contains() {
    const head = pick(HEADS), v = pick(VALUES);
    return {
      text: `The ${head} contains "${v}".`,
      template: "declarative.contains",
      expect: [E("clause", { kind: "DeclarativeClause" }),
        E("clause/predicate", { kind: "ContainPredicate" }), E("clause/object", { value: v })],
      forbid: [],
    };
  },
];

const corpus = Array.from({ length: N }, (_, i) => TEMPLATES[i % TEMPLATES.length]());
// shuffle a bit so spaCy batching isn't template-ordered
for (let i = corpus.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [corpus[i], corpus[j]] = [corpus[j], corpus[i]]; }

// --- scoring (gold semantics identical to score.mjs) ---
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
function scoreOne(ast, item) {
  let p = 0, t = 0;
  for (const e of item.expect) { t++; if (resolvePath(ast, e.at).some((n) => matches(n, e))) p++; }
  for (const f of item.forbid) { t++; const s = resolvePath(ast, f.at); if (f.where ? !s.some((n) => matches(n, f.where)) : s.length === 0) p++; }
  return { p, t };
}

// --- C: bridged spaCy fusion over the whole corpus ---
let fuse = null, docs = null, spacyErr = null;
try {
  ({ fuseSpacyDoc: fuse } = await import(join(spike, "fuse-spacy.mjs")));
  const r = spawnSync(join(spike, ".venv/bin/python"), [join(spike, "spacy-sidecar.py"), "en_core_web_sm"],
    { cwd: root, input: JSON.stringify({ sentences: corpus.map((c) => c.text) }), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) spacyErr = (r.stderr || r.error?.message || "failed").toString().split("\n")[0];
  else docs = JSON.parse(r.stdout).docs;
} catch (e) { spacyErr = e.message; }

const safe = (fn) => { try { return fn(); } catch { return null; } };
const agg = { A: { p: 0, t: 0 }, B: { p: 0, t: 0 }, C: { p: 0, t: 0, err: 0 } };
const byTpl = new Map();
corpus.forEach((item, i) => {
  const a = scoreOne(parseA(item.text), item);
  const b = scoreOne(parseB(item.text), item);
  const cAst = docs ? safe(() => fuse(docs[i])) : null;
  const c = cAst ? scoreOne(cAst, item) : null;
  if (docs && !cAst) agg.C.err++;
  agg.A.p += a.p; agg.A.t += a.t; agg.B.p += b.p; agg.B.t += b.t;
  if (c) { agg.C.p += c.p; agg.C.t += c.t; }
  const key = item.template.split(".").slice(0, 2).join(".");
  const row = byTpl.get(key) ?? { n: 0, A: 0, B: 0, C: 0, At: 0, Bt: 0, Ct: 0 };
  row.n++; row.A += a.p; row.At += a.t; row.B += b.p; row.Bt += b.t;
  if (c) { row.C += c.p; row.Ct += c.t; }
  byTpl.set(key, row);
});

const pc = (p, t) => (t ? `${Math.round((100 * p) / t)}%` : "—");
console.log(`corpus: ${corpus.length} generated sentences, ${TEMPLATES.length} templates, template-derived gold\n`);
console.log("by template:");
console.log("template".padEnd(26), "n".padStart(4), "A".padStart(6), "B".padStart(6), "C".padStart(6));
for (const [k, r] of [...byTpl].sort()) console.log(k.padEnd(26), String(r.n).padStart(4), pc(r.A, r.At).padStart(6), pc(r.B, r.Bt).padStart(6), (r.Ct ? pc(r.C, r.Ct) : "—").padStart(6));
console.log("\naggregate (template-derived gold):");
console.log(`A from-scratch          ${agg.A.p}/${agg.A.t}  ${pc(agg.A.p, agg.A.t)}`);
console.log(`B from-scratch + frames ${agg.B.p}/${agg.B.t}  ${pc(agg.B.p, agg.B.t)}`);
if (docs) console.log(`C bridged spaCy fusion  ${agg.C.p}/${agg.C.t}  ${pc(agg.C.p, agg.C.t)}   (${agg.C.err} sentences the fusion threw on)`);
else console.log(`C bridged spaCy fusion  unavailable (${spacyErr})`);
