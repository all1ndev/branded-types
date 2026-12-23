# @branded-types/tables

The brand tables: where each brand lands in the copies. A private workspace package, never published.

| File                                                                                                       | Written into                                                              |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [`src/node.mts`](src/node.mts)                                                                             | the `@types/node` copy, `packages-public-generated/node`                  |
| [`src/web.mts`](src/web.mts)                                                                               | the `@types/node` copy, and the DOM and worker lib copies                 |
| [`src/es2024.mts`](src/es2024.mts), [`src/es2025.mts`](src/es2025.mts), [`src/esnext.mts`](src/esnext.mts) | the lib copies, `packages-public-generated/lib-*`                         |
| [`src/dom.mts`](src/dom.mts)                                                                               | the DOM lib's copy, and the worker lib's wherever a worker has the API    |
| [`src/webworker.mts`](src/webworker.mts)                                                                   | the worker lib's copy, for what only a worker has                         |
| [`src/types.mts`](src/types.mts)                                                                           | nothing: it types the tables, and `pnpm test` type-checks them against it |

Edit a table, then run `pnpm generate`: it writes the copies, the API tables in [`packages-public/builtins/API.md`](../../packages-public/builtins/API.md), and what each entry changes in [`emitted/`](#emitted). [CONTRIBUTING.md](../../CONTRIBUTING.md#brand-tables) says what an entry can hold, and [how to add a brand](../../CONTRIBUTING.md#adding-a-brand).

The scripts reach a table by the package's name, as `@branded-types/tables/<name>.mts`, through [`packages-private/scripts/lib/tables.mts`](../scripts/lib/tables.mts), never by its path in the repo. Node loads the tables with their types stripped.

## emitted

What `pnpm generate` writes into each copy for every entry of the tables: one file per copy, with the text each entry takes out of upstream's declarations (`-`) and puts in (`+`), under the entry's key and upstream's file.

| File                                                 | The copy                                                 |
| ---------------------------------------------------- | -------------------------------------------------------- |
| [`emitted/types-node.diff`](emitted/types-node.diff) | the `@types/node` copy, `packages-public-generated/node` |
| [`emitted/lib.diff`](emitted/lib.diff)               | the lib copies, `packages-public-generated/lib-*`        |

The copies aren't committed, so these files are: a change to a table or to the generator shows in review as what it changes in the copies, and an upstream update as the declarations it changed under a brand.

Generated: never edit them. `pnpm generate` rewrites them, and `pnpm test` fails when one is out of date.
