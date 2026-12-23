# @branded-types/tables

The brand tables: where each brand lands in the copies. A private workspace package, never published.

| File                                                                                                       | Written into                                                              |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [`src/node.mts`](src/node.mts)                                                                             | the `@types/node` copy, `packages-generated/node`                         |
| [`src/web.mts`](src/web.mts)                                                                               | the `@types/node` copy, and the DOM and worker lib copies                 |
| [`src/es2024.mts`](src/es2024.mts), [`src/es2025.mts`](src/es2025.mts), [`src/esnext.mts`](src/esnext.mts) | the lib copies, `packages-generated/lib-*`                                |
| [`src/dom.mts`](src/dom.mts)                                                                               | the DOM lib's copy, and the worker lib's wherever a worker has the API    |
| [`src/webworker.mts`](src/webworker.mts)                                                                   | the worker lib's copy, for what only a worker has                         |
| [`src/types.mts`](src/types.mts)                                                                           | nothing: it types the tables, and `pnpm test` type-checks them against it |

Edit a table, then run `pnpm generate`: it writes the copies, the API tables in [`packages/builtins/API.md`](../packages/builtins/API.md), and what each entry changes in [`tables-emitted/`](../tables-emitted). [CONTRIBUTING.md](../CONTRIBUTING.md#brand-tables) says what an entry can hold, and [how to add a brand](../CONTRIBUTING.md#adding-a-brand).

The generator reads the tables by their path, and Node loads them with their types stripped. The scripts import only the types, as `@branded-types/tables/types.mts`.
