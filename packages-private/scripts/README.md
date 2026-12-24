# @branded-types/scripts

The commands the root's `package.json` runs, as bins in [`src/bin/`](src/bin), and what they load in [`src/lib/`](src/lib). A private workspace package, never published.

| Command           | Bin                                      | Does                                                                      |
| ----------------- | ---------------------------------------- | ------------------------------------------------------------------------- |
| `pnpm generate`   | [`generate.ts`](src/bin/generate.ts)     | writes the copies and the docs' tables from the [brand tables](../tables) |
| `pnpm build`      | [`build.sh`](src/bin/build.sh)           | builds `@branded-types/builtins`, the copies and the shim tests' library  |
| `pnpm test`       | [`test.sh`](src/bin/test.sh)             | type-checks every project, and runs the checks in `src/lib/checks`        |
| `pnpm candidates` | [`candidates.ts`](src/bin/candidates.ts) | lists APIs still plain in the copies whose names suggest a brand          |

[`publish.sh`](src/bin/publish.sh) and [`release-notes.sh`](src/bin/release-notes.sh) run in CI on a release: see [CONTRIBUTING.md](../../CONTRIBUTING.md#publishing). The scripts are TypeScript that Node runs with its types stripped, and [`tsconfig.json`](tsconfig.json) type-checks them.
