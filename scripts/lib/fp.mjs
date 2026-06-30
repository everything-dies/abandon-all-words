import { createHash } from "node:crypto";

export function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function ratio(numerator, denominator) {
  return denominator === 0 ? 0 : numerator / denominator;
}

export function counts(items) {
  return Object.fromEntries(
    Object.entries(
      items.reduce(
        (sum, item) => ({
          ...sum,
          [String(item)]: (sum[String(item)] ?? 0) + 1,
        }),
        {},
      ),
    ).sort(([left], [right]) => left.localeCompare(right)),
  );
}

export function topCounts(items, limit, keyName = "value", rateName = "rate") {
  return Object.entries(counts(items))
    .map(([key, count]) => ({
      count,
      [keyName]: key,
      [rateName]: ratio(count, items.length),
    }))
    .sort((left, right) => right.count - left.count || left[keyName].localeCompare(right[keyName]))
    .slice(0, limit);
}

export function groupBy(items, keyFor) {
  return items.reduce((sum, item) => {
    const key = keyFor(item);

    return {
      ...sum,
      [key]: [...(sum[key] ?? []), item],
    };
  }, {});
}

export function chunk(items, size) {
  return items.length === 0 ? [] : [items.slice(0, size), ...chunk(items.slice(size), size)];
}

export async function mapSequential(items, callback) {
  return items.reduce(
    async (previous, item, index) => [...(await previous), await callback(item, index)],
    Promise.resolve([]),
  );
}

export function nodeList(node, include) {
  return [
    ...(include(node) ? [node] : []),
    ...(node?.edges ?? []).flatMap((edge) => nodeList(edge.node, include)),
  ];
}

export function stableJson(value) {
  return `${JSON.stringify(stable(value), null, 2)}\n`;
}

export function stable(value) {
  if (Array.isArray(value)) {
    return value.map(stable);
  }

  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, stable(item)]),
    );
  }

  return value;
}

export function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}
