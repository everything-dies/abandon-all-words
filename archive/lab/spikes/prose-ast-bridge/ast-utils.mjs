export function node(kind, opts = {}) {
  return {
    kind,
    text: opts.text ?? "",
    span: opts.span ?? null,
    attrs: opts.attrs ?? {},
    edges: opts.edges ?? [],
    diagnostics: opts.diagnostics ?? [],
  };
}

export const edge = (rel, child) => ({ rel, node: child });

export function cloneAst(ast) {
  return JSON.parse(JSON.stringify(ast));
}

export function walkAst(ast, visit, path = []) {
  visit(ast, path);
  for (const child of ast.edges ?? []) {
    walkAst(child.node, visit, [...path, child.rel]);
  }
}

export function findNodes(ast, predicate) {
  const found = [];
  walkAst(ast, (n, path) => {
    if (predicate(n, path)) found.push({ node: n, path });
  });
  return found;
}

export function mapAstSpans(ast, mapper) {
  const out = cloneAst(ast);
  walkAst(out, (n) => {
    if (n.span) n.span = mapper(n.span);
  });
  return out;
}

export function collectFacts(ast) {
  const facts = new Set();
  walkAst(ast, (n, path) => {
    const rel = path[path.length - 1] ?? "root";
    facts.add(`kind:${n.kind}`);
    facts.add(`path:${path.join(".") || "root"}>${n.kind}`);
    if (path.length === 1 && rel === "clause") facts.add(`clause:${n.kind}`);
    if (path.length > 0) facts.add(`edge:${rel}>${n.kind}`);

    if (n.kind === "ImperativeClause" && n.attrs.verb) facts.add(`imperative:${n.attrs.verb}`);
    if (n.kind === "DeclarativeClause") facts.add("clause:DeclarativeClause");
    if (n.kind === "ExistentialClause") facts.add("clause:ExistentialClause");
    if (n.kind === "GerundClause" && n.attrs.verb) facts.add(`gerund:${n.attrs.verb}`);
    if (n.kind === "Verb" && n.attrs.lemma) facts.add(`verb:${n.attrs.lemma}`);
    if (n.kind === "Noun" && n.attrs.lemma) addNounFacts(facts, "noun", n.attrs.lemma);
    if (n.kind === "QuotedValue" && n.attrs.value !== undefined)
      facts.add(`quoted:${norm(String(n.attrs.value))}`);
    if (rel && n.kind === "QuotedValue" && n.attrs.value !== undefined) {
      facts.add(`${rel}.quoted:${norm(String(n.attrs.value))}`);
    }
    if (n.kind === "Preposition" && n.attrs.lemma) addPrepFacts(facts, "prep", n.attrs.lemma);
    if (n.kind === "PrepositionalPhrase" && n.attrs.prep) {
      addPrepFacts(facts, "pp", n.attrs.prep);
      if (rel) addPrepFacts(facts, `${rel}.pp`, n.attrs.prep);
    }
    if (n.kind === "Determiner") {
      if (n.attrs.negative) facts.add("determiner:negative");
      if (n.attrs.definite) facts.add("determiner:definite");
    }
    if (n.kind === "Guard" && n.attrs.condition)
      facts.add(`guard:${norm(String(n.attrs.condition))}`);
    if (n.kind === "Modality" && n.attrs.modality) facts.add(`modality:${n.attrs.modality}`);
    if (n.kind === "ExistencePredicate") facts.add("predicate:existence");
    if (n.kind === "AppearPredicate") facts.add("predicate:appear");
    if (n.kind === "ContainPredicate") facts.add("predicate:contain");
    if (n.attrs.polarity === "negative") facts.add("polarity:negative");
    if (n.attrs.reference === "anaphoric") facts.add("reference:anaphoric");
  });

  for (const { node: pp, path } of findNodes(ast, (n) => n.kind === "PrepositionalPhrase")) {
    const rel = path[path.length - 1];
    const prep = pp.attrs.prep;
    const quoted = findNodes(pp, (n) => n.kind === "QuotedValue")[0]?.node.attrs.value;
    const noun = findNodes(pp, (n) => n.kind === "Noun")[0]?.node.attrs.lemma;
    if (prep && rel) addPrepFacts(facts, `${rel}.prep`, prep);
    if (quoted !== undefined && rel) facts.add(`${rel}.quoted:${norm(String(quoted))}`);
    if (noun && rel) addNounFacts(facts, `${rel}.noun`, noun);
  }

  for (const { node: clause } of findNodes(ast, (n) => n.kind === "ImperativeClause")) {
    for (const child of clause.edges) {
      if (child.node.kind === "QuotedValue")
        facts.add(`${child.rel}.quoted:${norm(String(child.node.attrs.value))}`);
      const noun = findNodes(child.node, (n) => n.kind === "Noun")[0]?.node.attrs.lemma;
      if (noun) addNounFacts(facts, `${child.rel}.noun`, noun);
    }
  }

  return [...facts].sort();
}

function addNounFacts(facts, prefix, value) {
  const normalized = norm(value);
  facts.add(`${prefix}:${normalized}`);
  if (normalized.endsWith("s")) facts.add(`${prefix}:${normalized.slice(0, -1)}`);
  else facts.add(`${prefix}:${normalized}s`);
}

function addPrepFacts(facts, prefix, value) {
  const normalized = norm(value);
  facts.add(`${prefix}:${normalized}`);
  if (normalized === "include") facts.add(`${prefix}:including`);
  if (normalized === "including") facts.add(`${prefix}:include`);
}

export function scoreFacts(expectedFacts, actualFacts) {
  const actual = new Set(actualFacts);
  const matched = expectedFacts.filter((fact) => actual.has(fact));
  const missing = expectedFacts.filter((fact) => !actual.has(fact));
  return {
    expected: expectedFacts.length,
    matched: matched.length,
    score: expectedFacts.length === 0 ? 1 : matched.length / expectedFacts.length,
    missing,
  };
}

export function renderScore(score) {
  return `${score.matched}/${score.expected} (${Math.round(score.score * 100)}%)`;
}

export function norm(value) {
  return String(value)
    .toLowerCase()
    .replace(/^["']|["']$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
