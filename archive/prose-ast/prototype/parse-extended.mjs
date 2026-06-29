// PROTOTYPE (throwaway) — variant D: from-scratch + frames + a few cheap TAIL constructions.
//
// Adds, as deterministic rules (no ML, no bridge): conditionals (If/Unless … then …), multi-clause
// segmentation (and / then / sentence-boundary), and value-lists ("a", "b", and "c"). Plus a couple
// of tail verbs. Question it answers: is the register tail a *coverage* problem solvable with cheap
// owned grammar, or does it genuinely need the heavy tier?
//
// Reuses the parse-frames clause logic via parseClause(); the top parse() adds the structural layer.

const VERBS = new Map([
  ["open", "open"], ["choose", "choose"], ["create", "create"], ["set", "set"],
  ["select", "select"], ["add", "add"], ["activate", "activate"], ["save", "save"],
  ["return", "return"], ["remove", "remove"],
]);
const FRAME_PREPS = { set: new Set(["to"]), select: new Set(["as"]), return: new Set(["to"]) };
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
    const text = m[0], start = m.index, end = start + text.length;
    let kind = "WORD";
    if (text[0] === '"') kind = "QUOTED";
    else if (/^\d/.test(text)) kind = "NUMBER";
    else if (/^[.,;:]$/.test(text)) kind = "PUNCT";
    tokens.push({ text, start, end, kind, lower: text.toLowerCase() });
  }
  return tokens;
}
const mk = (kind, o = {}) => ({ kind, text: o.text ?? "", span: o.span ?? null, attrs: o.attrs ?? {}, edges: o.edges ?? [], diagnostics: o.diagnostics ?? [] });
const edge = (rel, node) => ({ rel, node });

// parse a single clause from a text fragment; returns the clause node (frames logic).
function parseClause(src, base = 0) {
  const toks = tokenize(src).filter((t) => t.kind !== "PUNCT");
  const cur = { i: 0 };
  const peek = (k = 0) => toks[cur.i + k];
  const take = () => toks[cur.i++];
  const eof = () => cur.i >= toks.length;
  const sp = (t) => ({ start: base + t.start, end: base + t.end });
  const quoted = (q) => mk("QuotedValue", { text: q.text, span: sp(q), attrs: { value: q.text.slice(1, -1), quoted: true } });
  const isBoundary = (t) => !t || t.kind === "QUOTED" || NAMING.has(t.lower) || PREPOSITIONS.has(t.lower) || COPULA.has(t.lower) || EXIST_PRED.has(t.lower) || APPEAR_PRED.has(t.lower) || CONTAIN_PRED.has(t.lower) || t.lower === "if";

  function parsePP(opts = {}) {
    const p = take();
    const pp = mk("PrepositionalPhrase", { attrs: { prep: p.lower }, edges: [edge("head", mk("Preposition", { text: p.text, span: sp(p), attrs: { lemma: p.lower } }))] });
    if (peek() && peek().kind === "QUOTED") pp.edges.push(edge("object", quoted(take())));
    else if (peek() && !isBoundary(peek())) pp.edges.push(edge("object", parseNP({ stopPreps: opts.stopPreps })));
    return pp;
  }
  function parseNP(opts = {}) {
    const stop = opts.stopPreps, np = mk("NounPhrase");
    if (peek() && DETERMINERS.has(peek().lower)) {
      const d = take();
      np.edges.push(edge("determiner", mk("Determiner", { text: d.text, span: sp(d), attrs: { lemma: d.lower, definite: d.lower === "the", negative: d.lower === "no" } })));
      if (d.lower === "no") np.attrs.polarity = "negative";
      if (d.lower === "the") np.attrs.reference = "anaphoric";
    }
    if (peek() && (peek().kind === "NUMBER" || CARDINAL_WORDS.has(peek().lower))) { const c = take(); np.edges.push(edge("cardinal", mk("Cardinal", { text: c.text, span: sp(c), attrs: { value: c.text } }))); }
    const head = [];
    while (peek() && peek().kind === "WORD" && !isBoundary(peek())) head.push(take());
    if (head.length) np.edges.push(edge("head", mk("Noun", { text: src.slice(head[0].start, head[head.length - 1].end), span: { start: base + head[0].start, end: base + head[head.length - 1].end }, attrs: { lemma: head.map((t) => t.lower).join(" ") } })));
    if (peek() && NAMING.has(peek().lower)) {
      const nm = take(), naming = mk("NamingModifier", { text: nm.text, span: sp(nm), attrs: { lemma: nm.lower } });
      if (peek() && peek().kind === "QUOTED") naming.edges.push(edge("value", quoted(take())));
      np.edges.push(edge("naming", naming));
    }
    while (peek() && PREPOSITIONS.has(peek().lower) && !(stop && stop.has(peek().lower))) np.edges.push(edge("modifier", parsePP({ stopPreps: stop })));
    return np;
  }
  function parseImperative() {
    const v = take(), verb = VERBS.get(v.lower), frames = FRAME_PREPS[verb] ?? new Set();
    const clause = mk("ImperativeClause", { attrs: { mood: "imperative", illocution: "act", verb }, edges: [edge("verb", mk("Verb", { text: v.text, span: sp(v), attrs: { lemma: verb } }))] });
    if (peek() && peek().kind === "QUOTED") clause.edges.push(edge("object", quoted(take())));
    else if (peek() && !PREPOSITIONS.has(peek().lower) && peek().lower !== "if") clause.edges.push(edge("object", parseNP({ stopPreps: frames })));
    if (peek() && peek().kind === "QUOTED") clause.edges.push(edge("value", quoted(take())));
    while (peek() && PREPOSITIONS.has(peek().lower)) {
      const pp = parsePP();
      clause.edges.push(edge(pp.attrs.prep === "as" ? "focus" : pp.attrs.prep === "to" ? "target" : "complement", pp));
    }
    if (peek() && peek().lower === "if") { const ifTok = take(); const rest = []; while (peek()) rest.push(take()); clause.edges.push(edge("guard", mk("Guard", { attrs: { marker: "if", condition: rest.map((t) => t.text).join(" ") } }))); }
    return clause;
  }
  function parseExistential() {
    take(); take();
    const clause = mk("ExistentialClause", { attrs: { mood: "declarative", illocution: "assert", existence: true } });
    const subj = parseNP();
    clause.attrs.polarity = subj.attrs.polarity === "negative" ? "negative" : "positive";
    clause.edges.push(edge("subject", subj));
    return clause;
  }
  function parseDeclarative() {
    const clause = mk("DeclarativeClause", { attrs: { mood: "declarative", illocution: "assert" } });
    const subj = peek() && peek().kind === "WORD" && /ing$/.test(peek().lower) ? (() => { const g = take(); const ger = mk("GerundClause", { attrs: { form: "gerund", verb: g.lower.replace(/ing$/, "") }, edges: [edge("verb", mk("Verb", { text: g.text, span: sp(g), attrs: { lemma: g.lower.replace(/ing$/, "") } }))] }); if (peek() && !COPULA.has(peek().lower)) ger.edges.push(edge("object", parseNP())); return ger; })() : parseNP();
    clause.edges.push(edge("subject", subj));
    if (peek() && COPULA.has(peek().lower)) {
      take();
      if (peek() && EXIST_PRED.has(peek().lower)) { const p = take(); clause.attrs.existence = true; clause.edges.push(edge("predicate", mk("ExistencePredicate", { text: p.text, span: sp(p), attrs: { lemma: p.lower, existence: true } }))); }
    } else if (peek() && EXIST_PRED.has(peek().lower)) { const p = take(); clause.attrs.existence = true; clause.edges.push(edge("predicate", mk("ExistencePredicate", { text: p.text, span: sp(p), attrs: { lemma: p.lower, existence: true } }))); }
    else if (peek() && APPEAR_PRED.has(peek().lower)) { const p = take(); clause.edges.push(edge("predicate", mk("AppearPredicate", { text: p.text, span: sp(p), attrs: { lemma: p.lower } }))); }
    else if (peek() && CONTAIN_PRED.has(peek().lower)) { const p = take(); clause.edges.push(edge("predicate", mk("ContainPredicate", { text: p.text, span: sp(p), attrs: { lemma: p.lower } }))); if (peek() && peek().kind === "QUOTED") clause.edges.push(edge("object", quoted(take()))); else if (peek()) clause.edges.push(edge("object", parseNP())); }
    return clause;
  }
  if (eof()) return mk("DeclarativeClause", { diagnostics: [{ severity: "warn", message: "empty" }] });
  const first = peek();
  if (first.lower === "there" && peek(1) && COPULA.has(peek(1).lower)) return parseExistential();
  if (VERBS.has(first.lower)) return parseImperative();
  return parseDeclarative();
}

// capture EVERY quoted value present in the text as a value node (value-list support)
function valueListPass(clause, src, base) {
  const present = new Set();
  const walk = (n) => { if (n.kind === "QuotedValue") present.add(n.attrs.value); for (const e of n.edges) walk(e.node); };
  walk(clause);
  const re = /"([^"]*)"/g; let m;
  while ((m = re.exec(src)) !== null) {
    if (!present.has(m[1])) {
      present.add(m[1]);
      clause.edges.push(edge("value", mk("QuotedValue", { text: m[0], span: { start: base + m.index, end: base + m.index + m[0].length }, attrs: { value: m[1], quoted: true } })));
    }
  }
  return clause;
}

export function parse(src) {
  const root = mk("Statement", { text: src, span: { start: 0, end: src.length } });
  const trimmed = src.replace(/\.$/, "").trim();

  // conditionals: "If A, then B" | "Unless A, B"
  const cond = /^(if|unless)\s+(.+?),?\s+(?:then\s+)?(.+)$/i.exec(trimmed);
  if (cond) {
    const clause = mk("ConditionalClause", { attrs: { mood: "imperative", marker: cond[1].toLowerCase() } });
    clause.edges.push(edge("antecedent", valueListPass(parseClause(cond[2]), cond[2], 0)));
    clause.edges.push(edge("consequent", valueListPass(parseClause(cond[3]), cond[3], 0)));
    root.edges.push(edge("clause", clause));
    return root;
  }

  // multi-clause: split on ". " (sentence) | ", then " | " and <known-verb>"
  const segments = splitClauses(trimmed);
  if (segments.length > 1) {
    for (const seg of segments) root.edges.push(edge("clause", valueListPass(parseClause(seg.trim()), seg.trim(), 0)));
    return root;
  }

  root.edges.push(edge("clause", valueListPass(parseClause(trimmed), trimmed, 0)));
  return root;
}

function splitClauses(text) {
  // sentence boundary, then-coordination, and-coordination before a known verb
  let parts = [text];
  const split = (arr, re) => arr.flatMap((s) => s.split(re));
  parts = split(parts, /\.\s+(?=[A-Z])/);
  parts = split(parts, /,\s+then\s+/i);
  parts = split(parts, / and (?=(?:open|choose|create|set|select|add|activate|save|return|remove)\b)/i);
  return parts.map((p) => p.trim()).filter(Boolean);
}
