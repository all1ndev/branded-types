# @branded-types/scripts

The commands the root's `package.json` runs, as bins in [`bin/`](bin), and what they load in [`lib/`](lib). A private workspace package, never published.

| Command           | Bin                                    | Does                                                                      |
| ----------------- | -------------------------------------- | ------------------------------------------------------------------------- |
| `pnpm generate`   | [`generate.mts`](bin/generate.mts)     | writes the copies and the docs' tables from the [brand tables](../tables) |
| `pnpm build`      | [`build.sh`](bin/build.sh)             | builds `@branded-types/builtins`, the copies and the shim tests' library  |
| `pnpm test`       | [`test.sh`](bin/test.sh)               | type-checks every project, and runs the checks in `lib/checks`            |
| `pnpm candidates` | [`candidates.mts`](bin/candidates.mts) | lists APIs still plain in the copies whose names suggest a brand          |

[`publish.sh`](bin/publish.sh) and [`release-notes.sh`](bin/release-notes.sh) run in CI on a release: see [CONTRIBUTING.md](../../CONTRIBUTING.md#publishing). The scripts are TypeScript that Node runs with its types stripped, and [`tsconfig.json`](tsconfig.json) type-checks them.
