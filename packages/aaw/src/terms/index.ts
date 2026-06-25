import path from "node:path";

import { groupBy, sortBy, uniq, uniqBy } from "lodash-es";

import { sectionize } from "@aaw/markdown/tree/sectionize";
import type { SemanticNode, SemanticTree } from "@aaw/markdown/tree/types";

import type {
  IndexInput,
  TermAlias,
  TermDiagnostic,
  TermEntry,
  TermIndex,
  TermLink,
  TermMatch,
  TermRelationship,
  TermSection,
} from "./types.js";

type EntryDraft = TermEntry;

type TargetIndex = ReadonlyMap<string, Pick<TermEntry, "id" | "term">>;

type OccurrencesInput = {
  haystack: string;
  needle: string;
  from?: number;
};

type ScanAlias = TermAlias;

const defaultLanguage = "en";
const aliasPrefix = "aliases:";
const referenceSegment = "reference";
const readme = "readme.md";

export function index(input: IndexInput): TermIndex {
  const language = input.language ?? defaultLanguage;
  const trees = input.documents.map((document) => sectionize({ document, language }));
  const drafts = trees.flatMap(entryDraft);
  const targets = targetIndex(drafts);
  const linked = drafts.map((entry) => linkTargets({ entry, targets }));
  const referenceAliases = trees.flatMap((tree) => aliasesFromReference({ tree, targets }));
  const aliases = aliasesFor({ entries: linked, referenceAliases });
  const entries = linked.map((entry) => withAliases({ aliases, entry }));

  return {
    schemaVersion: "terms/v0",
    language,
    diagnostics: diagnostics({ aliases, entries }),
    entries: sortBy(entries, (entry) => entry.term.toLowerCase()),
    aliases: sortBy(aliases, (alias) => alias.normalized),
    relationships: sortBy(
      entries.flatMap((entry) => entry.relationships),
      (relationship) => relationship.id,
    ),
    links: sortBy(
      entries.flatMap((entry) => entry.links),
      (link) => link.id,
    ),
  };
}

export function find(input: { index: TermIndex; text: string }): TermEntry[] {
  const normalized = normalize(input.text);
  const termIds = uniq(
    input.index.aliases
      .filter((alias) => alias.normalized === normalized)
      .map((alias) => alias.termId),
  );

  return input.index.entries.filter((entry) => termIds.includes(entry.id));
}

export function scan(input: { index: TermIndex; text: string }): TermMatch[] {
  const haystack = input.text.toLowerCase();
  const aliases = sortBy(
    uniqBy(
      input.index.aliases.flatMap(scanAliases),
      (alias) => `${alias.termId}:${alias.normalized}`,
    ),
    (alias) => -alias.text.length,
  ).filter((alias) => alias.text.length > 0);
  const candidates = aliases.flatMap((alias) =>
    occurrences({ haystack, needle: alias.text.toLowerCase() })
      .filter((start) =>
        bounded({
          end: start + alias.text.length,
          start,
          text: input.text,
        }),
      )
      .map((start) => ({
        termId: alias.termId,
        term: alias.term,
        alias: alias.text,
        text: input.text.slice(start, start + alias.text.length),
        start,
        end: start + alias.text.length,
        source: alias.source,
      })),
  );

  return sortBy(longest(candidates), [
    (match) => match.start,
    (match) => -(match.end - match.start),
    (match) => match.term,
  ]);
}

export function normalize(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/gu, " ");
}

function scanAliases(alias: TermAlias): ScanAlias[] {
  const plural = pluralAlias(alias);

  return plural === undefined ? [alias] : [alias, plural];
}

function pluralAlias(alias: TermAlias): ScanAlias | undefined {
  const text = pluralize(alias.text);

  return text === alias.text
    ? undefined
    : {
        ...alias,
        text,
        normalized: normalize(text),
      };
}

function pluralize(text: string): string {
  const match = /^(.*?)([\p{L}]+)$/u.exec(text);
  const prefix = match?.[1];
  const word = match?.[2];

  return prefix === undefined || word === undefined ? text : `${prefix}${pluralWord(word)}`;
}

function pluralWord(word: string): string {
  const lower = word.toLowerCase();

  if (lower.endsWith("s")) {
    return word;
  }

  if (/[^aeiou]y$/iu.test(word)) {
    return `${word.slice(0, -1)}ies`;
  }

  if (/(s|x|z|ch|sh)$/iu.test(word)) {
    return `${word}es`;
  }

  return `${word}s`;
}

function entryDraft(tree: SemanticTree): EntryDraft[] {
  const concept = firstSection(tree.root);

  if (concept === undefined || ignored(tree)) {
    return [];
  }

  const direct = directStatements(concept);
  const aliasStatement = direct.find((statement) => aliasLine(statement.text));
  const definition = definitionText(direct);
  const aliases = aliasStatement === undefined ? [] : splitAliases(aliasStatement.text);
  const sourceId = pathKey(tree.source.path);

  return [
    {
      id: sourceId,
      term: concept.text,
      normalized: normalize(concept.text),
      aliases: entryAliases({ aliases, term: concept.text }),
      source: {
        path: tree.source.path,
        anchor: concept.anchor,
      },
      sections: childSections(concept).map(sectionRecord),
      relationships: relationshipSection(concept).flatMap((section) =>
        directStatements(section).flatMap((statement) =>
          relationship({
            sourceId,
            statement,
          }),
        ),
      ),
      links: descendants(concept)
        .filter(linkNode)
        .map((node) => link({ node, sourceId })),
      ...(definition === undefined ? {} : { definition }),
    },
  ];
}

function linkTargets(input: { entry: EntryDraft; targets: TargetIndex }): TermEntry {
  return {
    ...input.entry,
    relationships: input.entry.relationships.map((relationship) =>
      resolveRelationship({
        relationship,
        sourcePath: input.entry.source.path,
        targets: input.targets,
      }),
    ),
    links: input.entry.links.map((link) =>
      resolveLink({ link, sourcePath: input.entry.source.path, targets: input.targets }),
    ),
  };
}

function aliasesFromReference(input: { tree: SemanticTree; targets: TargetIndex }): TermAlias[] {
  if (!reference(input.tree)) {
    return [];
  }

  return descendants(input.tree.root)
    .filter((node) => node.kind === "statement")
    .flatMap((statement) =>
      referenceAlias({
        statement,
        targets: input.targets,
        tree: input.tree,
      }),
    );
}

function referenceAlias(input: {
  statement: SemanticNode;
  targets: TargetIndex;
  tree: SemanticTree;
}): TermAlias[] {
  const target = firstLink(input.statement);
  const url = target === undefined ? undefined : urlFor(target);
  const resolved =
    target === undefined || url === undefined
      ? undefined
      : input.targets.get(targetPath({ sourcePath: input.tree.source.path, url }));

  if (
    target === undefined ||
    url === undefined ||
    resolved === undefined ||
    !input.statement.text.startsWith(`${target.text}:`)
  ) {
    return [];
  }

  return [
    {
      termId: resolved.id,
      term: resolved.term,
      text: target.text,
      normalized: normalize(target.text),
      source: "reference",
      anchor: target.anchor,
    },
  ];
}

function aliasesFor(input: { entries: TermEntry[]; referenceAliases: TermAlias[] }): TermAlias[] {
  return uniqBy(
    [...input.entries.flatMap(entryAliasRecords), ...input.referenceAliases].filter(
      (alias) => alias.text.length > 0,
    ),
    (alias) => `${alias.termId}:${alias.normalized}:${alias.source}`,
  );
}

function entryAliasRecords(entry: TermEntry): TermAlias[] {
  return [
    {
      termId: entry.id,
      term: entry.term,
      text: entry.term,
      normalized: entry.normalized,
      source: "canonical",
      anchor: entry.source.anchor,
    },
    ...entry.aliases.map((text) => ({
      termId: entry.id,
      term: entry.term,
      text,
      normalized: normalize(text),
      source: "aliases" as const,
      anchor: entry.source.anchor,
    })),
  ];
}

function withAliases(input: { aliases: TermAlias[]; entry: TermEntry }): TermEntry {
  return {
    ...input.entry,
    aliases: sortBy(
      uniq(
        input.aliases
          .filter((alias) => alias.termId === input.entry.id && alias.source !== "canonical")
          .map((alias) => alias.text),
      ),
      (alias) => alias.toLowerCase(),
    ),
  };
}

function diagnostics(input: { aliases: TermAlias[]; entries: TermEntry[] }): TermDiagnostic[] {
  return [...duplicateTerms(input.entries), ...conflictingAliases(input.aliases)];
}

function duplicateTerms(entries: TermEntry[]): TermDiagnostic[] {
  return Object.values(groupBy(entries, (entry) => entry.normalized))
    .filter((group) => group.length > 1)
    .flatMap((group) => {
      const first = group[0];

      return first === undefined
        ? []
        : [
            {
              id: `term.duplicate:${first.normalized}`,
              severity: "warning" as const,
              code: "term.duplicate",
              message: `Multiple glossary entries use the term "${first.term}".`,
              anchor: first.source.anchor,
              entries: group.map((entry) => entry.id),
            },
          ];
    });
}

function conflictingAliases(aliases: TermAlias[]): TermDiagnostic[] {
  return Object.values(groupBy(aliases, (alias) => alias.normalized))
    .filter((group) => uniq(group.map((alias) => alias.termId)).length > 1)
    .flatMap((group) => {
      const first = group[0];

      return first === undefined
        ? []
        : [
            {
              id: `term.alias.conflict:${first.normalized}`,
              severity: "warning" as const,
              code: "term.alias.conflict",
              message: `Glossary alias "${first.text}" points to multiple entries.`,
              ...(first.anchor === undefined ? {} : { anchor: first.anchor }),
              entries: uniq(group.map((alias) => alias.termId)),
            },
          ];
    });
}

function relationship(input: { sourceId: string; statement: SemanticNode }): TermRelationship[] {
  const target = firstLink(input.statement);
  const targetUrl = target === undefined ? undefined : urlFor(target);

  if (target === undefined || targetUrl === undefined) {
    return [];
  }

  const details = relationshipDetails({ statement: input.statement, target });

  return [
    {
      id: input.statement.id,
      sourceId: input.sourceId,
      label: details.label,
      text: input.statement.text,
      targetText: target.text,
      targetUrl,
      anchor: input.statement.anchor,
      ...(details.description === undefined ? {} : { description: details.description }),
    },
  ];
}

function relationshipDetails(input: { statement: SemanticNode; target: SemanticNode }): {
  label: string;
  description?: string;
} {
  const index = input.statement.text.indexOf(input.target.text);
  const start = index < 0 ? 0 : index;
  const end = start + input.target.text.length;
  const label = cleanLabel(input.statement.text.slice(0, start));
  const description = input.statement.text.slice(end).replace(/^:\s*/u, "").trim();

  return {
    label,
    ...(description.length === 0 ? {} : { description }),
  };
}

function resolveRelationship(input: {
  relationship: TermRelationship;
  sourcePath: string;
  targets: TargetIndex;
}): TermRelationship {
  const target = input.targets.get(
    targetPath({ sourcePath: input.sourcePath, url: input.relationship.targetUrl }),
  );

  return {
    ...input.relationship,
    ...(target === undefined ? {} : { targetId: target.id, targetTerm: target.term }),
  };
}

function resolveLink(input: {
  link: TermLink;
  sourcePath: string;
  targets: TargetIndex;
}): TermLink {
  const target = input.targets.get(
    targetPath({ sourcePath: input.sourcePath, url: input.link.url }),
  );

  return {
    ...input.link,
    ...(target === undefined ? {} : { targetId: target.id, targetTerm: target.term }),
  };
}

function link(input: { node: SemanticNode; sourceId: string }): TermLink {
  const url = urlFor(input.node);

  return {
    id: input.node.id,
    sourceId: input.sourceId,
    text: input.node.text,
    url: url ?? "",
    anchor: input.node.anchor,
  };
}

function sectionRecord(section: SemanticNode): TermSection {
  const text = directStatements(section)
    .map((statement) => statement.text)
    .join(" ");

  return {
    title: section.text,
    anchor: section.anchor,
    text,
    ...(section.role === undefined ? {} : { role: section.role }),
  };
}

function targetIndex(entries: TermEntry[]): TargetIndex {
  return new Map(entries.map((entry) => [pathKey(entry.source.path), entry]));
}

function targetPath(input: { sourcePath: string; url: string }): string {
  return pathKey(
    path.posix.join(path.posix.dirname(pathKey(input.sourcePath)), stripHash(input.url)),
  );
}

function pathKey(filePath: string): string {
  return path.posix.normalize(toPosix(filePath)).replace(/^\.\//u, "");
}

function stripHash(url: string): string {
  return url.split("#")[0] ?? url;
}

function entryAliases(input: { aliases: string[]; term: string }): string[] {
  const normalizedTerm = normalize(input.term);

  return uniqBy(input.aliases, normalize).filter((alias) => normalize(alias) !== normalizedTerm);
}

function splitAliases(text: string): string[] {
  return text
    .slice(aliasPrefix.length)
    .split(",")
    .map((alias) => alias.trim())
    .filter((alias) => alias.length > 0);
}

function definitionText(statements: SemanticNode[]): string | undefined {
  const aliasIndex = statements.findIndex((statement) => aliasLine(statement.text));
  const definition = statements
    .slice(0, aliasIndex < 0 ? statements.length : aliasIndex)
    .map((statement) => statement.text)
    .join(" ")
    .trim();

  return definition.length === 0 ? undefined : definition;
}

function firstSection(node: SemanticNode): SemanticNode | undefined {
  return node.children.find((child) => child.kind === "section");
}

function childSections(node: SemanticNode): SemanticNode[] {
  return node.children.filter((child) => child.kind === "section");
}

function relationshipSection(node: SemanticNode): SemanticNode[] {
  return childSections(node).filter((section) => normalize(section.text) === "relationships");
}

function directStatements(node: SemanticNode): SemanticNode[] {
  return node.children
    .filter((child) => child.kind === "statementList")
    .flatMap((list) => list.children.filter((child) => child.kind === "statement"));
}

function descendants(node: SemanticNode): SemanticNode[] {
  return [node, ...node.children.flatMap(descendants)];
}

function firstLink(node: SemanticNode): SemanticNode | undefined {
  return node.children.find(linkNode);
}

function linkNode(node: SemanticNode): boolean {
  return node.kind === "link";
}

function urlFor(node: SemanticNode): string | undefined {
  const value = node.meta?.["url"];

  return typeof value === "string" ? value : undefined;
}

function aliasLine(text: string): boolean {
  return text.trim().toLowerCase().startsWith(aliasPrefix);
}

function cleanLabel(text: string): string {
  return text
    .trim()
    .replace(/[:-]+$/u, "")
    .trim();
}

function ignored(tree: SemanticTree): boolean {
  return basename(tree.source.path) === readme || reference(tree);
}

function reference(tree: SemanticTree): boolean {
  return pathKey(tree.source.path).split(path.posix.sep).includes(referenceSegment);
}

function basename(filePath: string): string {
  return path.posix.basename(pathKey(filePath)).toLowerCase();
}

function toPosix(filePath: string): string {
  return filePath.split(path.sep).join(path.posix.sep);
}

function occurrences(input: OccurrencesInput): number[] {
  const from = input.from ?? 0;
  const index = input.haystack.indexOf(input.needle, from);

  return index < 0
    ? []
    : [
        index,
        ...occurrences({
          haystack: input.haystack,
          needle: input.needle,
          from: index + input.needle.length,
        }),
      ];
}

function longest(matches: TermMatch[]): TermMatch[] {
  return sortBy(matches, [(match) => -(match.end - match.start), (match) => match.start]).reduce<
    TermMatch[]
  >(
    (accepted, match) =>
      accepted.some((item) => overlaps(item, match)) ? accepted : [...accepted, match],
    [],
  );
}

function overlaps(left: TermMatch, right: TermMatch): boolean {
  return !sameSpan(left, right) && left.start < right.end && right.start < left.end;
}

function sameSpan(left: TermMatch, right: TermMatch): boolean {
  return left.start === right.start && left.end === right.end;
}

function bounded(input: { text: string; start: number; end: number }): boolean {
  return !word(input.text[input.start - 1]) && !word(input.text[input.end]);
}

function word(char: string | undefined): boolean {
  return char === undefined ? false : /[\p{L}\p{N}_]/u.test(char);
}
