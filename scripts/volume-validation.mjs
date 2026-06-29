#!/usr/bin/env node
import { availableParallelism } from "node:os";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { performance } from "node:perf_hooks";

import {
  fromRawLinguisticsDocument,
  fromRawLinguisticsStore,
  nodeKinds,
} from "../packages/prose-ast/dist/src/v1/index.js";
import {
  phraseKind,
  phraseLevel,
  roleFromDeprel,
  tokenKind,
} from "../packages/prose-ast/dist/src/v1/kinds.js";
import { runRawLinguisticsPool } from "../packages/cli/dist/src/linguistics/pool.js";
import { defaultRawLinguisticsTool } from "../packages/cli/dist/src/linguistics/tool.js";

const repoRoot = resolve(new URL("..", import.meta.url).pathname);
const volumeConfig = volumeConfigFromArgs(process.argv.slice(2));
const gumRoot = process.env.AAW_GUM_ROOT ?? "/private/tmp/gum";
const goldDir = join(repoRoot, "prose-ast/04-any-english/gold");
const outFile = join(repoRoot, "prose-ast/04-any-english/results/volume-validation.json");
const targetPerGenre = Number.parseInt(process.env.AAW_VOLUME_GUM_PER_GENRE ?? "128", 10);
const concurrency = Number.parseInt(
  process.env.AAW_VOLUME_CONCURRENCY ?? String(availableParallelism()),
  10,
);
const queueLimit = Number.parseInt(process.env.AAW_VOLUME_QUEUE_LIMIT ?? "4096", 10);
const reuseGum = process.env.AAW_VOLUME_REUSE_GUM === "1";
const reuseCorpus =
  process.env.AAW_VOLUME_REUSE_CORPUS === "1" || process.env.AAW_VOLUME_REUSE_DPS === "1";
const corpusRoots = volumeConfig.corpusRoots;

const rawTool = volumeRawTool();
const topLimit = 20;
const unescapePtb = new Map([
  ["-LRB-", "("],
  ["-RRB-", ")"],
  ["-LCB-", "{"],
  ["-RCB-", "}"],
  ["-LSB-", "["],
  ["-RSB-", "]"],
  ["``", '"'],
  ["''", '"'],
]);

const deprelConventionFamilies = [
  {
    name: "legacy-object-label",
    rationale: "UD object relation naming: older Stanford-style dobj is equivalent to UD obj.",
    members: ["dobj", "obj"],
  },
  {
    name: "nominal-oblique-analysis",
    rationale:
      "UD nominal dependents headed through adposition/case alternate between nmod and obl.",
    members: ["nmod", "obl"],
  },
];
const borderlineDeprelConventionFamilies = [
  {
    members: ["acl", "advcl"],
    name: "clausal-modifier-attachment",
    rationale:
      "UD relative/adverbial clause boundaries are a known annotation-choice edge; keep as substance, but report separately from pure attachment error.",
  },
  {
    members: ["amod", "compound"],
    name: "nominal-modifier-analysis",
    rationale:
      "UD compound versus adjectival modifier is lexicalized and annotation-sensitive; keep conservative buckets, but report as borderline convention.",
  },
  {
    members: ["flat", "nummod"],
    name: "flat-numeric-expression-analysis",
    rationale:
      "Names, measurements, and numeric expressions can alternate between flat and numeric modifier analyses across treebanks/tools.",
  },
];

const fallbackKinds = new Set(["Other", "Phrase", "Symbol"]);
const expectedStoreKinds = [
  ...nodeKinds,
  "Blockquote",
  "CodeBlock",
  "FootnoteDefinition",
  "Heading",
  "HtmlBlock",
  "Link",
  "LinkDefinition",
  "List",
  "ListItem",
  "Paragraph",
  "Section",
  "Table",
  "TableCell",
  "TableRow",
  "ThematicBreak",
].sort();

function volumeConfigFromArgs(argv) {
  const corpusRoots = [...corpusRootsFromEnv()];
  let corpusLabel = process.env.AAW_VOLUME_CORPUS_LABEL ?? "corpus";

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === "--corpus-root") {
      const value = argv[index + 1];

      if (value === undefined || value.startsWith("--")) {
        throw new Error("--corpus-root requires a path value");
      }

      corpusRoots.push(value);
      index += 1;
      continue;
    }

    if (arg?.startsWith("--corpus-root=")) {
      corpusRoots.push(arg.slice("--corpus-root=".length));
      continue;
    }

    if (arg === "--corpus-label") {
      const value = argv[index + 1];

      if (value === undefined || value.startsWith("--")) {
        throw new Error("--corpus-label requires a value");
      }

      corpusLabel = value;
      index += 1;
      continue;
    }

    if (arg?.startsWith("--corpus-label=")) {
      corpusLabel = arg.slice("--corpus-label=".length);
      continue;
    }

    throw new Error(`Unknown argument: ${String(arg)}`);
  }

  if (corpusRoots.length === 0) {
    throw new Error(
      "Provide at least one corpus root with --corpus-root <path> or AAW_VOLUME_CORPUS_ROOTS.",
    );
  }

  return {
    corpusLabel,
    corpusRoots: corpusRoots.map((path) => resolve(repoRoot, path)),
  };
}

function corpusRootsFromEnv() {
  const value = process.env.AAW_VOLUME_CORPUS_ROOTS;

  return value === undefined
    ? []
    : value
        .split(/[\n,]+/u)
        .map((item) => item.trim())
        .filter(Boolean);
}

async function main() {
  const gum = reuseGum ? await previousGumReport() : await evaluateGumFresh();
  const dps = reuseCorpus ? await previousCorpusReport() : await evaluateCorpusFresh();
  const report = {
    schemaVersion: "aaw/volume-validation/v0",
    source: {
      gumRoot,
      goldDir: relative(repoRoot, goldDir),
      dpsRoots: corpusRoots.map((path) => relative(repoRoot, path)),
    },
    concurrency,
    gum,
    dps,
    a4: {
      byteIdenticalTwice:
        gum.determinism.byteIdentical &&
        dps.determinism.byteIdentical &&
        dps.imperativeProbe.goldKnown.determinism.byteIdentical,
      throughput: dps.throughput,
    },
    goldBlind: {
      engineReceivesGold: false,
      evaluatorOnlyGoldConsumer: true,
      negativeControlCanary: {
        source: "packages/cli/test/parse.test.ts",
        expectation: "corrupted engine output yields confidentWrong > 0",
        verifiedBy: "pnpm run check",
      },
    },
  };

  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, stableJson(report));
  process.stdout.write(`${stableJson(summary(report))}\n`);
}

async function evaluateGumFresh() {
  const heldOut = await heldOutGumSample();
  const gumJobs = heldOut.records.map(gumJob);
  const gumFirst = await timedRawRun({ jobs: gumJobs, label: "gum-first" });
  const gumSecond = await timedRawRun({ jobs: gumJobs, label: "gum-second" });
  return evaluateGum({
    first: gumFirst,
    heldOut,
    second: gumSecond,
  });
}

async function previousGumReport() {
  if (!existsSync(outFile)) {
    throw new Error("AAW_VOLUME_REUSE_GUM=1 requires an existing volume-validation.json");
  }

  return JSON.parse(await readFile(outFile, "utf8")).gum;
}

async function evaluateCorpusFresh() {
  const imperativeGold = await a1ImperativeGold();
  const imperativeGoldFirst = await timedRawRun({
    jobs: imperativeGold.records.map(goldSentenceJob),
    label: "a1-imperative-first",
  });
  const imperativeGoldSecond = await timedRawRun({
    jobs: imperativeGold.records.map(goldSentenceJob),
    label: "a1-imperative-second",
  });
  const corpusFiles = await corpusMarkdownFiles();
  const corpusJobs = await Promise.all(corpusFiles.map(corpusJob));
  const corpusFirst = await timedRawRun({
    jobs: corpusJobs,
    label: `${volumeConfig.corpusLabel}-first`,
  });
  const corpusSecond = await timedRawRun({
    jobs: corpusJobs,
    label: `${volumeConfig.corpusLabel}-second`,
  });

  return evaluateCorpus({
    files: corpusFiles,
    first: corpusFirst,
    imperativeGold: evaluateGoldKnownImperatives({
      first: imperativeGoldFirst,
      records: imperativeGold.records,
      second: imperativeGoldSecond,
    }),
    second: corpusSecond,
  });
}

async function previousCorpusReport() {
  if (!existsSync(outFile)) {
    throw new Error(
      "AAW_VOLUME_REUSE_CORPUS=1 or AAW_VOLUME_REUSE_DPS=1 requires an existing volume-validation.json",
    );
  }

  const previous = JSON.parse(await readFile(outFile, "utf8")).dps;
  const expectedRoots = corpusRoots.map((path) => relative(repoRoot, path));
  const previousRoots = previous?.corpus?.roots ?? [];

  if (stableJson(previousRoots) !== stableJson(expectedRoots)) {
    throw new Error(
      "Refusing to reuse corpus report: configured corpus roots do not match volume-validation.json",
    );
  }

  return corpusWithDerivedLexicalAmbiguity(previous);
}

async function timedRawRun(input) {
  const startedAt = performance.now();
  const outputs = await runRawLinguisticsPool({
    concurrency,
    jobs: input.jobs,
    queueLimit,
    tool: rawTool,
  });
  const elapsedMs = performance.now() - startedAt;

  return {
    elapsedMs,
    hash: sha256(stableJson(outputs.map((output) => output.output))),
    label: input.label,
    outputs,
  };
}

async function heldOutGumSample() {
  const excluded = await existingGoldIds();
  const all = await gumRecords();
  const candidates = all.filter((record) => !excluded.has(record.sentId));
  const byGenre = groupBy(candidates, (record) => record.genre);
  const records = Object.entries(byGenre)
    .sort(([left], [right]) => left.localeCompare(right))
    .flatMap(([_, recordsForGenre]) => evenSample(recordsForGenre, targetPerGenre));

  return {
    excludedGoldSentenceIds: excluded.size,
    records,
    sample: {
      genres: Object.fromEntries(
        Object.entries(groupBy(records, (record) => record.genre))
          .sort(([left], [right]) => left.localeCompare(right))
          .map(([genre, items]) => [genre, items.length]),
      ),
      targetPerGenre,
      totalSentences: records.length,
    },
    sourceRecords: all.length,
  };
}

async function existingGoldIds() {
  const files = ["a1-hybrid.json", "a1-imperative.json"];
  const ids = await Promise.all(
    files.map(async (file) => {
      const parsed = JSON.parse(await readFile(join(goldDir, file), "utf8"));

      return sentencesFromGold(parsed).map((sentence) => String(sentence.attrs?.sent_id ?? ""));
    }),
  );

  return new Set(ids.flat().filter(Boolean));
}

async function a1ImperativeGold() {
  const parsed = JSON.parse(await readFile(join(goldDir, "a1-imperative.json"), "utf8"));

  return {
    records: sentencesFromGold(parsed).map((sentence, index) => ({
      index,
      sentence,
      sentId: String(sentence.attrs?.sent_id ?? `a1-imperative-${String(index + 1)}`),
      text: sentence.text,
    })),
  };
}

function sentencesFromGold(value) {
  return Array.isArray(value?.sentences) ? value.sentences : [];
}

async function gumRecords() {
  const depDir = join(gumRoot, "dep");
  const constDir = join(gumRoot, "const");
  const files = (await readdir(depDir))
    .filter((file) => file.startsWith("GUM_") && file.endsWith(".conllu"))
    .sort();
  const nested = await Promise.all(
    files.map(async (file) => {
      const depPath = join(depDir, file);
      const stem = file.replace(/\.conllu$/u, "");
      const ptbPath = join(constDir, `${stem}.ptb`);
      const [conllu, ptb] = await Promise.all([
        readFile(depPath, "utf8"),
        readFile(ptbPath, "utf8"),
      ]);
      const sents = readConllu(conllu);
      const trees = parseTrees(tokenizePtb(ptb));

      return trees.flatMap((tree, index) => {
        const sent = sents[index];

        if (sent === undefined) {
          return [];
        }

        const leafItems = leaves(tree);

        if (leafItems.length !== sent.tokens.length) {
          return [];
        }

        const { spans, text } = tokenSpans(sent);

        if (spans.some((span) => span === null)) {
          return [];
        }

        return [
          {
            genre: stem.split("_")[1] ?? "unknown",
            sentence: gumSentenceEnvelope({
              sent,
              spans,
              text,
              tree,
            }),
            sentId: String(sent.meta.sent_id ?? `${stem}-${String(index + 1)}`),
            text,
          },
        ];
      });
    }),
  );

  return nested.flat();
}

function readConllu(content) {
  const rows = content.split(/\r?\n/u);
  const initial = { current: emptyConlluSentence(), sentences: [] };
  const result = rows.reduce((state, line) => {
    if (line.startsWith("#")) {
      const match = /^#\s*([^=]+?)\s*=\s*(.*)$/u.exec(line);

      return match === null
        ? state
        : {
            ...state,
            current: {
              ...state.current,
              meta: {
                ...state.current.meta,
                [match[1].trim()]: match[2],
              },
            },
          };
    }

    if (line.trim().length === 0) {
      return state.current.tokens.length === 0
        ? state
        : {
            current: emptyConlluSentence(),
            sentences: [...state.sentences, state.current],
          };
    }

    const cols = line.split("\t");
    const id = cols[0] ?? "";

    return id.includes("-") || id.includes(".")
      ? state
      : {
          ...state,
          current: {
            ...state.current,
            tokens: [...state.current.tokens, cols],
          },
        };
  }, initial);

  return result.current.tokens.length === 0
    ? result.sentences
    : [...result.sentences, result.current];
}

function emptyConlluSentence() {
  return { meta: {}, tokens: [] };
}

function tokenSpans(sent) {
  const text = String(sent.meta.text ?? "");

  return sent.tokens.reduce(
    (state, cols) => {
      const form = cols[1] ?? "";
      const start = text.indexOf(form, state.cursor);

      return start < 0
        ? { ...state, spans: [...state.spans, null] }
        : {
            cursor: start + form.length,
            spans: [...state.spans, { end: start + form.length, start }],
            text,
          };
    },
    { cursor: 0, spans: [], text },
  );
}

function tokenizePtb(content) {
  return content.replace(/\(/gu, " ( ").replace(/\)/gu, " ) ").split(/\s+/u).filter(Boolean);
}

function parseTrees(tokens) {
  const parseAt = (index) => {
    const label = tokens[index + 1] ?? "";
    const children = parseChildren(index + 2, []);

    return {
      next: children.next + 1,
      tree: [label, ...children.children],
    };
  };
  const parseChildren = (index, children) => {
    const token = tokens[index];

    if (token === undefined || token === ")") {
      return { children, next: index };
    }

    if (token === "(") {
      const parsed = parseAt(index);

      return parseChildren(parsed.next, [...children, parsed.tree]);
    }

    return parseChildren(index + 1, [...children, token]);
  };
  const parseTop = (index, trees) => {
    if (index >= tokens.length) {
      return trees;
    }

    if (tokens[index] !== "(") {
      return parseTop(index + 1, trees);
    }

    const parsed = parseAt(index);

    return parseTop(parsed.next, [...trees, parsed.tree]);
  };

  return parseTop(0, []);
}

function leaves(tree) {
  const [, ...children] = tree;

  return children.flatMap((child) =>
    Array.isArray(child)
      ? child.length === 2 && typeof child[1] === "string"
        ? [{ tag: String(child[0]), word: unescapePtb.get(String(child[1])) ?? String(child[1]) }]
        : leaves(child)
      : [],
  );
}

function gumSentenceEnvelope(input) {
  const counter = { value: 0 };
  const root = gumNode({
    counter,
    spans: input.spans,
    tokens: input.sent.tokens,
    tree: input.tree,
  });

  return {
    attrs: {
      cat: "S",
      genre: String(input.sent.meta.sent_id ?? "").split("_")[1] ?? "unknown",
      level: "statement",
      sent_id: input.sent.meta.sent_id,
    },
    confidence: 1,
    diagnostics: [],
    edges: root.edges ?? [],
    id: "n0",
    kind: "Sentence",
    provenance: "grammar",
    span: { end: input.text.length, start: 0 },
    text: input.text,
  };
}

function gumNode(input) {
  const [label, ...children] = input.tree;

  if (children.length === 1 && typeof children[0] === "string") {
    const tokenIndex = input.counter.value;
    const cols = input.tokens[tokenIndex];
    const span = input.spans[tokenIndex];
    input.counter.value += 1;

    return gumTokenNode({ cols, span });
  }

  const childNodes = children.flatMap((child) =>
    Array.isArray(child)
      ? [
          gumNode({
            ...input,
            tree: child,
          }),
        ]
      : [],
  );
  const spans = childNodes.flatMap((node) => (node.span === null ? [] : [node.span]));
  const kind = phraseKind(String(label));

  return {
    attrs: {
      cat: String(label),
      level: phraseLevel(kind),
    },
    edges: childNodes.map((node) => ({ node, rel: "child" })),
    kind,
    provenance: "grammar",
    span:
      spans.length === 0
        ? null
        : {
            end: Math.max(...spans.map((span) => span.end)),
            start: Math.min(...spans.map((span) => span.start)),
          },
  };
}

function gumTokenNode(input) {
  const [id, form, lemma, upos, xpos, feats, head, deprel] = input.cols;

  return {
    attrs: {
      deprel,
      head: head === "0" ? null : `t${head}`,
      lemma,
      level: "token",
      morph: parseFeats(feats),
      pos: upos,
      role: roleFromDeprel(deprel),
      tag: xpos === "_" ? null : xpos,
    },
    id: `t${id}`,
    kind: tokenKind(upos),
    provenance: "grammar",
    span: input.span,
    text: form,
  };
}

function parseFeats(value) {
  return value === "_" || value === ""
    ? {}
    : Object.fromEntries(value.split("|").map((item) => item.split("=")));
}

function evenSample(records, target) {
  const items = [...records].sort((left, right) => left.sentId.localeCompare(right.sentId));

  return items.length <= target
    ? items
    : Array.from(
        { length: target },
        (_, index) => items[Math.floor((index * items.length) / target)],
      ).filter(Boolean);
}

function gumJob(record) {
  return {
    content: record.text,
    sentenceSourceMap: [
      {
        headingPath: [],
        id: `gum-volume/${record.sentId}.txt#sentence-1`,
        index: 0,
        markdownKind: "gold-sentence",
        span: { end: record.text.length, start: 0 },
        text: record.text,
      },
    ],
    sentences: [
      {
        id: `gum-volume/${record.sentId}.txt#sentence-1`,
        text: record.text,
      },
    ],
    sourcePath: `gum-volume/${record.sentId}.txt`,
  };
}

function goldSentenceJob(record) {
  return {
    content: record.text,
    sentenceSourceMap: [
      {
        headingPath: [],
        id: `a1-imperative/${record.sentId}.txt#sentence-1`,
        index: 0,
        markdownKind: "gold-sentence",
        span: { end: record.text.length, start: 0 },
        text: record.text,
      },
    ],
    sentences: [
      {
        id: `a1-imperative/${record.sentId}.txt#sentence-1`,
        text: record.text,
      },
    ],
    sourcePath: `a1-imperative/${record.sentId}.txt`,
  };
}

function evaluateGum(input) {
  const firstOutputs = input.first.outputs;
  const secondOutputs = input.second.outputs;
  const evaluated = firstOutputs.map((output) =>
    evaluateGumSentence({
      gold: input.heldOut.records[output.index].sentence,
      output: output.output,
    }),
  );
  const tokenMetrics = tokenMetricTotals(evaluated);
  const dirtyTokenMetrics = tokenMetricTotals(evaluated, {
    ignoredGoldTokens: () => 0,
    outcomes: (item) => item.allTokenOutcomes,
  });
  const deprel = decompositionReport(evaluated.flatMap((item) => item.deprelMismatches));
  const dirtyDeprelRows = evaluated.flatMap((item) => item.allDeprelMismatches);
  const dirtyDeprel = decompositionReport(dirtyDeprelRows);
  const constituency = decompositionReport(
    evaluated.flatMap((item) => item.constituencyMismatches),
  );

  return {
    sample: input.heldOut.sample,
    sourceRecords: input.heldOut.sourceRecords,
    excludedGoldSentenceIds: input.heldOut.excludedGoldSentenceIds,
    tool: toolInfo(firstOutputs),
    metrics: tokenMetrics,
    constituency: {
      matchRate: ratio(tokenMetrics.constituency.exact, tokenMetrics.constituency.total),
      ...tokenMetrics.constituency,
    },
    decomposition: {
      deprel,
      constituency,
      deprelBorderlineConventions: borderlineConventionReport(
        evaluated.flatMap((item) => item.deprelMismatches),
      ),
      principles: {
        alignment:
          "Any token/span mismatch caused by non-1:1 character-offset overlap is alignment.",
        borderlineDeprelConventionFamilies,
        bracketing:
          "Constituency span/structure disagreements with token-boundary-aligned spans and no PTB-only scheme marker are bracketing.",
        constituencyConvention:
          "Same span and same PTB base category with differing function tag is convention.",
        constituencyScheme:
          "PTB-only NML/NX/PRN nodes and missing function-tagged phrase nodes are scheme.",
        deprelConventionFamilies,
        segmentation:
          "Same-offset deprel mismatches where either base relation is punct are segmentation, not grammatical attachment substance.",
      },
    },
    placeholderExclusion: {
      after: {
        deprelBuckets: bucketCounts(deprel),
        metrics: tokenMetrics,
      },
      alignmentSplit: alignmentSplitReport(dirtyDeprelRows),
      before: {
        deprelBuckets: bucketCounts(dirtyDeprel),
        metrics: dirtyTokenMetrics,
      },
      ignoredGoldTokens: tokenMetrics.ignoredGoldTokens,
      rule: "Gold tokens whose text matches /^_+$/ are GUM redaction/anonymization placeholders; they remain available for overlap/head mapping but are excluded from measurable token metrics.",
    },
    determinism: {
      byteIdentical: input.first.hash === input.second.hash,
      firstHash: input.first.hash,
      secondHash: input.second.hash,
    },
    throughput: throughput({
      docs: firstOutputs.length,
      elapsedMs: input.first.elapsedMs,
      sentences: firstOutputs.length,
    }),
  };
}

function evaluateGumSentence(input) {
  const ast = fromRawLinguisticsDocument({ document: input.output });
  const engineSentence = ast.root.edges[0]?.node ?? ast.root;
  const rawSentence = input.output.raw.sentences[0];
  const engineTokens = (rawSentence?.tokens ?? []).map((token, ordinal) => ({
    node: tokenNodes(engineSentence)[ordinal],
    ordinal,
    token,
  }));
  const allGoldTokens = tokenNodes(input.gold).map((node, ordinal) => ({ node, ordinal }));
  const measurableGoldTokens = allGoldTokens.filter((gold) => !redactedPlaceholderToken(gold.node));
  const allTokenOutcomes = allGoldTokens.map((gold) =>
    tokenOutcome({
      engineTokens,
      gold,
      goldTokens: allGoldTokens,
    }),
  );
  const tokenOutcomes = measurableGoldTokens.map((gold) =>
    tokenOutcome({
      engineTokens,
      gold,
      goldTokens: allGoldTokens,
    }),
  );
  const enginePhrases = phraseNodes(engineSentence);
  const goldPhrases = phraseNodes(input.gold);

  return {
    constituency: constituencyCounts({
      enginePhrases,
      goldPhrases,
    }),
    constituencyMismatches: constituencyMismatches({
      enginePhrases,
      engineTokens,
      goldPhrases,
      goldTokens: allGoldTokens,
    }),
    allDeprelMismatches: allTokenOutcomes.flatMap((outcome) => outcome.deprelMismatch),
    allTokenOutcomes,
    deprelMismatches: tokenOutcomes.flatMap((outcome) => outcome.deprelMismatch),
    ignoredGoldTokens: allGoldTokens.length - measurableGoldTokens.length,
    tokenOutcomes,
  };
}

function tokenOutcome(input) {
  const overlappingEngine = input.engineTokens.filter((engine) =>
    overlaps(engine.token.span, spanFor(input.gold.node)),
  );
  const engine = overlappingEngine[0];
  const aligned =
    overlappingEngine.length === 1 &&
    engine !== undefined &&
    input.goldTokens.filter((gold) => overlaps(engine.token.span, spanFor(gold.node))).length === 1;

  if (!aligned || engine === undefined) {
    return {
      attributes: emptyAttributeBooleans(),
      deprelMismatch: [
        mismatch({
          bucket: "alignment",
          engine: engine?.token.deprel ?? "missing",
          enginePos: engine?.token.pos ?? "missing",
          engineText: engine?.token.text ?? "missing",
          gold: stringAttr(input.gold.node, "deprel") ?? "missing",
          goldPos: stringAttr(input.gold.node, "pos") ?? "missing",
          goldText: input.gold.node.text,
          reason: "token-offset-overlap-not-one-to-one",
        }),
      ],
      matched: false,
    };
  }

  const engineHead = engineHeadId({
    engine,
    engineTokens: input.engineTokens,
    goldTokens: input.goldTokens,
  });
  const goldHead = stringOrNull(input.gold.node.attrs.head);
  const attrs = {
    deprel: normalizedDeprel(engine.token.deprel) === stringAttr(input.gold.node, "deprel"),
    head: engineHead === goldHead,
    lemma: engine.token.lemma === stringAttr(input.gold.node, "lemma"),
    morph: sameRecord(engine.token.morph, recordAttr(input.gold.node, "morph")),
    tag: engine.token.tag === stringAttr(input.gold.node, "tag"),
    upos: engine.token.pos === stringAttr(input.gold.node, "pos"),
  };
  const matched = Object.values(attrs).every(Boolean) && engine.token.text === input.gold.node.text;
  const deprelMismatch = attrs.deprel
    ? []
    : [
        mismatch({
          bucket: deprelMismatchBucket({
            engine: engine.token.deprel,
            gold: stringAttr(input.gold.node, "deprel"),
          }),
          engine: baseDeprel(normalizedDeprel(engine.token.deprel)),
          enginePos: engine.token.pos,
          engineText: engine.token.text,
          gold: baseDeprel(stringAttr(input.gold.node, "deprel") ?? "missing"),
          goldPos: stringAttr(input.gold.node, "pos") ?? "missing",
          goldText: input.gold.node.text,
          reason: deprelMismatchReason({
            engine: engine.token.deprel,
            gold: stringAttr(input.gold.node, "deprel"),
          }),
        }),
      ];

  return { attributes: attrs, deprelMismatch, matched };
}

function constituencyCounts(input) {
  const goldBySpan = phrasesBySpan(input.goldPhrases);
  const engineBySpan = phraseCandidatesBySpan(input.enginePhrases);
  const exact = input.enginePhrases.filter((engine) => {
    const cats = goldBySpan.get(spanKey(engine.span)) ?? [];

    return catCandidates(engine).some((cat) => cats.includes(cat));
  }).length;
  const goldExact = input.goldPhrases.filter((gold) => {
    const cats = engineBySpan.get(spanKey(gold.span)) ?? [];

    return cats.includes(catAttr(gold));
  }).length;
  const precision = ratio(exact, input.enginePhrases.length);
  const recall = ratio(goldExact, input.goldPhrases.length);
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);

  return {
    exact,
    parseval: {
      engineBrackets: input.enginePhrases.length,
      errorRate: 1 - f1,
      f1,
      goldBrackets: input.goldPhrases.length,
      matchedEngineBrackets: exact,
      matchedGoldBrackets: goldExact,
      precision,
      recall,
    },
    total: input.enginePhrases.length,
  };
}

function constituencyMismatches(input) {
  const goldBySpan = phrasesBySpan(input.goldPhrases);
  const engineBySpan = new Set(input.enginePhrases.map((node) => spanKey(node.span)));
  const engineMisses = input.enginePhrases.flatMap((engine) => {
    const engineCat = catAttr(engine);
    const goldCats = goldBySpan.get(spanKey(engine.span)) ?? [];
    const matched = catCandidates(engine).some((cat) => goldCats.includes(cat));

    if (matched) {
      return [];
    }

    const goldCat = goldCats[0] ?? "missing";

    return [
      mismatch({
        bucket:
          goldCat === "missing"
            ? structuralBucket({ cat: engineCat, goldTokens: input.goldTokens, span: engine.span })
            : baseCategory(goldCat) === baseCategory(engineCat)
              ? "convention"
              : "bracketing",
        engine: engineCat,
        gold: goldCat,
        reason:
          goldCat === "missing"
            ? structuralReason({ cat: engineCat, goldTokens: input.goldTokens, span: engine.span })
            : baseCategory(goldCat) === baseCategory(engineCat)
              ? "same-ptb-base-category-function-tag-difference"
              : "same-span-different-ptb-base-category",
      }),
    ];
  });
  const goldMisses = input.goldPhrases.flatMap((gold) =>
    engineBySpan.has(spanKey(gold.span))
      ? []
      : [
          mismatch({
            bucket: structuralBucket({
              cat: catAttr(gold),
              goldTokens: input.goldTokens,
              span: gold.span,
            }),
            engine: "missing",
            gold: catAttr(gold),
            reason: structuralReason({
              cat: catAttr(gold),
              goldTokens: input.goldTokens,
              span: gold.span,
            }),
          }),
        ],
  );

  return [...engineMisses, ...goldMisses];
}

function structuralBucket(input) {
  const boundaries = new Set(
    input.goldTokens.flatMap((gold) => [spanFor(gold.node).start, spanFor(gold.node).end]),
  );

  if (input.span === null || !boundaries.has(input.span.start) || !boundaries.has(input.span.end)) {
    return "alignment";
  }

  return schemePhrase(input.cat) ? "scheme" : "bracketing";
}

function structuralReason(input) {
  const bucket = structuralBucket(input);

  if (bucket === "alignment") {
    return "phrase-span-boundary-not-on-gold-token-boundary";
  }

  if (bucket === "scheme") {
    return "ptb-scheme-only-or-function-tagged-node";
  }

  return "phrase-span-present-in-one-tree-only";
}

function tokenMetricTotals(evaluated, options = {}) {
  const outcomesFor = options.outcomes ?? ((item) => item.tokenOutcomes);
  const ignoredGoldTokensFor = options.ignoredGoldTokens ?? ((item) => item.ignoredGoldTokens);
  const outcomes = evaluated.flatMap((item) => outcomesFor(item));
  const ignoredGoldTokens = evaluated.reduce((sum, item) => sum + ignoredGoldTokensFor(item), 0);
  const constituency = evaluated
    .map((item) => item.constituency)
    .reduce(
      (sum, item) => ({
        exact: sum.exact + item.exact,
        parseval: {
          engineBrackets: sum.parseval.engineBrackets + item.parseval.engineBrackets,
          goldBrackets: sum.parseval.goldBrackets + item.parseval.goldBrackets,
          matchedEngineBrackets:
            sum.parseval.matchedEngineBrackets + item.parseval.matchedEngineBrackets,
          matchedGoldBrackets: sum.parseval.matchedGoldBrackets + item.parseval.matchedGoldBrackets,
        },
        total: sum.total + item.total,
      }),
      {
        exact: 0,
        parseval: {
          engineBrackets: 0,
          goldBrackets: 0,
          matchedEngineBrackets: 0,
          matchedGoldBrackets: 0,
        },
        total: 0,
      },
    );
  const precision = ratio(
    constituency.parseval.matchedEngineBrackets,
    constituency.parseval.engineBrackets,
  );
  const recall = ratio(
    constituency.parseval.matchedGoldBrackets,
    constituency.parseval.goldBrackets,
  );
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);

  return {
    attributes: Object.fromEntries(
      ["upos", "tag", "lemma", "morph", "deprel", "head"].map((key) => {
        const matched = outcomes.filter((outcome) => outcome.attributes[key]).length;

        return [
          key,
          {
            accuracy: ratio(matched, outcomes.length),
            matched,
            total: outcomes.length,
          },
        ];
      }),
    ),
    allAttributeExact: {
      accuracy: ratio(outcomes.filter((outcome) => outcome.matched).length, outcomes.length),
      matched: outcomes.filter((outcome) => outcome.matched).length,
      total: outcomes.length,
    },
    constituency,
    constituencyParseval: {
      ...constituency.parseval,
      errorRate: 1 - f1,
      f1,
      precision,
      recall,
    },
    ignoredGoldTokens,
    tokens: outcomes.length,
  };
}

function decompositionReport(items) {
  const total = items.length;
  const buckets = [...new Set(items.map((item) => item.bucket))].sort(
    (left, right) => bucketOrder(left) - bucketOrder(right) || left.localeCompare(right),
  );
  const byBucket = buckets.map((bucket) => {
    const rows = items.filter((item) => item.bucket === bucket);

    return [
      bucket,
      {
        count: rows.length,
        share: ratio(rows.length, total),
        ...(bucket === "alignment" ? { mechanism: tokenMechanism(rows) } : {}),
        ...(bucket === "segmentation" ? { mechanism: segmentationMechanism(rows) } : {}),
        topPairs: topPairs(rows),
        topReasons: topReasons(rows),
      },
    ];
  });

  return {
    buckets: Object.fromEntries(byBucket),
    total,
  };
}

function mismatch(input) {
  return input;
}

function bucketOrder(bucket) {
  return (
    {
      alignment: 1,
      convention: 0,
      bracketing: 4,
      scheme: 3,
      segmentation: 2,
      substance: 5,
    }[bucket] ?? 99
  );
}

function segmentationMechanism(rows) {
  return {
    rule: "same-offset deprel mismatch where either gold or engine base relation is punct",
    ...tokenMechanism(rows),
  };
}

function tokenMechanism(rows) {
  return {
    topEngineTokenPos: topCounts(
      rows.map((item) => `${item.engineText ?? ""}\t${item.enginePos ?? ""}`),
    ),
    topGoldTokenPos: topCounts(rows.map((item) => `${item.goldText ?? ""}\t${item.goldPos ?? ""}`)),
  };
}

function bucketCounts(report) {
  return Object.fromEntries(
    Object.entries(report.buckets).map(([bucket, item]) => [bucket, item.count]),
  );
}

function alignmentSplitReport(rows) {
  const alignment = rows.filter((row) => row.bucket === "alignment");
  const redactedPlaceholder = alignment.filter(redactedPlaceholderMismatch);
  const genuineBoundary = alignment.filter((row) => !redactedPlaceholderMismatch(row));

  return {
    beforePlaceholderExclusion: alignment.length,
    genuineBoundary: {
      count: genuineBoundary.length,
      mechanism: tokenMechanism(genuineBoundary),
      share: ratio(genuineBoundary.length, alignment.length),
      topPairs: topPairs(genuineBoundary),
    },
    redactedPlaceholder: {
      count: redactedPlaceholder.length,
      mechanism: tokenMechanism(redactedPlaceholder),
      share: ratio(redactedPlaceholder.length, alignment.length),
      topPairs: topPairs(redactedPlaceholder),
    },
  };
}

function redactedPlaceholderMismatch(row) {
  return redactedPlaceholderText(row.engineText) || redactedPlaceholderText(row.goldText);
}

function borderlineConventionReport(rows) {
  const substance = rows.filter((row) => row.bucket === "substance");
  const families = borderlineDeprelConventionFamilies.map((family) => {
    const matches = substance.filter((row) => {
      const engine = baseDeprel(normalizedDeprel(row.engine));
      const gold = baseDeprel(normalizedDeprel(row.gold));

      return family.members.includes(engine) && family.members.includes(gold);
    });

    return {
      count: matches.length,
      members: family.members,
      name: family.name,
      rationale: family.rationale,
      shareOfSubstance: ratio(matches.length, substance.length),
      topPairs: topPairs(matches),
    };
  });
  const count = families.reduce((sum, family) => sum + family.count, 0);

  return {
    adjustedPureSubstanceUpperBound: {
      count: substance.length - count,
      shareOfAllDeprelMismatches: ratio(substance.length - count, rows.length),
      shareOfSubstance: ratio(substance.length - count, substance.length),
    },
    count,
    families,
    note: "Conservative reporting only: these rows remain in substance, but are known UD annotation-choice edges rather than a pure-error core.",
    shareOfAllDeprelMismatches: ratio(count, rows.length),
    shareOfSubstance: ratio(count, substance.length),
    substanceCount: substance.length,
  };
}

function deprelMismatchBucket(input) {
  if (deprelEquivalent(input.engine, input.gold)) {
    return "convention";
  }

  const engine = baseDeprel(normalizedDeprel(input.engine));
  const gold = baseDeprel(normalizedDeprel(input.gold ?? ""));

  return engine === "punct" || gold === "punct" ? "segmentation" : "substance";
}

function deprelMismatchReason(input) {
  const bucket = deprelMismatchBucket(input);

  if (bucket === "convention") {
    return "audited-ud-relation-equivalence-family";
  }

  if (bucket === "segmentation") {
    return "same-token-offsets-punct-relation-boundary";
  }

  return "same-token-offsets-different-relation";
}

function deprelEquivalent(left, right) {
  const leftBase = baseDeprel(normalizedDeprel(left));
  const rightBase = baseDeprel(normalizedDeprel(right ?? ""));

  return deprelConventionFamilies.some(
    (family) => family.members.includes(leftBase) && family.members.includes(rightBase),
  );
}

async function corpusMarkdownFiles() {
  const nested = await Promise.all(corpusRoots.map((root) => markdownFiles(root)));

  return nested.flat().sort((left, right) => left.filePath.localeCompare(right.filePath));
}

async function markdownFiles(root) {
  const entries = await readdir(root);
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const filePath = join(root, entry);
      const info = await stat(filePath);

      if (info.isDirectory()) {
        return markdownFiles(filePath);
      }

      return filePath.endsWith(".md") || filePath.endsWith(".markdown")
        ? [
            {
              filePath,
              root,
              sourcePath: relative(repoRoot, filePath),
            },
          ]
        : [];
    }),
  );

  return nested.flat();
}

async function corpusJob(file) {
  return {
    content: await readFile(file.filePath, "utf8"),
    sourcePath: file.sourcePath,
  };
}

function evaluateCorpus(input) {
  const documents = input.first.outputs.map((output) => output.output);
  const stores = documents.map((document) => fromRawLinguisticsStore({ document }));
  const asts = documents.map((document) => fromRawLinguisticsDocument({ document }));
  const allStoreNodes = stores.flatMap((store) => Object.values(store.nodes));
  const allAstNodes = asts.flatMap((ast) => descendants(ast.root));
  const kindCounts = counts(allStoreNodes.map((node) => node.kind));
  const totalNodes = allStoreNodes.length;
  const rawSentences = documents.flatMap((document) => document.raw.sentences);
  const skipped = documents.filter(
    (document) =>
      document.raw.sentences.length === 0 ||
      document.raw.diagnostics.some((diagnostic) => diagnostic.severity === "error"),
  );
  const flagged = allAstNodes.filter(
    (node) => node.confidence < 1 && (node.diagnostics ?? []).length > 0,
  );

  return {
    corpus: {
      documents: documents.length,
      roots: corpusRoots.map((path) => relative(repoRoot, path)),
      sentences: rawSentences.length,
      skippedDocuments: skipped.map((document) => ({
        diagnostics: document.raw.diagnostics,
        path: document.source.path,
      })),
    },
    kindCoverage: {
      counts: kindCounts,
      fallbackKinds: Object.fromEntries(
        [...fallbackKinds].map((kind) => [
          kind,
          {
            count: kindCounts[kind] ?? 0,
            share: ratio(kindCounts[kind] ?? 0, totalNodes),
          },
        ]),
      ),
      neverProduced: expectedStoreKinds.filter((kind) => (kindCounts[kind] ?? 0) === 0),
      totalNodes,
    },
    selfReported: {
      flaggedNodes: flagged.length,
      flaggedRate: ratio(flagged.length, allAstNodes.length),
      totalAstNodes: allAstNodes.length,
      topDiagnosticCodes: topCounts(
        allAstNodes.flatMap((node) => (node.diagnostics ?? []).map((item) => item.code)),
      ),
    },
    imperativeProbe: imperativeProbe({
      goldKnown: input.imperativeGold,
      sentences: rawSentences,
    }),
    determinism: {
      byteIdentical: input.first.hash === input.second.hash,
      firstHash: input.first.hash,
      secondHash: input.second.hash,
    },
    throughput: throughput({
      docs: documents.length,
      elapsedMs: input.first.elapsedMs,
      sentences: rawSentences.length,
    }),
    tool: toolInfo(input.first.outputs),
  };
}

function imperativeProbe(input) {
  const probes = input.sentences.flatMap((sentence) => {
    const token = sentence.tokens.find((item) => /^[\p{Letter}]/u.test(item.text));

    return token === undefined ? [] : [{ sentence, token }];
  });
  const nonVerb = probes.filter((probe) => !["AUX", "VERB"].includes(probe.token.pos));
  const engineMoodImperatives = probes.filter((probe) =>
    probe.sentence.tokens.some((token) => token.morph?.Mood === "Imp"),
  );
  const engineMoodNonVerb = engineMoodImperatives.filter(
    (probe) => !["AUX", "VERB"].includes(probe.token.pos),
  );

  return {
    engineMoodImperatives: {
      leadingAlphabeticTokens: engineMoodImperatives.length,
      nonVerbLeadingTokens: engineMoodNonVerb.length,
      nonVerbRate: ratio(engineMoodNonVerb.length, engineMoodImperatives.length),
      topNonVerbLeadingTokens: topCounts(
        engineMoodNonVerb.map((probe) => `${probe.token.text}\t${probe.token.pos}`),
      ),
    },
    goldKnown: input.goldKnown,
    lexicalAmbiguity: derivedLexicalAmbiguity(input.goldKnown),
    unfilteredContext: {
      leadingAlphabeticTokens: probes.length,
      nonVerbLeadingTokens: nonVerb.length,
      nonVerbRate: ratio(nonVerb.length, probes.length),
      topNonVerbLeadingTokens: topCounts(
        nonVerb.map((probe) => `${probe.token.text}\t${probe.token.pos}`),
      ),
    },
  };
}

function corpusWithDerivedLexicalAmbiguity(dps) {
  return {
    ...dps,
    imperativeProbe: {
      ...dps.imperativeProbe,
      lexicalAmbiguity: derivedLexicalAmbiguity(dps.imperativeProbe.goldKnown),
    },
  };
}

function derivedLexicalAmbiguity(goldKnown) {
  return {
    leadingNonVerbTokens: goldKnown.leadingVerbMisTags,
    rate: goldKnown.leadingVerbMisTagRate,
    sampleSize: goldKnown.leadingGoldVerbTokens,
    source:
      "Derived from the gold-known leading VERB/AUX tokens whose engine leading token POS was not VERB/AUX.",
    topTokens: goldKnown.topMisTaggedLeadingVerbs,
  };
}

function evaluateGoldKnownImperatives(input) {
  const firstOutputs = input.first.outputs;
  const records = firstOutputs.map((output) => input.records[output.index]);
  const probes = records.flatMap((record, outputIndex) => {
    const goldToken = tokenNodes(record.sentence).find((node) => /^[\p{Letter}]/u.test(node.text));
    const engineTokens = firstOutputs[outputIndex]?.output.raw.sentences[0]?.tokens ?? [];
    const engineToken =
      goldToken === undefined
        ? undefined
        : engineTokens.find((token) => overlaps(token.span, spanFor(goldToken)));

    return goldToken === undefined || !["AUX", "VERB"].includes(stringAttr(goldToken, "pos") ?? "")
      ? []
      : [
          {
            enginePos: engineToken?.pos ?? "missing",
            engineText: engineToken?.text ?? "missing",
            goldPos: stringAttr(goldToken, "pos") ?? "missing",
            goldText: goldToken.text,
            id: record.sentId,
            matched: engineToken !== undefined && ["AUX", "VERB"].includes(engineToken.pos),
          },
        ];
  });
  const misses = probes.filter((probe) => !probe.matched);

  return {
    determinism: {
      byteIdentical: input.first.hash === input.second.hash,
      firstHash: input.first.hash,
      secondHash: input.second.hash,
    },
    leadingGoldVerbTokens: probes.length,
    leadingVerbMisTagRate: ratio(misses.length, probes.length),
    leadingVerbMisTags: misses.length,
    topMisTaggedLeadingVerbs: topCounts(
      misses.map((probe) => `${probe.goldText}\t${probe.goldPos}\t${probe.enginePos}`),
    ),
  };
}

function descendants(node) {
  return [node, ...(node.edges ?? []).flatMap((edge) => descendants(edge.node))];
}

function tokenNodes(node) {
  return [
    ...(node.attrs?.level === "token" || node.kind === "Token" ? [node] : []),
    ...(node.edges ?? []).flatMap((edge) => tokenNodes(edge.node)),
  ];
}

function redactedPlaceholderToken(node) {
  return redactedPlaceholderText(node.text);
}

function redactedPlaceholderText(value) {
  return typeof value === "string" && /^_+$/u.test(value);
}

function phraseNodes(node) {
  return [
    ...(node.attrs?.level === "phrase" || node.attrs?.level === "clause" || node.kind === "Phrase"
      ? [node]
      : []),
    ...(node.edges ?? []).flatMap((edge) => phraseNodes(edge.node)),
  ];
}

function phrasesBySpan(nodes) {
  return nodes.reduce((sum, node) => {
    const key = spanKey(node.span);

    return new Map([...sum, [key, [...(sum.get(key) ?? []), catAttr(node)]]]);
  }, new Map());
}

function phraseCandidatesBySpan(nodes) {
  return nodes.reduce((sum, node) => {
    const key = spanKey(node.span);

    return new Map([...sum, [key, [...(sum.get(key) ?? []), ...catCandidates(node)]]]);
  }, new Map());
}

function catAttr(node) {
  const cat = stringAttr(node, "cat") ?? "missing";
  const func = stringAttr(node, "func");

  return func === null ? cat : `${cat}-${func}`;
}

function catCandidates(node) {
  const cat = stringAttr(node, "cat") ?? "missing";
  const effective = catAttr(node);

  return effective === cat ? [cat] : [effective, cat];
}

function baseCategory(value) {
  return String(value).split("-")[0] ?? String(value);
}

function schemePhrase(value) {
  const base = baseCategory(value);

  return ["NML", "NX", "PRN"].includes(base) || String(value).includes("-");
}

function engineHeadId(input) {
  if (input.engine.token.head === null) {
    return null;
  }

  const head = input.engineTokens.find((engine) => engine.ordinal === input.engine.token.head);
  const headSpan = head?.node?.span ?? head?.token.span;

  if (headSpan === undefined) {
    return `t${String(input.engine.token.head + 1)}`;
  }

  return (
    input.goldTokens.find((gold) => overlaps(headSpan, spanFor(gold.node)))?.node.id ??
    `t${String(input.engine.token.head + 1)}`
  );
}

function spanFor(node) {
  return node.span ?? { end: 0, start: 0 };
}

function spanKey(span) {
  return span === null ? "null" : `${String(span.start)}:${String(span.end)}`;
}

function stringAttr(node, key) {
  const value = node.attrs?.[key];

  return typeof value === "string" ? value : null;
}

function stringOrNull(value) {
  return typeof value === "string" ? value : null;
}

function recordAttr(node, key) {
  const value = node.attrs?.[key];

  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : {};
}

function overlaps(left, right) {
  return left.start < right.end && right.start < left.end;
}

function normalizedDeprel(value) {
  return value === "ROOT" ? "root" : String(value);
}

function baseDeprel(value) {
  return String(value).split(":")[0] ?? String(value);
}

function sameRecord(left, right) {
  return stableJson(left) === stableJson(right);
}

function emptyAttributeBooleans() {
  return {
    deprel: false,
    head: false,
    lemma: false,
    morph: false,
    tag: false,
    upos: false,
  };
}

function counts(items) {
  return Object.fromEntries(
    Object.entries(
      items.reduce(
        (sum, item) => ({
          ...sum,
          [item]: (sum[item] ?? 0) + 1,
        }),
        {},
      ),
    ).sort(([left], [right]) => left.localeCompare(right)),
  );
}

function topCounts(items) {
  return Object.entries(counts(items))
    .map(([key, count]) => ({ count, key, share: ratio(count, items.length) }))
    .sort((left, right) => right.count - left.count || left.key.localeCompare(right.key))
    .slice(0, topLimit);
}

function topPairs(items) {
  return topCounts(items.map((item) => `${item.gold}\t${item.engine}`)).map((item) => {
    const [gold, engine] = item.key.split("\t");

    return {
      count: item.count,
      engine,
      gold,
      share: item.share,
    };
  });
}

function topReasons(items) {
  return topCounts(items.map((item) => item.reason));
}

function groupBy(items, keyFor) {
  return items.reduce((sum, item) => {
    const key = keyFor(item);

    return {
      ...sum,
      [key]: [...(sum[key] ?? []), item],
    };
  }, {});
}

function ratio(numerator, denominator) {
  return denominator === 0 ? 0 : numerator / denominator;
}

function throughput(input) {
  const seconds = input.elapsedMs / 1_000;

  return {
    concurrency,
    docsPerSecond: ratio(input.docs, seconds),
    elapsedMs: Math.round(input.elapsedMs),
    sentencesPerSecond: ratio(input.sentences, seconds),
  };
}

function toolInfo(outputs) {
  return outputs[0]?.output.raw.tool ?? {};
}

function volumeRawTool() {
  const configured = process.env.AAW_VOLUME_TOOL_COMMAND;
  const base = defaultRawLinguisticsTool(
    new URL("../packages/cli/dist/src/linguistics/tool.js", import.meta.url).href,
  );
  const localVenv = "/tmp/aaw-linguistics-venv/bin/python";

  return {
    ...base,
    command: configured ?? (existsSync(localVenv) ? localVenv : base.command),
  };
}

function stableJson(value) {
  return `${JSON.stringify(stable(value), null, 2)}\n`;
}

function stable(value) {
  if (Array.isArray(value)) {
    return value.map(stable);
  }

  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, stable(item)]),
    );
  }

  return value;
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function summary(report) {
  return {
    dps: {
      docs: report.dps.corpus.documents,
      imperativeGoldKnownMisTagRate: report.dps.imperativeProbe.goldKnown.leadingVerbMisTagRate,
      imperativeMoodNonVerbRate: report.dps.imperativeProbe.engineMoodImperatives.nonVerbRate,
      kindFallbacks: report.dps.kindCoverage.fallbackKinds,
      sentences: report.dps.corpus.sentences,
    },
    gum: {
      constituencyMatchRate: report.gum.constituency.matchRate,
      deprelAccuracy: report.gum.metrics.attributes.deprel.accuracy,
      decomposition: report.gum.decomposition,
      sentences: report.gum.sample.totalSentences,
    },
    output: relative(repoRoot, outFile),
  };
}

void main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
  process.exit(1);
});
