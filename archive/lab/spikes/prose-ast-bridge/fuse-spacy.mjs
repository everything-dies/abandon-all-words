import { edge, node } from "./ast-utils.mjs";

const IMPERATIVE_VERBS = new Set([
  "open",
  "choose",
  "create",
  "set",
  "select",
  "add",
  "activate",
  "save",
]);
const EXISTENCE = new Set(["exist", "exists", "present", "be"]);
const APPEAR = new Set(["appear", "appears"]);
const CONTAIN = new Set(["contain", "contains", "include", "includes"]);

export function fuseSpacyDoc(doc) {
  const ctx = makeContext(doc);
  const firstWord = ctx.tokens.find((t) => t.pos !== "PUNCT");
  const root = ctx.tokens.find((t) => t.dep === "ROOT") ?? firstWord;
  const statement = node("Statement", { text: doc.text, span: { start: 0, end: doc.text.length } });

  let clause;
  if (firstWord?.text?.toLowerCase() === "there") {
    clause = existentialClause(ctx, root);
  } else if (firstWord && IMPERATIVE_VERBS.has(firstWord.text.toLowerCase())) {
    clause = imperativeClause(ctx, firstWord);
  } else {
    clause = declarativeClause(ctx, root);
  }

  statement.edges.push(edge("clause", finish(ctx, clause)));
  return statement;
}

function imperativeClause(ctx, verbTok) {
  const lemma = verbTok.lemma.toLowerCase();
  const clause = node("ImperativeClause", {
    attrs: { mood: "imperative", illocution: "act", verb: lemma },
    edges: [edge("verb", verbNode(ctx, verbTok))],
  });

  const quoteAfterVerb = nextQuote(ctx, verbTok.end);
  const objectHead = directObject(ctx, verbTok);
  const surfaceObject = surfaceObjectAfterVerb(ctx, verbTok, lemma);
  if (surfaceObject) {
    clause.edges.push(edge("object", surfaceObject));
  } else if (quoteAfterVerb && (!objectHead || quoteAfterVerb.start < objectHead.start)) {
    clause.edges.push(edge("object", quotedNode(ctx, quoteAfterVerb)));
  } else if (objectHead) {
    clause.edges.push(edge("object", nounPhrase(ctx, objectHead, { governingVerb: lemma })));
  } else {
    const phrase = barePhraseAfter(ctx, verbTok, {
      stopAtQuote: true,
      stopAtPrep: true,
      stopAtIf: true,
    });
    if (phrase) clause.edges.push(edge("object", phrase));
  }

  const objectEnd = spanEnd(clause.edges.find((e) => e.rel === "object")?.node);
  const valueQuote = nextQuote(ctx, Math.max(verbTok.end, objectEnd ?? verbTok.end));
  if (valueQuote && !isCoveredByEdge(clause, valueQuote))
    clause.edges.push(edge("value", quotedNode(ctx, valueQuote)));

  for (const prepTok of verbLevelPreps(ctx, verbTok, objectEnd)) {
    const pp = prepositionalPhrase(ctx, prepTok);
    const rel = pp.attrs.prep === "as" ? "focus" : pp.attrs.prep === "to" ? "target" : "complement";
    clause.edges.push(edge(rel, pp));
  }

  const guard = guardNode(ctx);
  if (guard) clause.edges.push(edge("guard", guard));

  return finish(ctx, clause);
}

function declarativeClause(ctx, root) {
  if (root?.lemma?.toLowerCase() === "expect") return expectedClause(ctx, root);

  const clause = node("DeclarativeClause", {
    attrs: { mood: "declarative", illocution: "assert" },
  });
  const subjectHead = subjectOf(ctx, root) ?? firstNoun(ctx);
  if (subjectHead) clause.edges.push(edge("subject", nounPhrase(ctx, subjectHead)));

  const lemma = root?.lemma?.toLowerCase();
  if (EXISTENCE.has(lemma)) {
    clause.attrs.existence = true;
    clause.edges.push(
      edge("predicate", predicateNode(ctx, "ExistencePredicate", root, { existence: true })),
    );
  } else if (APPEAR.has(lemma)) {
    clause.edges.push(edge("predicate", predicateNode(ctx, "AppearPredicate", root)));
  } else if (CONTAIN.has(lemma)) {
    clause.edges.push(edge("predicate", predicateNode(ctx, "ContainPredicate", root)));
    const quote = nextQuote(ctx, root.end);
    if (quote) clause.edges.push(edge("object", quotedNode(ctx, quote)));
    else {
      const objectHead = directObject(ctx, root);
      if (objectHead) clause.edges.push(edge("object", nounPhrase(ctx, objectHead)));
    }
  } else {
    clause.diagnostics.push({
      severity: "warn",
      message: `unrecognized declarative root: ${root?.text ?? "<none>"}`,
    });
  }
  return finish(ctx, clause);
}

function expectedClause(ctx, root) {
  const clause = node("DeclarativeClause", {
    attrs: { mood: "declarative", illocution: "assert" },
  });
  const subjectHead = subjectOf(ctx, root) ?? ctx.tokens.find((t) => /ing$/i.test(t.text));
  if (subjectHead) {
    const gerund = node("GerundClause", {
      attrs: { form: "gerund", verb: gerundLemma(subjectHead) },
      edges: [edge("verb", verbNode(ctx, subjectHead))],
    });
    const objectHead =
      directObject(ctx, subjectHead) ??
      ctx.children(subjectHead).find((t) => t.dep === "compound" || t.dep === "dobj");
    if (objectHead) gerund.edges.push(edge("object", nounPhrase(ctx, objectHead)));
    clause.edges.push(edge("subject", finish(ctx, gerund)));
  }

  const modality = node("Modality", { attrs: { modality: "expected", lemma: "expected" } });
  const outcome =
    ctx.children(root).find((t) => ["xcomp", "advcl", "ccomp"].includes(t.dep)) ??
    ctx.tokens.find((t) => t.lemma?.toLowerCase() === "succeed");
  if (outcome) {
    modality.attrs.outcome = outcome.lemma.toLowerCase();
    modality.edges.push(edge("outcome", verbNode(ctx, outcome)));
  }
  clause.edges.push(edge("modality", finish(ctx, modality)));
  return finish(ctx, clause);
}

function existentialClause(ctx, root) {
  const clause = node("ExistentialClause", {
    attrs: { mood: "declarative", illocution: "assert", existence: true },
  });
  const subjectHead =
    ctx.children(root).find((t) => ["attr", "nsubj", "nsubjpass"].includes(t.dep)) ??
    firstNoun(ctx);
  if (subjectHead) {
    const subject = nounPhrase(ctx, subjectHead);
    if (subject.attrs.polarity === "negative") clause.attrs.polarity = "negative";
    clause.edges.push(edge("subject", subject));
  }
  return finish(ctx, clause);
}

function nounPhrase(ctx, head, opts = {}) {
  const headTokens = compactNounTokens(ctx, head);
  const span = tokenSpan(headTokens);
  const lemma = headTokens
    .filter((t) => !["DET", "PUNCT"].includes(t.pos) && t.dep !== "det")
    .map((t) => t.lemma?.toLowerCase() || t.text.toLowerCase())
    .join(" ");
  const np = node("NounPhrase", {
    text: ctx.text.slice(span.start, span.end),
    span,
    attrs: {},
    edges: [],
  });

  const det = ctx.children(head).find((t) => t.dep === "det" || t.dep === "neg");
  if (det) {
    const lower = det.text.toLowerCase();
    if (lower === "no") np.attrs.polarity = "negative";
    if (lower === "the") np.attrs.reference = "anaphoric";
    np.edges.push(
      edge(
        "determiner",
        node("Determiner", {
          text: det.text,
          span: tokenSpan([det]),
          attrs: { lemma: lower, definite: lower === "the", negative: lower === "no" },
        }),
      ),
    );
  }

  np.edges.push(
    edge(
      "head",
      node("Noun", {
        text: ctx.text.slice(span.start, span.end),
        span,
        attrs: { lemma: lemma || head.lemma?.toLowerCase() || head.text.toLowerCase() },
      }),
    ),
  );

  const naming = namingModifier(ctx, head);
  if (naming) np.edges.push(edge("naming", naming));

  for (const prepTok of ctx.children(head).filter((t) => t.dep === "prep")) {
    if (opts.governingVerb === "set" && prepTok.lemma.toLowerCase() === "to") continue;
    np.edges.push(edge("modifier", prepositionalPhrase(ctx, prepTok)));
  }

  const including = ctx.tokens.find(
    (t) => t.lemma.toLowerCase() === "include" && t.start > head.end,
  );
  if (including && opts.allowTrailingIncluding)
    np.edges.push(edge("modifier", prepositionalPhrase(ctx, including)));

  return finish(ctx, np);
}

function prepositionalPhrase(ctx, prepTok) {
  const prepLemma = prepTok.lemma.toLowerCase();
  const pp = node("PrepositionalPhrase", {
    attrs: { prep: prepLemma },
    edges: [
      edge(
        "head",
        node("Preposition", {
          text: prepTok.text,
          span: tokenSpan([prepTok]),
          attrs: { lemma: prepLemma },
        }),
      ),
    ],
  });

  const quote = nextQuote(ctx, prepTok.end);
  const objectHead = ctx
    .children(prepTok)
    .find((t) => ["pobj", "pcomp", "obj", "dobj"].includes(t.dep));
  if (quote && (!objectHead || quote.start <= objectHead.start)) {
    pp.edges.push(edge("object", quotedNode(ctx, quote)));
  } else if (objectHead) {
    pp.edges.push(
      edge("object", nounPhrase(ctx, objectHead, { allowTrailingIncluding: prepLemma === "for" })),
    );
  } else if (quote) {
    pp.edges.push(edge("object", quotedNode(ctx, quote)));
  } else {
    pp.diagnostics.push({
      severity: "warn",
      message: `preposition "${prepTok.text}" without object`,
    });
  }
  return finish(ctx, pp);
}

function namingModifier(ctx, head) {
  const named = ctx
    .children(head)
    .find(
      (t) => ["acl", "amod"].includes(t.dep) && ["name", "call"].includes(t.lemma.toLowerCase()),
    );
  if (!named) return null;
  const naming = node("NamingModifier", {
    text: named.text,
    span: tokenSpan([named]),
    attrs: { lemma: named.lemma.toLowerCase() },
  });
  const quote = nextQuote(ctx, named.end);
  if (quote) naming.edges.push(edge("value", quotedNode(ctx, quote)));
  else
    naming.diagnostics.push({ severity: "warn", message: "naming modifier without quoted value" });
  return finish(ctx, naming);
}

function guardNode(ctx) {
  const ifTok = ctx.tokens.find((t) => t.text.toLowerCase() === "if");
  if (!ifTok) return null;
  const tail = ctx.tokens.filter((t) => t.start >= ifTok.start && t.pos !== "PUNCT");
  const span = tokenSpan(tail);
  return node("Guard", {
    text: ctx.text.slice(span.start, span.end),
    span,
    attrs: {
      marker: "if",
      condition: tail
        .slice(1)
        .map((t) => t.text)
        .join(" "),
    },
  });
}

function verbLevelPreps(ctx, verbTok, objectEnd) {
  const verbLemma = verbTok.lemma.toLowerCase();
  const direct = ctx.children(verbTok).filter((t) => {
    if (t.dep !== "prep") return false;
    if (verbLemma === "add" && t.lemma.toLowerCase() === "include") return false;
    return true;
  });
  const frameRecovered = [];

  if (verbLemma === "set") {
    frameRecovered.push(
      ...ctx.tokens.filter(
        (t) => t.lemma.toLowerCase() === "to" && t.start > (objectEnd ?? verbTok.end),
      ),
    );
  }
  if (verbLemma === "select") {
    frameRecovered.push(
      ...ctx.tokens.filter((t) => t.lemma.toLowerCase() === "as" && t.start > verbTok.end),
    );
  }
  if (verbLemma === "add") {
    frameRecovered.push(
      ...ctx.tokens.filter(
        (t) => t.lemma.toLowerCase() === "for" && t.start > (objectEnd ?? verbTok.end),
      ),
    );
  }

  return uniqueBy([...direct, ...frameRecovered], (t) => t.i).sort((a, b) => a.start - b.start);
}

function directObject(ctx, head) {
  return ctx
    .children(head)
    .filter((t) => ["dobj", "obj", "attr", "oprd", "nsubjpass"].includes(t.dep))
    .sort((a, b) => a.start - b.start)[0];
}

function subjectOf(ctx, head) {
  return ctx
    .children(head)
    .filter((t) => ["nsubj", "nsubjpass", "csubj"].includes(t.dep))
    .sort((a, b) => a.start - b.start)[0];
}

function firstNoun(ctx) {
  return ctx.tokens.find((t) => ["NOUN", "PROPN", "PRON"].includes(t.pos));
}

function compactNounTokens(ctx, head) {
  const left = ctx
    .children(head)
    .filter((t) => ["compound", "amod", "nummod", "poss"].includes(t.dep));
  const toks = [...left, head].sort((a, b) => a.start - b.start);
  return contiguousAroundHead(ctx, toks, head);
}

function contiguousAroundHead(ctx, toks, head) {
  const min = Math.min(...toks.map((t) => t.start));
  const max = Math.max(...toks.map((t) => t.end));
  return ctx.tokens.filter((t) => t.start >= min && t.end <= max && t.pos !== "PUNCT");
}

function barePhraseAfter(ctx, token, opts = {}) {
  const toks = [];
  for (const t of ctx.tokens) {
    if (t.start <= token.end || t.pos === "PUNCT") continue;
    if (opts.stopAtIf && t.text.toLowerCase() === "if") break;
    if (
      opts.stopAtQuote &&
      ctx.quoteSpans.some((q) => q.start === t.start || (t.start > q.start && t.end < q.end))
    )
      break;
    if (opts.stopAtPrep && t.pos === "ADP") break;
    toks.push(t);
  }
  if (toks.length === 0) return null;
  return nounPhrase(ctx, toks[toks.length - 1]);
}

function surfaceObjectAfterVerb(ctx, verbTok, verbLemma) {
  const stop = firstStopAfterVerb(ctx, verbTok, verbLemma);
  const toks = ctx.tokens.filter(
    (t) => t.start >= verbTok.end && t.end <= stop && t.pos !== "PUNCT",
  );
  if (toks.length === 0) return null;
  if (toks.some((t) => ["name", "call"].includes(t.lemma.toLowerCase()))) return null;
  return nounPhraseFromSurfaceTokens(ctx, toks);
}

function firstStopAfterVerb(ctx, verbTok, verbLemma) {
  const stops = [];
  for (const t of ctx.tokens) {
    if (t.start <= verbTok.end) continue;
    const lower = t.text.toLowerCase();
    const lemma = t.lemma.toLowerCase();
    if (lower === "if") stops.push(t.start);
    if (verbLemma === "set" && lemma === "to") stops.push(t.start);
    if (verbLemma === "select" && lemma === "as") stops.push(t.start);
    if (verbLemma === "add" && ["for", "include"].includes(lemma)) stops.push(t.start);
  }
  for (const quote of ctx.quoteSpans) {
    if (quote.start > verbTok.end) stops.push(quote.start);
  }
  return stops.length ? Math.min(...stops) : ctx.text.length;
}

function nounPhraseFromSurfaceTokens(ctx, toks) {
  const usable = toks.filter((t) => t.pos !== "PUNCT");
  const span = tokenSpan(usable);
  const np = node("NounPhrase", {
    text: ctx.text.slice(span.start, span.end),
    span,
    attrs: {},
    edges: [],
  });
  const first = usable[0];
  let content = usable;

  if (first && ["a", "an", "the", "no"].includes(first.text.toLowerCase())) {
    const lower = first.text.toLowerCase();
    if (lower === "no") np.attrs.polarity = "negative";
    if (lower === "the") np.attrs.reference = "anaphoric";
    np.edges.push(
      edge(
        "determiner",
        node("Determiner", {
          text: first.text,
          span: tokenSpan([first]),
          attrs: { lemma: lower, definite: lower === "the", negative: lower === "no" },
        }),
      ),
    );
    content = usable.slice(1);
  }

  const prepIndex = content.findIndex((t) => t.pos === "ADP");
  const headTokens = prepIndex === -1 ? content : content.slice(0, prepIndex);
  if (headTokens.length > 0) {
    np.edges.push(
      edge(
        "head",
        node("Noun", {
          text: ctx.text.slice(headTokens[0].start, headTokens[headTokens.length - 1].end),
          span: tokenSpan(headTokens),
          attrs: { lemma: headTokens.map((t) => t.lemma.toLowerCase()).join(" ") },
        }),
      ),
    );
  }

  if (prepIndex !== -1) {
    const prepTok = content[prepIndex];
    const objectTokens = content.slice(prepIndex + 1);
    if (objectTokens.length > 0) {
      const pp = node("PrepositionalPhrase", {
        attrs: { prep: prepTok.lemma.toLowerCase() },
        edges: [
          edge(
            "head",
            node("Preposition", {
              text: prepTok.text,
              span: tokenSpan([prepTok]),
              attrs: { lemma: prepTok.lemma.toLowerCase() },
            }),
          ),
          edge("object", nounPhraseFromSurfaceTokens(ctx, objectTokens)),
        ],
      });
      np.edges.push(edge("modifier", finish(ctx, pp)));
    }
  }

  return finish(ctx, np);
}

function quotedNode(ctx, quote) {
  return node("QuotedValue", {
    text: ctx.text.slice(quote.start, quote.end),
    span: quote,
    attrs: { value: ctx.text.slice(quote.start + 1, quote.end - 1), quoted: true },
  });
}

function verbNode(ctx, tok) {
  return node("Verb", {
    text: tok.text,
    span: tokenSpan([tok]),
    attrs: { lemma: gerundLemma(tok) },
  });
}

function predicateNode(ctx, kind, tok, attrs = {}) {
  return node(kind, {
    text: tok.text,
    span: tokenSpan([tok]),
    attrs: { lemma: tok.lemma.toLowerCase(), ...attrs },
  });
}

function nextQuote(ctx, after) {
  return ctx.quoteSpans.find((q) => q.start >= after);
}

function makeContext(doc) {
  const tokens = doc.tokens.filter((t) => t.text.trim().length > 0);
  const byId = new Map(tokens.map((t) => [t.i, t]));
  const quoteSpans = [];
  const re = /"[^"]*"/g;
  let match;
  while ((match = re.exec(doc.text)) !== null)
    quoteSpans.push({ start: match.index, end: match.index + match[0].length });

  return {
    text: doc.text,
    tokens,
    byId,
    quoteSpans,
    children(parent) {
      return tokens.filter((t) => t.head === parent.i && t.i !== parent.i);
    },
  };
}

function tokenSpan(tokens) {
  const usable = tokens.filter(Boolean);
  return {
    start: Math.min(...usable.map((t) => t.start)),
    end: Math.max(...usable.map((t) => t.end)),
  };
}

function finish(ctx, n) {
  const spans = [];
  if (n.span) spans.push(n.span);
  for (const child of n.edges ?? []) {
    if (child.node.span) spans.push(child.node.span);
  }
  if (spans.length > 0) {
    n.span = {
      start: Math.min(...spans.map((s) => s.start)),
      end: Math.max(...spans.map((s) => s.end)),
    };
    n.text = ctx.text.slice(n.span.start, n.span.end);
  }
  return n;
}

function spanEnd(node) {
  return node?.span?.end ?? null;
}

function isCoveredByEdge(clause, span) {
  return clause.edges.some(
    (e) => e.node.span && e.node.span.start <= span.start && e.node.span.end >= span.end,
  );
}

function uniqueBy(values, key) {
  const seen = new Set();
  return values.filter((value) => {
    const k = key(value);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function gerundLemma(tok) {
  const lemma = tok.lemma?.toLowerCase();
  if (lemma && lemma !== tok.text.toLowerCase()) return lemma;
  return tok.text.toLowerCase().replace(/ing$/, "e").replace(/ee$/, "e");
}
