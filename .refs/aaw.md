# Usage

> Historical prototype: this command shape predates the current CLI, which requires explicit
> subcommands such as `aaw project --config ...` or `aaw advise --spec ... --config ...`.

```shell
yarn add --dev @everything-dies/abandon-all-words
```

And later, on your `package.json`:

```json
{
  "scripts": {
    "test:e2i": "aaw --config=.aaw/e2i.json"
  }
}
```

And on `.aaw/e2i.json`:

```json
{
  "glossary": "some/path/to/customer/business-logic/definitions",
  "specs": "some/path/to/customer/human-specs"
}
```

## Configuration file structure

Any configuration inherits from its nearest ancestors in the tree—recursively traversing up to the root—merging in any values ​​declared anywhere along the path to its node, unless those values ​​are explicitly defined in the configuration itself.
