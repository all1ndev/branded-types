# packages-development

The repo's own tooling, a private workspace package per folder, never published.

[`scripts/`](scripts) is `@branded-types/scripts`: the commands the root's `package.json` runs, as bins in [`scripts/bin`](scripts/bin), and what they load in [`scripts/lib`](scripts/lib).

| Command           | Bin                                            | Does                                                                      |
| ----------------- | ---------------------------------------------- | ------------------------------------------------------------------------- |
| `pnpm generate`   | [`generate.mts`](scripts/bin/generate.mts)     | writes the copies and the docs' tables from the [brand tables](../tables) |
| `pnpm build`      | [`build.sh`](scripts/bin/build.sh)             | builds `@branded-types/builtins`, the copies and the shim tests' library  |
| `pnpm test`       | [`test.sh`](scripts/bin/test.sh)               | type-checks every project, and runs the checks in `scripts/lib/checks`    |
| `pnpm candidates` | [`candidates.mts`](scripts/bin/candidates.mts) | lists APIs still plain in the copies whose names suggest a brand          |

[`publish.sh`](scripts/bin/publish.sh) and [`release-notes.sh`](scripts/bin/release-notes.sh) run in CI on a release: see [CONTRIBUTING.md](../CONTRIBUTING.md#publishing). The scripts are TypeScript that Node runs with its types stripped, and [`scripts/tsconfig.json`](scripts/tsconfig.json) type-checks them.
