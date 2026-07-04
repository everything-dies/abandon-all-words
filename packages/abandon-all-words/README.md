# @everything-dies/abandon-all-words

Private package for the emerging `abandon-all-words` command. T1 only promotes the existing e2i
probe into a typed package; it does not lock the broader product CLI.

## Commands

```sh
pnpm --filter @everything-dies/abandon-all-words build
pnpm --filter @everything-dies/abandon-all-words build:watch
```

The only command surface in this slice is provisional:

```sh
abandon-all-words probe --url http://127.0.0.1:5173
```

For the existing external e2i handshake, the source-path shim still works after a build:

```sh
node ../abandon-all-words/packages/abandon-all-words/src/cli.mjs --url http://127.0.0.1:5173
```

That legacy form is normalized to `probe` internally so the consumer does not need to change while
the package settles.
