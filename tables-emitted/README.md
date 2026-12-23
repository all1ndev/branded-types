# tables-emitted

What `pnpm generate` writes into each copy for every entry of the [tables](../tables): one file per copy, with the text each entry takes out of upstream's declarations (`-`) and puts in (`+`), under the entry's key and upstream's file.

| File                                             | The copy                                                 |
| ------------------------------------------------ | -------------------------------------------------------- |
| [`diffs/types-node.diff`](diffs/types-node.diff) | the `@types/node` copy, `packages-public-generated/node` |
| [`diffs/lib.diff`](diffs/lib.diff)               | the lib copies, `packages-public-generated/lib-*`        |

The copies aren't committed, so these files are: a change to a table or to the generator shows in review as what it changes in the copies, and an upstream update as the declarations it changed under a brand.

Generated: never edit them. `pnpm generate` rewrites them, and `pnpm test` fails when one is out of date.
