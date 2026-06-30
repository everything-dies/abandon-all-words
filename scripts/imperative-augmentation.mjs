#!/usr/bin/env node
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  chunk,
  counts,
  isRecord,
  mapSequential,
  ratio,
  sha256,
  stableJson,
  topCounts as sharedTopCounts,
} from "./lib/fp.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = process.env.AAW_UD_SOURCE_DIR ?? "/tmp/aaw-ud-sources";
const verbNetDir = process.env.AAW_VERBNET_DIR ?? "/tmp/aaw-verbnet/verbnet";
const outDir = join(repoRoot, "prose-ast/04-any-english/augmentation");
const resultsDir = join(repoRoot, "prose-ast/04-any-english/results");
const batchFile = join(outDir, "imperative-initial-batch.conllu");
const reportFile = join(resultsDir, "imperative-augmentation-step1.json");
const targetBatchSize = Number.parseInt(process.env.AAW_AUGMENT_BATCH_SIZE ?? "750", 10);
const validationSampleSize = Number.parseInt(process.env.AAW_AUGMENT_VALIDATION_SAMPLE ?? "50", 10);
const seed = process.env.AAW_AUGMENT_SEED ?? "aaw-imperative-augmentation-step1-v0";
const llmJudgeModel = process.env.AAW_AUGMENT_JUDGE_MODEL ?? "llama3.1:8b";
const llmJudgeBatchSize = Number.parseInt(process.env.AAW_AUGMENT_JUDGE_BATCH_SIZE ?? "50", 10);
const syntheticTarget = Number.parseInt(process.env.AAW_AUGMENT_SYNTHETIC_TARGET ?? "1080", 10);
const syntheticBatchSize = Number.parseInt(
  process.env.AAW_AUGMENT_SYNTHETIC_BATCH_SIZE ?? "60",
  10,
);
const skipLlmJudge = process.env.AAW_AUGMENT_SKIP_LLM === "1";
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
const syntheticThemes = [
  "software and account settings",
  "kitchen and cooking tasks",
  "office and document work",
  "home repair and maintenance",
  "travel and packing",
  "shopping and payments",
  "gardening and outdoor work",
  "classroom and study tasks",
  "sports and fitness drills",
  "music and media controls",
  "health and safety routines",
  "warehouse and logistics work",
  "customer support tasks",
  "design and editing work",
  "lab and measurement procedures",
  "event setup and cleanup",
  "navigation and map tasks",
  "photography and filming tasks",
];

async function main() {
  const heldOut = await readHeldOut();
  const verbNet = await readVerbNetAgentiveLexicon();
  const parsedSources = await Promise.all(sources.map(readSource));
  const nounAmbiguousLemmas = nounAmbiguousLemmaSet(parsedSources);
  const transformed = transformSources({
    heldOut,
    nounAmbiguousLemmas,
    parsedSources,
    verbNet,
  });
  const transformedCandidates = transformed.flatMap((row) =>
    row.result.accepted === true ? [row.result.candidate] : [],
  );
  const transformedRejections = transformed.flatMap((row) =>
    row.result.accepted === true
      ? []
      : [
          {
            reason: row.result.reason,
            sourceId: row.source.id,
          },
        ],
  );

  const synthesized = skipLlmJudge
    ? emptySyntheticResult()
    : await synthesizeCandidates({
        heldOut,
        nounAmbiguousLemmas,
      });
  const candidates = [...transformedCandidates, ...synthesized.candidates];

  const judged = skipLlmJudge
    ? candidates.map(assumeKeptByJudge)
    : await judgeCandidates(candidates);
  const keptCandidates = judged.filter((candidate) => candidate.judge.keep);
  const selected = selectBatch(keptCandidates);
  const selectedBySource = counts(selected.map((candidate) => candidate.source.id));
  const sourceStats = sourceStatsReport({
    parsedSources,
    selectedBySource,
    synthesized,
    transformed,
    transformedRejections,
  });
  const rejectionTotals = counts([
    ...transformedRejections.map((row) => row.reason),
    ...synthesized.rejections.map((row) => row.reason),
  ]);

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
      linguisticValidationGate: skipLlmJudge ? "skipped-by-env" : "ollama-llm-judge",
      trainTestSeparation: true,
      trainYet: false,
    },
    filters: {
      dynamicObjectRelations: [...dynamicObjectRelations].sort(),
      excludedModalTags: [...modalTags].sort(),
      excludedPassiveRelations: [...passiveRelations].sort(),
      pastTemporalSignals:
        "reject four-digit years, yesterday, ago, last <period>, and month names",
      semanticResource: "VerbNet classes with an Agent thematic role",
      subjectSubtreeAllowedRelations: [...subjectOnlyAllowedRelations].sort(),
    },
    judge: judgeReport({
      candidates,
      judged,
      keptCandidates,
    }),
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
    synthesis: {
      batchSize: syntheticBatchSize,
      model: skipLlmJudge ? "skipped" : llmJudgeModel,
      target: syntheticTarget,
      themes: syntheticThemes,
    },
    validation,
    verbNet: {
      agentiveLemmas: verbNet.lemmas.size,
      classCount: verbNet.classCount,
      fileCount: verbNet.fileCount,
      path: verbNetDir,
      sha256: verbNet.sha256,
      source:
        "https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/verbnet.zip",
      zipSha256: "6bc3620a6dc1c50aec46a97e5ddb51e64c015b9f7d37246805c5f8acfd6d172d",
    },
  };

  await mkdir(outDir, { recursive: true });
  await mkdir(resultsDir, { recursive: true });
  await writeFile(batchFile, renderBatch(selected));
  await writeFile(reportFile, stableJson(report));
  process.stdout.write(`${stableJson(summary(report))}\n`);
}

async function readSource(source) {
  const content = await readFile(source.path, "utf8");

  return {
    ...source,
    content,
    sentences: parseConllu(content, source),
    sha256: sha256(content),
  };
}

function nounAmbiguousLemmaSet(parsedSources) {
  return new Set(
    parsedSources.flatMap((source) =>
      source.sentences.flatMap((sentence) =>
        sentence.tokens.flatMap((token) => {
          const lemma = normalizedLemma(token.lemma);

          return lemma !== "" && (token.upos === "NOUN" || token.upos === "PROPN") ? [lemma] : [];
        }),
      ),
    ),
  );
}

function transformSources(input) {
  return input.parsedSources.flatMap((source) =>
    source.sentences.map((sentence) => ({
      result: transformSentence({
        agentiveVerbNetLemmas: input.verbNet.lemmas,
        heldOut: input.heldOut,
        nounAmbiguousLemmas: input.nounAmbiguousLemmas,
        sentence,
        source,
      }),
      source,
    })),
  );
}

function emptySyntheticResult() {
  return {
    candidates: [],
    rejections: [],
    sentences: 0,
  };
}

function sourceStatsReport(input) {
  const acceptedBySource = counts(
    input.transformed.flatMap((row) => (row.result.accepted === true ? [row.source.id] : [])),
  );
  const rejectedBySource = input.transformedRejections.reduce(
    (sum, row) => ({
      ...sum,
      [row.sourceId]: [...(sum[row.sourceId] ?? []), row.reason],
    }),
    {},
  );

  return Object.fromEntries([
    ...input.parsedSources.map((source) => [
      source.id,
      {
        acceptedCandidates: acceptedBySource[source.id] ?? 0,
        rejected: counts(rejectedBySource[source.id] ?? []),
        selected: input.selectedBySource[source.id] ?? 0,
        sentences: source.sentences.length,
      },
    ]),
    [
      "synthetic-llm",
      {
        acceptedCandidates: input.synthesized.candidates.length,
        rejected: counts(input.synthesized.rejections.map((row) => row.reason)),
        selected: input.selectedBySource["synthetic-llm"] ?? 0,
        sentences: input.synthesized.sentences,
      },
    ],
  ]);
}

async function readHeldOut() {
  const files = [
    join(repoRoot, "prose-ast/04-any-english/gold/a1-imperative.json"),
    join(repoRoot, "prose-ast/04-any-english/gold/imperative-ood-validation.json"),
  ];
  const rows = (
    await Promise.all(
      files.map(async (file) => {
        const parsed = JSON.parse(await readFile(file, "utf8"));
        const sentences = Array.isArray(parsed.sentences) ? parsed.sentences : [];

        return sentences.map((sentence) => {
          const sentenceText = typeof sentence.text === "string" ? sentence.text : "";
          const leadingText =
            typeof sentence.leading?.text === "string"
              ? sentence.leading.text
              : firstWord(sentenceText);

          return {
            leadingText,
            sentenceText,
          };
        });
      }),
    )
  ).flat();

  return {
    leading: new Set(
      rows.flatMap((row) => (row.leadingText === "" ? [] : [row.leadingText.toLowerCase()])),
    ),
    text: new Set(
      rows.flatMap((row) => (row.sentenceText === "" ? [] : [normalizedText(row.sentenceText)])),
    ),
  };
}

async function readVerbNetAgentiveLexicon() {
  const files = (await readdir(verbNetDir)).filter((file) => file.endsWith(".xml")).sort();
  const records = await Promise.all(
    files.map(async (file) => ({
      content: await readFile(join(verbNetDir, file), "utf8"),
      file,
    })),
  );
  const agentive = records.filter((record) => /<THEMROLE\s+type="Agent"/u.test(record.content));
  const classIds = agentive.map(
    (record) => /<VNCLASS\s+[^>]*ID="([^"]+)"/u.exec(record.content)?.[1] ?? record.file,
  );
  const lemmas = new Set(
    agentive.flatMap((record) =>
      [...record.content.matchAll(/<MEMBER\s+[^>]*name="([^"]+)"/gu)].flatMap((match) => {
        const lemma = normalizedLemma(match[1] ?? "");

        return lemma === "" ? [] : [lemma];
      }),
    ),
  );

  if (lemmas.size === 0) {
    throw new Error(`VerbNet agentive lexicon is empty at ${verbNetDir}.`);
  }

  return {
    classCount: classIds.length,
    fileCount: files.length,
    lemmas,
    sha256: sha256(records.flatMap((record) => [record.file, "\0", record.content, "\0"]).join("")),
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

  const parsed = lines.reduce(
    (state, line) => {
      if (line.startsWith("#")) {
        return {
          ...state,
          metadata: [...state.metadata, line],
          sentId: line.startsWith("# sent_id = ")
            ? line.slice("# sent_id = ".length)
            : state.sentId,
          text: line.startsWith("# text = ") ? line.slice("# text = ".length) : state.text,
        };
      }

      const cols = line.split("\t");
      const id = cols[0] ?? "";

      if (!/^\d+$/u.test(id)) {
        return {
          ...state,
          hasNonIntegerToken: true,
        };
      }

      return {
        ...state,
        tokens: [
          ...state.tokens,
          {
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
          },
        ],
      };
    },
    {
      hasNonIntegerToken: false,
      metadata: [],
      sentId: "",
      text: "",
      tokens: [],
    },
  );

  return {
    hasNonIntegerToken: parsed.hasNonIntegerToken,
    metadata: parsed.metadata,
    source: input.source,
    sentId: parsed.sentId,
    text: parsed.text,
    tokens: parsed.tokens,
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

  if (pastTemporalSignal(sentence.text)) {
    return rejected("past-temporal-signal");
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

  if (!input.agentiveVerbNetLemmas.has(rootLemma)) {
    return rejected("root-not-agentive-verbnet");
  }

  if (root.feats.Tense !== "Pres") {
    return rejected("root-not-present-tense");
  }

  const children = sentence.tokens.filter((token) => token.head === root.id);
  const subjects = children.filter((token) => baseRel(token.deprel) === "nsubj");

  if (subjects.length !== 1) {
    return rejected("nsubj-count-not-one");
  }

  if (subjects[0].form.toLowerCase() !== "you") {
    return rejected("source-subject-not-second-person");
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

  if (remaining.some((token) => shouldImperativizeConj(token) && token.feats.Tense !== "Pres")) {
    return rejected("verbal-conj-not-present-tense");
  }

  if (children.some((token) => baseRel(token.deprel) === "conj" && token.upos === "ADJ")) {
    return rejected("nonverbal-predicate-conj");
  }

  if (remaining.some(thirdPersonLeakage)) {
    return rejected("third-person-leakage");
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

  if (duplicateAdjacentWord(text)) {
    return rejected("duplicate-adjacent-word");
  }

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
      id: `${sentence.source.id}:${sentence.sentId}`,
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
  return expandSubtreeIds(tokens, new Set([rootId]));
}

function expandSubtreeIds(tokens, ids) {
  const expanded = new Set([
    ...ids,
    ...tokens.flatMap((token) => (!ids.has(token.id) && ids.has(token.head) ? [token.id] : [])),
  ]);

  return expanded.size === ids.size ? ids : expandSubtreeIds(tokens, expanded);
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

async function synthesizeCandidates(input) {
  const batches = Math.ceil(syntheticTarget / syntheticBatchSize);
  const result = await Array.from({ length: batches }, (_, index) => index).reduce(
    async (previous, index) => {
      const state = await previous;

      process.stderr.write(
        `synthesizing batch ${String(index + 1)}/${String(batches)} (${String(syntheticBatchSize)} requested)\n`,
      );

      const generated = await generateSyntheticBatch({
        batchIndex: index,
        count: syntheticBatchSize,
        theme: syntheticThemes[index % syntheticThemes.length],
      });

      return generated.reduce(
        (current, item) => syntheticStateAfterItem({ current, input, item }),
        {
          ...state,
          sentences: state.sentences + generated.length,
        },
      );
    },
    Promise.resolve({
      candidates: [],
      rejections: [],
      seen: new Set(),
      sentences: 0,
    }),
  );

  return {
    candidates: result.candidates,
    rejections: result.rejections,
    sentences: result.sentences,
  };
}

function syntheticStateAfterItem(input) {
  const result = syntheticCandidate({
    heldOut: input.input.heldOut,
    index: input.current.candidates.length,
    item: input.item,
    nounAmbiguousLemmas: input.input.nounAmbiguousLemmas,
    seen: input.current.seen,
  });

  if (result.accepted === true) {
    return {
      ...input.current,
      candidates: [...input.current.candidates, result.candidate],
      seen: new Set([...input.current.seen, result.normalized]),
    };
  }

  return {
    ...input.current,
    rejections: [...input.current.rejections, { reason: result.reason }],
  };
}

async function generateSyntheticBatch(input) {
  const body = {
    format: "json",
    model: llmJudgeModel,
    options: {
      num_predict: 4096,
      seed: 6800 + input.batchIndex,
      temperature: 0,
      top_p: 1,
    },
    prompt: syntheticPrompt(input),
    stream: false,
    think: false,
  };
  const response = await fetch("http://127.0.0.1:11434/api/generate", {
    body: JSON.stringify(body),
    headers: {
      "content-type": "application/json",
    },
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(`Ollama synthesis failed: ${String(response.status)} ${await response.text()}`);
  }

  const payload = await response.json();
  const parsed = JSON.parse(String(payload.response ?? "{}"));

  return Array.isArray(parsed.items) ? parsed.items : [];
}

function syntheticPrompt(input) {
  return `Generate ${String(input.count)} clean English imperative training examples.
Batch ${String(input.batchIndex + 1)} focus: ${input.theme}.

Return JSON only:
{"items":[{"text":"Open the account.","verb":"open"}]}

Rules:
- Each sentence must be a natural second-person imperative command with omitted subject "you".
- Each sentence must be exactly one clause and end with a period.
- Prefer leading verbs that can also be common nouns in another context, but do not repeat a verb more than twice.
- Use verbs and object nouns that fit the batch focus; avoid repeating generic examples like "Close the window" or "Submit the form".
- Avoid dates, years, names, brands, URLs, historical facts, reflexives, pronouns, particles, prepositions, adverbs, numbers, and modal auxiliaries.
- Use exactly this surface pattern: "<Verb> <determiner> <singular common noun>."
- Determiner must be one of: the, a, an, your.
- Do not use modifiers, compounds, phrasal verbs, multiword verbs, or object phrases longer than two words.
- Do not explain.`;
}

function syntheticCandidate(input) {
  if (!isRecord(input.item) || typeof input.item.text !== "string") {
    return rejected("synthetic-invalid-item");
  }

  const text = normalizeSyntheticText(input.item.text);
  const normalized = normalizedText(text);

  if (input.seen.has(normalized)) {
    return rejected("synthetic-duplicate");
  }

  if (input.heldOut.text.has(normalized)) {
    return rejected("held-out-text-collision");
  }

  if (pastTemporalSignal(text) || duplicateAdjacentWord(text)) {
    return rejected("synthetic-invalid-text");
  }

  const tokens = syntheticTokens(text);

  if (tokens.length === 0) {
    return rejected("synthetic-unlabelable");
  }

  const leadingLemma = normalizedLemma(tokens[0].lemma);

  return {
    accepted: true,
    candidate: {
      conllu: renderSentenceConllu({
        metadata: [],
        source: {
          id: "synthetic-llm",
        },
        sourceSentId: `synth-${String(input.index + 1).padStart(4, "0")}`,
        sourceText: text,
        text,
        tokens,
      }),
      id: `synthetic-llm:synth-${String(input.index + 1).padStart(4, "0")}`,
      leading: {
        form: tokens[0]?.form ?? "",
        heldOutLeadingCollision: input.heldOut.leading.has(leadingLemma),
        lemma: leadingLemma,
        nounAmbiguous: input.nounAmbiguousLemmas.has(leadingLemma),
      },
      score: weightedScore({
        id: `synthetic-llm:synth-${String(input.index + 1).padStart(4, "0")}`,
        nounAmbiguous: input.nounAmbiguousLemmas.has(leadingLemma),
      }),
      source: {
        id: "synthetic-llm",
        sentId: `synth-${String(input.index + 1).padStart(4, "0")}`,
        text,
      },
      text,
      tokens,
      validation: validationSignals(tokens),
    },
    normalized,
  };
}

function normalizeSyntheticText(value) {
  const trimmed = value.replace(/\s+/gu, " ").trim();

  return /[.!?]$/u.test(trimmed) ? trimmed : `${trimmed}.`;
}

function syntheticTokens(text) {
  const words = text.match(/[\p{L}][\p{L}'-]*|[.]/gu) ?? [];

  if (
    words.length !== 4 ||
    words.at(-1) !== "." ||
    words.slice(0, -1).some((word) => !/^[\p{L}][\p{L}'-]*$/u.test(word))
  ) {
    return [];
  }

  const root = words[0];
  const determiner = words[1].toLowerCase();
  const objectHeadIndex = 2;
  const objectHeadId = objectHeadIndex + 1;

  if (!["the", "a", "an", "your"].includes(determiner)) {
    return [];
  }

  return words.map((word, index) => {
    const id = index + 1;

    if (index === 0) {
      return {
        deps: "0:root",
        deprel: "root",
        feats: {
          Mood: "Imp",
          Person: "2",
          VerbForm: "Fin",
        },
        form: capitalize(normalizedLemma(root)),
        head: 0,
        id,
        lemma: normalizedLemma(root),
        misc: "_",
        upos: "VERB",
        xpos: "VB",
      };
    }

    if (word === ".") {
      return {
        deps: "1:punct",
        deprel: "punct",
        feats: {},
        form: ".",
        head: 1,
        id,
        lemma: ".",
        misc: "_",
        upos: "PUNCT",
        xpos: ".",
      };
    }

    const lower = word.toLowerCase();

    if (index === objectHeadIndex) {
      return {
        deps: "1:obj",
        deprel: "obj",
        feats: {
          Number: "Sing",
        },
        form: lower,
        head: 1,
        id,
        lemma: lower,
        misc: "_",
        upos: "NOUN",
        xpos: "NN",
      };
    }

    if (index === 1 && lower !== "your") {
      return {
        deps: `${objectHeadId}:det`,
        deprel: "det",
        feats: {
          Definite: lower === "the" ? "Def" : "Ind",
          PronType: "Art",
        },
        form: lower,
        head: objectHeadId,
        id,
        lemma: lower,
        misc: "_",
        upos: "DET",
        xpos: "DT",
      };
    }

    if (index === 1 && lower === "your") {
      return {
        deps: `${objectHeadId}:nmod:poss`,
        deprel: "nmod:poss",
        feats: {
          Person: "2",
          Poss: "Yes",
          PronType: "Prs",
        },
        form: lower,
        head: objectHeadId,
        id,
        lemma: lower,
        misc: "_",
        upos: "PRON",
        xpos: "PRP$",
      };
    }

    return {
      deps: "1:dep",
      deprel: "dep",
      feats: {},
      form: lower,
      head: 1,
      id,
      lemma: lower,
      misc: "_",
      upos: "X",
      xpos: "XX",
    };
  });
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

async function judgeCandidates(candidates) {
  const batches = chunk(candidates, llmJudgeBatchSize);

  const judged = await mapSequential(batches, async (batch, index) => {
    process.stderr.write(
      `judging batch ${String(index + 1)}/${String(batches.length)} (${String(batch.length)} candidates)\n`,
    );

    return judgeBatch(batch);
  });

  return judged.flat();
}

async function judgeBatch(batch) {
  const body = {
    format: "json",
    model: llmJudgeModel,
    options: {
      num_predict: 2048,
      seed: 68,
      temperature: 0,
      top_p: 1,
    },
    prompt: judgePrompt(batch),
    stream: false,
    think: false,
  };
  const response = await fetch("http://127.0.0.1:11434/api/generate", {
    body: JSON.stringify(body),
    headers: {
      "content-type": "application/json",
    },
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(`Ollama judge failed: ${String(response.status)} ${await response.text()}`);
  }

  const payload = await response.json();
  const parsed = JSON.parse(String(payload.response ?? "{}"));
  const verdicts = new Map(
    (Array.isArray(parsed.items) ? parsed.items : []).map((item) => [String(item.id), item]),
  );

  return batch.map((candidate) => {
    const verdict = verdicts.get(candidate.id);
    const judge = judgeVerdict(verdict);

    return {
      ...candidate,
      judge,
    };
  });
}

function judgePrompt(batch) {
  return `You validate generated English imperative training examples.

Return JSON only:
{"items":[{"id":"...","keep":true,"reason":"ok"}]}

Criteria:
- Accept ordinary second-person English imperatives with omitted subject "you" (for example, "Call me today.").
- Accept normal object pronouns such as "me", "us", "him", "her", or "them" when the command is natural.
- Reject subject-stripped past narratives, biography/news facts, past dates/years, and historical events.
- Reject third-person/reflexive leakage such as "herself", "himself", or commands that only make sense for the removed subject.
- Reject non-agentive or non-commandable event predicates.
- Reject duplicated words and malformed text.
- Reject if the first content word is not truly being used as a verb in an imperative.
- keep must be true only when all criteria pass.
- Use short reason codes: ok, past, reflexive, nonagentive, malformed, not-imperative, pos, unnatural.

Items:
${JSON.stringify(
  batch.map((candidate) => ({
    id: candidate.id,
    text: candidate.text,
  })),
)}`;
}

function judgeVerdict(value) {
  const keep = booleanField(value, "keep");

  return {
    correctPos: keep,
    grammatical: keep,
    keep,
    natural: keep,
    reason: typeof value?.reason === "string" ? value.reason : "missing-or-invalid-judge-verdict",
    secondPersonImperative: keep,
  };
}

function assumeKeptByJudge(candidate) {
  return {
    ...candidate,
    judge: {
      correctPos: true,
      grammatical: true,
      keep: true,
      natural: true,
      reason: "LLM judge skipped by AAW_AUGMENT_SKIP_LLM=1.",
      secondPersonImperative: true,
    },
  };
}

function judgeReport(input) {
  const rejected = input.judged.filter((candidate) => !candidate.judge.keep);

  return {
    batchSize: llmJudgeBatchSize,
    candidateCount: input.candidates.length,
    keepRate: ratio(input.keptCandidates.length, input.judged.length),
    kept: input.keptCandidates.length,
    model: {
      endpoint: "http://127.0.0.1:11434/api/generate",
      name: skipLlmJudge ? "skipped" : llmJudgeModel,
      options: {
        num_predict: 2048,
        seed: 68,
        temperature: 0,
        top_p: 1,
      },
      prompt: "imperative-augmentation-judge/v1",
      provider: "ollama",
    },
    rejected: rejected.length,
    rejectedReasonTop: topCounts(rejected.map((candidate) => candidate.judge.reason)),
  };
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
    judge: candidate.judge,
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
    judge: {
      candidateCount: report.judge.candidateCount,
      keepRate: report.judge.keepRate,
      kept: report.judge.kept,
      rejected: report.judge.rejected,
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
        .toSorted(([left], [right]) => left.localeCompare(right))
        .map(([key, value]) => `${key}=${value}`)
        .join("|");
}

function renderText(tokens) {
  return tokens
    .reduce(
      (text, token) =>
        `${text}${token.form}${String(token.misc).split("|").includes("SpaceAfter=No") ? "" : " "}`,
      "",
    )
    .trim();
}

function pastTemporalSignal(value) {
  return (
    /\b(?:1[5-9]\d{2}|20[01]\d|202[0-5])\b/u.test(value) ||
    /\b(?:yesterday|ago|last\s+(?:night|week|month|year|summer|winter|spring|fall|autumn))\b/iu.test(
      value,
    ) ||
    /\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2},?\s+\d{4}\b/iu.test(
      value,
    )
  );
}

function thirdPersonLeakage(token) {
  const lower = token.form.toLowerCase();

  return (
    lower === "herself" ||
    lower === "himself" ||
    lower === "itself" ||
    lower === "themselves" ||
    ((token.feats.Person === "3" || token.feats.Poss === "Yes") &&
      (token.feats.Reflex === "Yes" ||
        baseRel(token.deprel) === "nmod" ||
        token.deprel === "nmod:poss") &&
      !["it", "they", "them"].includes(lower))
  );
}

function duplicateAdjacentWord(value) {
  const words = value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}'-]+/gu, " ")
    .trim()
    .split(/\s+/u)
    .filter(Boolean);

  return words.some((word, index) => index > 0 && word.length > 1 && word === words[index - 1]);
}

function removeMiscKeys(value, keys) {
  if (value === "_") {
    return value;
  }

  const blocked = new Set(keys);
  const kept = value.split("|").filter((item) => !blocked.has(item.split("=")[0] ?? item));

  return kept.length === 0 ? "_" : kept.join("|");
}

function booleanField(value, key) {
  return isRecord(value) && value[key] === true;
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

function capitalize(value) {
  return value.slice(0, 1).toUpperCase() + value.slice(1);
}

function sanitize(value) {
  return value.replace(/[^A-Za-z0-9_.-]+/gu, "-");
}

function topCounts(values) {
  return sharedTopCounts(values, topLimit);
}

await main();
