// PROTOTYPE (throwaway) — variant B: from-scratch parser + verb subcategorization frames.
//
// Identical to parse.mjs EXCEPT: a verb's frame prepositions are kept as VERB arguments (attached at
// the clause), not swallowed into the object noun phrase. `set ⟨x⟩ to ⟨value⟩` and `select ⟨x⟩ as
// ⟨focus⟩` are genuine frames; `add`'s `for` is NOT a frame (it stays a noun modifier — "a vendor
// filter FOR vendor ids"). This isolates "do hand frames fix attachment without spaCy?".

const VERBS = new Map([
  ["open", "open"], ["choose", "choose"], ["create", "create"], ["set", "set"],
  ["select", "select"], ["add", "add"], ["activate", "activate"], ["save", "save"],
]);
const FRAME_PREPS = { set: new Set(["to"]), select: new Set(["as"]) };
const DETERMINERS = new Set(["a", "an", "the", "no"]);
const PREPOSITIONS = new Set(["as", "for", "to", "including", "of", "with", "on", "in", "by", "from"]);
const COPULA = new Set(["is", "are", "was", "were"]);
const NAMING = new Set(["named", "called"]);
const CARDINAL_WORDS = new Set(["one", "two", "three", "four", "five"]);
const EXIST_PRED = new Set(["exists", "exist", "present"]);
const APPEAR_PRED = new Set(["appears", "appear"]);
const CONTAIN_PRED = new Set(["contains", "contain", "includes", "include"]);

function tokenize(src) {
  const tokens = [];
  const re = /"[^"]*"|[A-Za-z][A-Za-z'-]*|\d+(?:\.\d+)?|[.,;:]/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const text = m[0];
    const start = m.index;
    const end = start + text.length;
    let kind = "WORD";
    if (text[0] === '"') kind = "QUOTED";
    else if (/^\d/.test(text)) kind = "NUMBER";
    else if (/^[.,;:]$/.test(text)) kind = "PUNCT";
    tokens.push({ text, start, end, kind, lower: text.toLowerCase() });
  }
  return tokens;
}

function mkNode(kind, opts = {}) {
  return {
    kind, text: opts.text ?? "", span: opts.span ?? null,
    attrs: opts.attrs ?? {}, edges: opts.edges ?? [], diagnostics: opts.diagnostics ?? [],
  };
}
const edge = (rel, node) => ({ rel, node });
const leafSpan = (t) => ({ start: t.start, end: t.end });

export function parse(src) {
  const tokens = tokenize(src).filter((t) => t.kind !== "PUNCT");
  const cur = { i: 0 };
  const peek = (k = 0) => tokens[cur.i + k];
  const eof = () => cur.i >= tokens.length;
  const take = () => tokens[cur.i++];
  const slice = (s, e) => src.slice(s, e);

  const spanOfEdges = (n) => {
    let s = Infinity, e = -Infinity;
    for (const ed of n.edges) if (ed.node.span) { s = Math.min(s, ed.node.span.start); e = Math.max(e, ed.node.span.end); }
    return s === Infinity ? n.span : { start: s, end: e };
  };
  const finish = (n) => { n.span = spanOfEdges(n) ?? n.span; n.text = n.span ? slice(n.span.start, n.span.end) : n.text; return n; };
  const quoted = (q) => mkNode("QuotedValue", { text: q.text, span: leafSpan(q), attrs: { value: q.text.slice(1, -1), quoted: true } });

  const isNounBoundary = (t) =>
    !t || t.kind === "QUOTED" || NAMING.has(t.lower) || PREPOSITIONS.has(t.lower) ||
    COPULA.has(t.lower) || EXIST_PRED.has(t.lower) || APPEAR_PRED.has(t.lower) ||
    CONTAIN_PRED.has(t.lower) || t.lower === "if";

  function parsePP(opts = {}) {
    const p = take();
    const pp = mkNode("PrepositionalPhrase", { attrs: { prep: p.lower } });
    pp.edges.push(edge("head", mkNode("Preposition", { text: p.text, span: leafSpan(p), attrs: { lemma: p.lower } })));
    if (peek() && peek().kind === "QUOTED") pp.edges.push(edge("object", quoted(take())));
    // propagate the verb-frame stop into nested NPs so a deep PP can't re-swallow the verb's argument
    else if (peek() && !isNounBoundary(peek())) pp.edges.push(edge("object", parseNP({ stopPreps: opts.stopPreps })));
    return finish(pp);
  }

  function parseNP(opts = {}) {
    const stop = opts.stopPreps;
    const np = mkNode("NounPhrase");
    if (peek() && DETERMINERS.has(peek().lower)) {
      const d = take();
      np.edges.push(edge("determiner", mkNode("Determiner", { text: d.text, span: leafSpan(d), attrs: { lemma: d.lower, definite: d.lower === "the", negative: d.lower === "no" } })));
      if (d.lower === "no") np.attrs.polarity = "negative";
      if (d.lower === "the") np.attrs.reference = "anaphoric";
    }
    if (peek() && (peek().kind === "NUMBER" || CARDINAL_WORDS.has(peek().lower))) {
      const c = take();
      np.edges.push(edge("cardinal", mkNode("Cardinal", { text: c.text, span: leafSpan(c), attrs: { value: c.text } })));
    }
    const head = [];
    while (peek() && peek().kind === "WORD" && !isNounBoundary(peek())) head.push(take());
    if (head.length) np.edges.push(edge("head", mkNode("Noun", { text: slice(head[0].start, head[head.length - 1].end), span: { start: head[0].start, end: head[head.length - 1].end }, attrs: { lemma: head.map((t) => t.lower).join(" ") } })));
    if (peek() && NAMING.has(peek().lower)) {
      const nm = take();
      const naming = mkNode("NamingModifier", { text: nm.text, span: leafSpan(nm), attrs: { lemma: nm.lower } });
      if (peek() && peek().kind === "QUOTED") naming.edges.push(edge("value", quoted(take())));
      else naming.diagnostics.push({ severity: "warn", message: "naming modifier without a quoted name" });
      np.edges.push(edge("naming", finish(naming)));
    }
    // trailing PPs — but DO NOT absorb a verb-frame preposition (it's the verb's argument)
    while (peek() && PREPOSITIONS.has(peek().lower) && !(stop && stop.has(peek().lower))) np.edges.push(edge("modifier", parsePP({ stopPreps: stop })));
    return finish(np);
  }

  function parseGuard() {
    const ifTok = take();
    const rest = [];
    while (peek()) rest.push(take());
    const end = rest.length ? rest[rest.length - 1].end : ifTok.end;
    return mkNode("Guard", { text: slice(ifTok.start, end), span: { start: ifTok.start, end }, attrs: { marker: "if", condition: rest.map((t) => t.text).join(" ") } });
  }

  function parseImperative() {
    const v = take();
    const verb = VERBS.get(v.lower);
    const frames = FRAME_PREPS[verb] ?? new Set();
    const clause = mkNode("ImperativeClause", { attrs: { mood: "imperative", illocution: "act", verb } });
    clause.edges.push(edge("verb", mkNode("Verb", { text: v.text, span: leafSpan(v), attrs: { lemma: verb } })));
    if (peek() && peek().kind === "QUOTED") clause.edges.push(edge("object", quoted(take())));
    else if (peek() && !PREPOSITIONS.has(peek().lower) && peek().lower !== "if") clause.edges.push(edge("object", parseNP({ stopPreps: frames })));
    if (peek() && peek().kind === "QUOTED") clause.edges.push(edge("value", quoted(take())));
    while (peek() && PREPOSITIONS.has(peek().lower)) {
      const pp = parsePP();
      const rel = pp.attrs.prep === "as" ? "focus" : pp.attrs.prep === "to" ? "target" : "complement";
      clause.edges.push(edge(rel, pp));
    }
    if (peek() && peek().lower === "if") clause.edges.push(edge("guard", parseGuard()));
    return finish(clause);
  }

  function parseExistential() {
    take(); take();
    const clause = mkNode("ExistentialClause", { attrs: { mood: "declarative", illocution: "assert", existence: true } });
    const subj = parseNP();
    clause.attrs.polarity = subj.attrs.polarity === "negative" ? "negative" : "positive";
    clause.edges.push(edge("subject", subj));
    return finish(clause);
  }

  function parseGerundSubject() {
    const g = take();
    const ger = mkNode("GerundClause", { attrs: { form: "gerund", verb: g.lower.replace(/ing$/, "") } });
    ger.edges.push(edge("verb", mkNode("Verb", { text: g.text, span: leafSpan(g), attrs: { lemma: g.lower } })));
    if (peek() && !COPULA.has(peek().lower)) ger.edges.push(edge("object", parseNP()));
    return finish(ger);
  }

  function parseDeclarative() {
    const clause = mkNode("DeclarativeClause", { attrs: { mood: "declarative", illocution: "assert" } });
    const subj = peek() && peek().kind === "WORD" && /ing$/.test(peek().lower) && !DETERMINERS.has(peek().lower) ? parseGerundSubject() : parseNP();
    clause.edges.push(edge("subject", subj));
    if (peek() && COPULA.has(peek().lower)) {
      const cop = take();
      if (peek() && peek().lower === "expected") {
        const exp = take();
        const mod = mkNode("Modality", { span: { start: cop.start, end: exp.end }, attrs: { modality: "expected", lemma: "expected" } });
        if (peek() && peek().lower === "to") { take(); if (peek()) { const vb = take(); mod.attrs.outcome = vb.lower; mod.edges.push(edge("outcome", mkNode("Verb", { text: vb.text, span: leafSpan(vb), attrs: { lemma: vb.lower } }))); } }
        clause.edges.push(edge("modality", finish(mod)));
      } else if (peek() && EXIST_PRED.has(peek().lower)) {
        const p = take(); clause.attrs.existence = true;
        clause.edges.push(edge("predicate", mkNode("ExistencePredicate", { text: slice(cop.start, p.end), span: { start: cop.start, end: p.end }, attrs: { lemma: p.lower, existence: true } })));
      } else clause.diagnostics.push({ severity: "warn", message: "unhandled copular predicate" });
    } else if (peek() && EXIST_PRED.has(peek().lower)) {
      const p = take(); clause.attrs.existence = true;
      clause.edges.push(edge("predicate", mkNode("ExistencePredicate", { text: p.text, span: leafSpan(p), attrs: { lemma: p.lower, existence: true } })));
    } else if (peek() && APPEAR_PRED.has(peek().lower)) {
      const p = take();
      clause.edges.push(edge("predicate", mkNode("AppearPredicate", { text: p.text, span: leafSpan(p), attrs: { lemma: p.lower } })));
    } else if (peek() && CONTAIN_PRED.has(peek().lower)) {
      const p = take();
      clause.edges.push(edge("predicate", mkNode("ContainPredicate", { text: p.text, span: leafSpan(p), attrs: { lemma: p.lower } })));
      if (peek() && peek().kind === "QUOTED") clause.edges.push(edge("object", quoted(take())));
      else if (peek()) clause.edges.push(edge("object", parseNP()));
    } else clause.diagnostics.push({ severity: "warn", message: "unrecognized predicate" });
    return finish(clause);
  }

  const root = mkNode("Statement", { text: src, span: { start: 0, end: src.length } });
  if (eof()) { root.diagnostics.push({ severity: "warn", message: "empty statement" }); return root; }
  const first = peek();
  let clause;
  if (first.lower === "there" && peek(1) && COPULA.has(peek(1).lower)) clause = parseExistential();
  else if (VERBS.has(first.lower)) clause = parseImperative();
  else clause = parseDeclarative();
  root.edges.push(edge("clause", clause));
  if (!eof()) { const rest = []; while (!eof()) rest.push(take()); root.diagnostics.push({ severity: "info", message: `unparsed tail: ${rest.map((t) => t.text).join(" ")}` }); }
  return root;
}
