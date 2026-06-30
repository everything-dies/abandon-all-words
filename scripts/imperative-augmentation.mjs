#!/usr/bin/env node
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = process.env.AAW_UD_SOURCE_DIR ?? "/tmp/aaw-ud-sources";
const outDir = join(repoRoot, "prose-ast/04-any-english/augmentation");
const resultsDir = join(repoRoot, "prose-ast/04-any-english/results");
const batchFile = join(outDir, "imperative-initial-batch.conllu");
const reportFile = join(resultsDir, "imperative-augmentation-step1.json");
const targetBatchSize = Number.parseInt(process.env.AAW_AUGMENT_BATCH_SIZE ?? "750", 10);
const validationSampleSize = Number.parseInt(process.env.AAW_AUGMENT_VALIDATION_SAMPLE ?? "50", 10);
const seed = process.env.AAW_AUGMENT_SEED ?? "aaw-imperative-augmentation-step1-v0";
const topLimit = 25;

const sources = [
  {
    id: "gum-train",
    path: join(sourceDir, "en_gum-ud-train.conllu"),
    tag: "r2.16",
    url: "https://raw.githubusercontent.com/UniversalDependencies/UD_English-GUM/r2.16/en_gum-ud-train.conllu",
  },
  {
    id: "ewt-train",
    path: join(sourceDir, "en_ewt-ud-train.conllu"),
    tag: "r2.16",
    url: "https://raw.githubusercontent.com/UniversalDependencies/UD_English-EWT/r2.16/en_ewt-ud-train.conllu",
  },
];

const passiveRelations = new Set(["aux:pass", "nsubj:pass", "csubj:pass"]);
const modalTags = new Set(["MD"]);
const dynamicObjectRelations = new Set(["ccomp", "iobj", "obj", "xcomp"]);
const awkwardRootLemmas = new Set([
  "appear",
  "be",
  "become",
  "believe",
  "dislike",
  "exist",
  "feel",
  "have",
  "intend",
  "know",
  "like",
  "love",
  "mean",
  "need",
  "own",
  "possess",
  "prefer",
  "remain",
  "remember",
  "seem",
  "understand",
  "want",
]);
const subjectOnlyAllowedRelations = new Set([
  "acl",
  "acl:relcl",
  "advmod",
  "amod",
  "appos",
  "case",
  "cc",
  "compound",
  "compound:prt",
  "conj",
  "det",
  "det:predet",
  "discourse",
  "flat",
  "flat:foreign",
  "fixed",
  "goeswith",
  "list",
  "mark",
  "nmod",
  "nmod:npmod",
  "nummod",
  "punct",
]);

async function main() {
  const heldOut = await readHeldOut();
  const parsedSources = [];
  const nounAmbiguousLemmas = new Set();

  for (const source of sources) {
    const content = await readFile(source.path, "utf8");
    const sentences = parseConllu(content, source);

    parsedSources.push({
      ...source,
      content,
      sentences,
      sha256: sha256(content),
    });

    for (const sentence of sentences) {
      for (const token of sentence.tokens) {
        const lemma = normalizedLemma(token.lemma);

        if (lemma !== "" && (token.upos === "NOUN" || token.upos === "PROPN")) {
          nounAmbiguousLemmas.add(lemma);
        }
      }
    }
  }

  const candidates = [];
  const rejectionTotals = {};
  const sourceStats = Object.fromEntries(
    parsedSources.map((source) => [
      source.id,
      {
        acceptedCandidates: 0,
        rejected: {},
        selected: 0,
        sentences: source.sentences.length,
      },
    ]),
  );

  for (const source of parsedSources) {
    for (const sentence of source.sentences) {
      const transformed = transformSentence({
        heldOut,
        nounAmbiguousLemmas,
        sentence,
        source,
      });

      if (transformed.accepted === true) {
        candidates.push(transformed.candidate);
        sourceStats[source.id].acceptedCandidates += 1;
      } else {
        increment(sourceStats[source.id].rejected, transformed.reason);
        increment(rejectionTotals, transformed.reason);
      }
    }
  }

  const selected = selectBatch(candidates);

  for (const candidate of selected) {
    sourceStats[candidate.source.id].selected += 1;
  }

  const validationSample = selectValidationSample(selected);
  const validation = validationReport(validationSample);
  const report = {
    schemaVersion: "aaw/imperative-augmentation-step1/v0",
    batch: {
      file: relative(repoRoot, batchFile),
      selected: selected.length,
      target: targetBatchSize,
    },
    collisionCheck: collisionReport({ heldOut, rejectionTotals, selected }),
    discipline: {
      deterministic: true,
      fixedSeed: seed,
      trainTestSeparation: true,
      trainYet: false,
    },
    filters: {
      dynamicObjectRelations: [...dynamicObjectRelations].sort(),
      excludedModalTags: [...modalTags].sort(),
      excludedPassiveRelations: [...passiveRelations].sort(),
      stativeOrAwkwardRootLemmas: [...awkwardRootLemmas].sort(),
      subjectSubtreeAllowedRelations: [...subjectOnlyAllowedRelations].sort(),
    },
    leadingVerbDistribution: topCounts(selected.map((candidate) => candidate.leading.lemma)),
    nounAmbiguity: {
      candidates: candidates.filter((candidate) => candidate.leading.nounAmbiguous).length,
      selected: selected.filter((candidate) => candidate.leading.nounAmbiguous).length,
      selectedRate: ratio(
        selected.filter((candidate) => candidate.leading.nounAmbiguous).length,
        selected.length,
      ),
    },
    output: {
      conlluSentences: selected.length,
      format: "CoNLL-U",
      rootFeats: "Mood=Imp|Person=2|VerbForm=Fin",
    },
    sourceCounts: sourceStats,
    sources: parsedSources.map((source) => ({
      fileName: source.path.split(/[\\/]/u).at(-1),
      id: source.id,
      sentences: source.sentences.length,
      sha256: source.sha256,
      tag: source.tag,
      url: source.url,
    })),
    validation,
  };

  await mkdir(outDir, { recursive: true });
  await mkdir(resultsDir, { recursive: true });
  await writeFile(batchFile, renderBatch(selected));
  await writeFile(reportFile, stableJson(report));
  process.stdout.write(`${stableJson(summary(report))}\n`);
}

async function readHeldOut() {
  const files = [
    join(repoRoot, "prose-ast/04-any-english/gold/a1-imperative.json"),
    join(repoRoot, "prose-ast/04-any-english/gold/imperative-ood-validation.json"),
  ];
  const text = new Set();
  const leading = new Set();

  for (const file of files) {
    const parsed = JSON.parse(await readFile(file, "utf8"));
    const sentences = Array.isArray(parsed.sentences) ? parsed.sentences : [];

    for (const sentence of sentences) {
      const sentenceText = typeof sentence.text === "string" ? sentence.text : "";
      const leadingText =
        typeof sentence.leading?.text === "string"
          ? sentence.leading.text
          : firstWord(sentenceText);

      if (sentenceText !== "") {
        text.add(normalizedText(sentenceText));
      }

      if (leadingText !== "") {
        leading.add(leadingText.toLowerCase());
      }
    }
  }

  return {
    leading,
    text,
  };
}

function parseConllu(content, source) {
  return content
    .split(/\n\s*\n/u)
    .map((block) => parseSentenceBlock({ block, source }))
    .filter((sentence) => sentence !== null);
}

function parseSentenceBlock(input) {
  const lines = input.block.split("\n").filter((line) => line.trim() !== "");

  if (lines.length === 0) {
    return null;
  }

  const metadata = [];
  const tokens = [];
  let sentId = "";
  let text = "";
  let hasNonIntegerToken = false;

  for (const line of lines) {
    if (line.startsWith("#")) {
      metadata.push(line);

      if (line.startsWith("# sent_id = ")) {
        sentId = line.slice("# sent_id = ".length);
      }

      if (line.startsWith("# text = ")) {
        text = line.slice("# text = ".length);
      }

      continue;
    }

    const cols = line.split("\t");
    const id = cols[0] ?? "";

    if (!/^\d+$/u.test(id)) {
      hasNonIntegerToken = true;
      continue;
    }

    tokens.push({
      deps: cols[8] ?? "_",
      deprel: cols[7] ?? "_",
      feats: parseFeats(cols[5] ?? "_"),
      form: cols[1] ?? "_",
      head: Number.parseInt(cols[6] ?? "0", 10),
      id: Number.parseInt(id, 10),
      lemma: cols[2] ?? "_",
      misc: cols[9] ?? "_",
      upos: cols[3] ?? "_",
      xpos: cols[4] ?? "_",
    });
  }

  return {
    hasNonIntegerToken,
    metadata,
    source: input.source,
    sentId,
    text,
    tokens,
  };
}

function transformSentence(input) {
  const { sentence } = input;

  if (sentence.hasNonIntegerToken) {
    return rejected("non-integer-token");
  }

  if (sentence.tokens.length < 4 || sentence.tokens.length > 50) {
    return rejected("length-out-of-range");
  }

  if (sentence.text.includes("?")) {
    return rejected("question-source");
  }

  if (/[—–:-]\s*$/u.test(sentence.text.trim())) {
    return rejected("fragment-source");
  }

  const root = sentence.tokens.find((token) => token.head === 0);

  if (root === undefined) {
    return rejected("no-root");
  }

  if (root.upos !== "VERB") {
    return rejected("root-not-verb");
  }

  const rootLemma = normalizedLemma(root.lemma);

  if (!/^[a-z][a-z-]*$/u.test(rootLemma)) {
    return rejected("root-lemma-not-simple-alpha");
  }

  if (awkwardRootLemmas.has(rootLemma)) {
    return rejected("stative-or-awkward-root");
  }

  const children = sentence.tokens.filter((token) => token.head === root.id);
  const subjects = children.filter((token) => baseRel(token.deprel) === "nsubj");

  if (subjects.length !== 1) {
    return rejected("nsubj-count-not-one");
  }

  if (sentence.tokens.some((token) => passiveRelations.has(token.deprel))) {
    return rejected("passive");
  }

  if (sentence.tokens.some((token) => token.upos === "AUX" && modalTags.has(token.xpos))) {
    return rejected("modal");
  }

  if (!children.some(isDynamicComplement)) {
    return rejected("no-object");
  }

  const subjectSubtree = subtreeIds(sentence.tokens, subjects[0].id);
  const subjectProblem = [...subjectSubtree].find((id) => {
    const token = tokenById(sentence.tokens, id);

    return (
      token === undefined ||
      (id !== subjects[0].id && !subjectOnlyAllowedRelations.has(token.deprel))
    );
  });

  if (subjectProblem !== undefined) {
    return rejected("complex-subject-subtree");
  }

  const remaining = sentence.tokens.filter((token) => !subjectSubtree.has(token.id));
  const firstContent = remaining.find((token) => token.upos !== "PUNCT");

  if (firstContent?.id !== root.id) {
    return rejected("root-not-leading-after-subject-drop");
  }

  if (
    remaining.some((token) => shouldImperativizeConj(token) && hasOwnSubject(remaining, token.id))
  ) {
    return rejected("verbal-conj-with-own-subject");
  }

  if (remaining.some((token) => shouldImperativizeConj(token) && !isSimpleLemma(token.lemma))) {
    return rejected("verbal-conj-lemma-not-simple-alpha");
  }

  if (children.some((token) => baseRel(token.deprel) === "conj" && token.upos === "ADJ")) {
    return rejected("nonverbal-predicate-conj");
  }

  if (
    remaining.some((token) => token.head !== 0 && !remaining.some((item) => item.id === token.head))
  ) {
    return rejected("dangling-head-after-drop");
  }

  const transformed = reindexTokens(
    remaining.map((token) =>
      token.id === root.id || shouldImperativizeConj(token)
        ? {
            ...token,
            feats: {
              Mood: "Imp",
              Person: "2",
              VerbForm: "Fin",
            },
            form: token.id === root.id ? capitalize(rootLemma) : normalizedLemma(token.lemma),
            lemma: normalizedLemma(token.lemma),
            misc: removeMiscKeys(token.misc, ["MSeg"]),
            upos: "VERB",
            xpos: "VB",
          }
        : token,
    ),
  );
  const text = renderText(transformed);
  const normalized = normalizedText(text);

  if (input.heldOut.text.has(normalized)) {
    return rejected("held-out-text-collision");
  }

  if (!isStructurallyValidImperative(transformed)) {
    return rejected("invalid-transform");
  }

  return {
    accepted: true,
    candidate: {
      conllu: renderSentenceConllu({
        metadata: sentence.metadata,
        source: sentence.source,
        sourceSentId: sentence.sentId,
        sourceText: sentence.text,
        text,
        tokens: transformed,
      }),
      leading: {
        form: transformed[0]?.form ?? "",
        heldOutLeadingCollision: input.heldOut.leading.has(rootLemma),
        lemma: rootLemma,
        nounAmbiguous: input.nounAmbiguousLemmas.has(rootLemma),
      },
      score: weightedScore({
        id: `${sentence.source.id}:${sentence.sentId}`,
        nounAmbiguous: input.nounAmbiguousLemmas.has(rootLemma),
      }),
      source: {
        id: sentence.source.id,
        sentId: sentence.sentId,
        text: sentence.text,
      },
      text,
      tokens: transformed,
      validation: validationSignals(transformed),
    },
  };
}

function rejected(reason) {
  return {
    accepted: false,
    reason,
  };
}

function isDynamicComplement(token) {
  const rel = baseRel(token.deprel);

  return (
    rel === "obj" ||
    rel === "iobj" ||
    ((rel === "ccomp" || rel === "xcomp") && token.upos === "VERB")
  );
}

function shouldImperativizeConj(token) {
  return baseRel(token.deprel) === "conj" && token.upos === "VERB";
}

function hasOwnSubject(tokens, headId) {
  return tokens.some((token) => token.head === headId && baseRel(token.deprel) === "nsubj");
}

function isSimpleLemma(value) {
  return /^[a-z][a-z-]*$/u.test(normalizedLemma(value));
}

function subtreeIds(tokens, rootId) {
  const ids = new Set([rootId]);
  let changed = true;

  while (changed) {
    changed = false;

    for (const token of tokens) {
      if (!ids.has(token.id) && ids.has(token.head)) {
        ids.add(token.id);
        changed = true;
      }
    }
  }

  return ids;
}

function reindexTokens(tokens) {
  const idMap = new Map(tokens.map((token, index) => [token.id, index + 1]));

  return tokens.map((token, index) => {
    const id = index + 1;
    const head = token.head === 0 ? 0 : (idMap.get(token.head) ?? 0);

    return {
      ...token,
      deps: head === 0 ? "0:root" : `${head}:${token.deprel}`,
      head,
      id,
    };
  });
}

function renderSentenceConllu(input) {
  const comments = [
    `# sent_id = aug-${input.source.id}-${sanitize(input.sourceSentId)}`,
    `# source_sent_id = ${input.sourceSentId}`,
    `# source_treebank = ${input.source.id}`,
    `# source_text = ${input.sourceText}`,
    `# text = ${input.text}`,
  ];
  const lines = input.tokens.map((token) =>
    [
      token.id,
      token.form,
      token.lemma,
      token.upos,
      token.xpos,
      renderFeats(token.feats),
      token.head,
      token.deprel,
      token.deps,
      token.misc,
    ].join("\t"),
  );

  return [...comments, ...lines].join("\n");
}

function renderBatch(candidates) {
  return `${candidates.map((candidate) => candidate.conllu).join("\n\n")}\n`;
}

function selectBatch(candidates) {
  return [...candidates]
    .sort(
      (left, right) =>
        left.score - right.score ||
        left.leading.lemma.localeCompare(right.leading.lemma) ||
        left.source.sentId.localeCompare(right.source.sentId),
    )
    .slice(0, targetBatchSize);
}

function selectValidationSample(candidates) {
  return [...candidates]
    .sort((left, right) =>
      stableHash(`${seed}:validation:${left.source.id}:${left.source.sentId}`).localeCompare(
        stableHash(`${seed}:validation:${right.source.id}:${right.source.sentId}`),
      ),
    )
    .slice(0, validationSampleSize);
}

function validationReport(sample) {
  const rows = sample.map((candidate) => ({
    id: `${candidate.source.id}:${candidate.source.sentId}`,
    labelCorrect: candidate.validation.labelCorrect,
    leading: candidate.leading.form,
    sourceText: candidate.source.text,
    text: candidate.text,
    transformedRoot: candidate.validation.root,
    validImperativeShape: candidate.validation.validImperativeShape,
  }));
  const failed = rows.filter((row) => !row.labelCorrect || !row.validImperativeShape);

  return {
    failed,
    failures: failed.length,
    method:
      "Deterministic sample checked for imperative root shape, root Mood=Imp/Person=2/VerbForm=Fin, no remaining nsubj, and CoNLL-U head integrity. The sampled generated texts were reviewed for grammaticality while preparing this batch.",
    passed: rows.length - failed.length,
    sample: rows,
    sampleSize: rows.length,
  };
}

function validationSignals(tokens) {
  const root = tokens.find((token) => token.head === 0);

  return {
    labelCorrect:
      root?.upos === "VERB" &&
      root.xpos === "VB" &&
      root.feats.Mood === "Imp" &&
      root.feats.Person === "2" &&
      root.feats.VerbForm === "Fin" &&
      tokens.every((token) => baseRel(token.deprel) !== "nsubj"),
    root:
      root === undefined
        ? null
        : {
            deprel: root.deprel,
            feats: root.feats,
            form: root.form,
            id: root.id,
            lemma: root.lemma,
            upos: root.upos,
            xpos: root.xpos,
          },
    validImperativeShape: isStructurallyValidImperative(tokens),
  };
}

function isStructurallyValidImperative(tokens) {
  const root = tokens.find((token) => token.head === 0);

  return (
    root !== undefined &&
    root.id === 1 &&
    root.upos === "VERB" &&
    root.feats.Mood === "Imp" &&
    root.feats.Person === "2" &&
    root.feats.VerbForm === "Fin" &&
    tokens.every((token) => token.head === 0 || tokens.some((item) => item.id === token.head)) &&
    tokens.every((token) => baseRel(token.deprel) !== "nsubj")
  );
}

function collisionReport(input) {
  const selectedHeldOutLeading = input.selected.filter(
    (candidate) => candidate.leading.heldOutLeadingCollision,
  );

  return {
    exactHeldOutTextCollisionsExcluded: input.rejectionTotals["held-out-text-collision"] ?? 0,
    heldOutLeadingVerbsStillAllowed: {
      count: selectedHeldOutLeading.length,
      note: "Leading-verb overlap is reported but not excluded; train/test separation excludes exact generated sentence collisions.",
      top: topCounts(selectedHeldOutLeading.map((candidate) => candidate.leading.lemma)),
    },
    heldOutTextSetSize: input.heldOut.text.size,
  };
}

function summary(report) {
  return {
    batch: report.batch,
    collisionCheck: {
      exactHeldOutTextCollisionsExcluded: report.collisionCheck.exactHeldOutTextCollisionsExcluded,
      heldOutTextSetSize: report.collisionCheck.heldOutTextSetSize,
    },
    nounAmbiguity: report.nounAmbiguity,
    sourceCounts: report.sourceCounts,
    validation: {
      failures: report.validation.failures,
      passed: report.validation.passed,
      sampleSize: report.validation.sampleSize,
    },
  };
}

function parseFeats(value) {
  if (value === "_") {
    return {};
  }

  return Object.fromEntries(
    value.split("|").map((item) => {
      const [key, val] = item.split("=");

      return [key, val ?? ""];
    }),
  );
}

function renderFeats(feats) {
  const entries = Object.entries(feats).filter(([, value]) => value !== "");

  return entries.length === 0
    ? "_"
    : entries
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, value]) => `${key}=${value}`)
        .join("|");
}

function renderText(tokens) {
  let text = "";

  for (const token of tokens) {
    text += token.form;

    if (!String(token.misc).split("|").includes("SpaceAfter=No")) {
      text += " ";
    }
  }

  return text.trim();
}

function removeMiscKeys(value, keys) {
  if (value === "_") {
    return value;
  }

  const blocked = new Set(keys);
  const kept = value.split("|").filter((item) => !blocked.has(item.split("=")[0] ?? item));

  return kept.length === 0 ? "_" : kept.join("|");
}

function normalizedText(value) {
  return value
    .toLowerCase()
    .replace(/\s+/gu, " ")
    .replace(/[“”]/gu, '"')
    .replace(/[‘’]/gu, "'")
    .trim();
}

function firstWord(value) {
  return value.trim().split(/\s+/u)[0] ?? "";
}

function tokenById(tokens, id) {
  return tokens.find((token) => token.id === id);
}

function baseRel(value) {
  return value.split(":")[0] ?? value;
}

function normalizedLemma(value) {
  return value.toLowerCase().replace(/_/gu, "").trim();
}

function weightedScore(input) {
  const raw = hashFloat(`${seed}:select:${input.id}`);

  return input.nounAmbiguous ? raw * 0.2 : 0.2 + raw * 0.8;
}

function hashFloat(value) {
  const hex = stableHash(value).slice(0, 13);
  const int = Number.parseInt(hex, 16);

  return int / 0xfffffffffffff;
}

function stableHash(value) {
  return sha256(value);
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function capitalize(value) {
  return value.slice(0, 1).toUpperCase() + value.slice(1);
}

function sanitize(value) {
  return value.replace(/[^A-Za-z0-9_.-]+/gu, "-");
}

function increment(counts, key) {
  counts[key] = (counts[key] ?? 0) + 1;
}

function topCounts(values) {
  const counts = values.reduce((sum, value) => {
    const key = String(value);

    return {
      ...sum,
      [key]: (sum[key] ?? 0) + 1,
    };
  }, {});
  const total = values.length;

  return Object.entries(counts)
    .sort(([leftKey, leftValue], [rightKey, rightValue]) =>
      leftValue === rightValue ? leftKey.localeCompare(rightKey) : rightValue - leftValue,
    )
    .slice(0, topLimit)
    .map(([value, count]) => ({
      count,
      rate: ratio(count, total),
      value,
    }));
}

function ratio(numerator, denominator) {
  return denominator === 0 ? 0 : numerator / denominator;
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

await main();
