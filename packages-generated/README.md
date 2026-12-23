# packages-generated

The packages [`packages-development/scripts/lib/generate.mts`](../packages-development/scripts/lib/generate.mts) writes from the [brand tables](../tables), published to npm. Never edit them: edit a table, or the hand-written files in [`templates/`](../templates), then run `pnpm generate`.

| Folder          | Package                    | Committed                                                     |
| --------------- | -------------------------- | ------------------------------------------------------------- |
| [`node/`](node) | `@branded-types/node`      | its README and `package.json`, which the workspace installs   |
| [`lib/`](lib)   | `@branded-types/lib`       | its README and `package.json`, the lib copies' version record |
| `lib-<lib>/`    | `@branded-types/lib-<lib>` | nothing: the build writes every folder                        |

What each table entry changes in the copies is in [`tables-emitted/`](../tables-emitted). See [CONTRIBUTING.md](../CONTRIBUTING.md#layout).
