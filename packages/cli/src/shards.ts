export type ShardInput<Item, Output> = {
  concurrency: number;
  items: Item[];
  run: (item: Item) => Promise<Output>;
};

type IndexedOutput<Output> = {
  index: number;
  output: Output;
};

type IndexedItem<Item> = {
  index: number;
  item: Item;
};

export async function runDocumentShards<Item, Output>(
  input: ShardInput<Item, Output>,
): Promise<Output[]> {
  const indexed = input.items.map((item, index) => ({ index, item }));
  const shards = shardItems({
    concurrency: input.concurrency,
    items: indexed,
  });
  const results = await Promise.all(
    shards.map((shard) =>
      runShard({
        items: shard,
        run: input.run,
      }),
    ),
  );

  return results
    .flat()
    .sort((left, right) => left.index - right.index)
    .map((result) => result.output);
}

function runShard<Item, Output>(input: {
  items: IndexedItem<Item>[];
  run: (item: Item) => Promise<Output>;
}): Promise<IndexedOutput<Output>[]> {
  const [head, ...tail] = input.items;

  if (head === undefined) {
    return Promise.resolve([]);
  }

  return input.run(head.item).then((output) =>
    runShard({
      items: tail,
      run: input.run,
    }).then((rest) => [{ index: head.index, output }, ...rest]),
  );
}

function shardItems<Item>(input: {
  concurrency: number;
  items: IndexedItem<Item>[];
}): IndexedItem<Item>[][] {
  const size = Math.max(1, Math.min(input.concurrency, input.items.length || 1));
  const empty: IndexedItem<Item>[][] = Array.from({ length: size }, () => []);

  return input.items
    .reduce<
      IndexedItem<Item>[][]
    >((shards, item, index) => shards.map((shard, shardIndex) => (shardIndex === index % size ? [...shard, item] : shard)), empty)
    .filter((shard) => shard.length > 0);
}
