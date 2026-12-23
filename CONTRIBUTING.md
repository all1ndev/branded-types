# Contributing

```sh
pnpm install
pnpm test       # builds and type-checks every package, type-checks the tables and every test project, runs runtime checks, installs @branded-types/lib
pnpm check      # pnpm test, then the formatting check: what CI runs
pnpm generate   # regenerates the @types/node copy and the lib copies from brands/, and type-checks them
pnpm candidates # lists APIs still plain in the copies whose names suggest a brand, beyond the baseline
```

The repo needs Node.js 26 or later, and uses pnpm at the version in `package.json`'s `packageManager` field. Node.js no longer ships Corepack, so install pnpm with `mise use -g pnpm@<version>` or `npm i -g pnpm@<version>`.

## Layout

The root is a private pnpm workspace with the tables, the generator and the tests. It installs `packages/builtins` as `@branded-types/builtins` and `packages-generated/node` as its own `@types/node` through `workspace:` aliases, and links each lib copy as its own `@typescript/lib-*` (`link:packages-generated/lib-<lib>`), the way a user's project installs them.

[`pnpm-workspace.yaml`](pnpm-workspace.yaml) is strict on purpose, so a dependency the repo only gets by accident fails here before it fails for a user:

- Nothing is hoisted (`hoist: false`, `publicHoistPattern: []`): a package resolves only what it declares, and the root only what the root `package.json` lists.
- Peers aren't installed for you (`autoInstallPeers: false`), and an unmet one fails the install (`strictPeerDependencies`).
- `engineStrict`, and `verifyDepsBeforeRun: error`, so `pnpm test` refuses to run against a stale install.
- Supply chain: no git or tarball subdependencies (`blockExoticSubdeps`), no version that lost the provenance an earlier one had (`trustPolicy: no-downgrade`), no version less than a day old (`minimumReleaseAge`, failing rather than falling back), and no install scripts (`allowBuilds: {}`).

The packages written by hand are in `packages/`, those `scripts/generate.mts` writes, the copies, in `packages-generated/`, and the tests, a private package per project, never published, in [`packages-test/`](packages-test/README.md).

| Path                             | What                                                                                                                          |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `packages/builtins/`             | `@branded-types/builtins`: the brand types                                                                                    |
| `packages/builtins/src/index.ts` | The brand types (root entry)                                                                                                  |
| `packages-generated/node/`       | `@branded-types/node`: `@types/node` 26 with every node and web brand in place (generated)                                    |
| `templates/`                     | The generated packages' hand-written files: each README, and the `@types/node` copy's helper types                            |
| `packages-generated/lib-<lib>/`  | `@branded-types/lib-<lib>`: TypeScript's lib files with every ES, DOM and web brand in place (built, not committed)           |
| `packages-generated/lib/`        | `@branded-types/lib`: depends on every lib copy under its `@typescript/lib-*` name (generated)                                |
| `brands/`                        | Brand tables: where each brand lands. `scripts/generate.mts` writes them into the copies                                      |
| `scripts/checks/`                | The checks `pnpm test` runs besides the type tests                                                                            |
| `packages-test/`                 | The type tests (`satisfies`, `@ts-expect-error`) against the copies: a private workspace package per project, never published |

`brands/` and each test folder have their own `tsconfig.json`, so editors check them against the right `lib` and `@types/node`, and `pnpm test` type-checks every one it finds under them. It also compiles the `ts` examples of the READMEs ([`scripts/checks/readmes.mjs`](scripts/checks/readmes.mjs)): a line ending in `// ❌` has to be a type error, every other line has to compile, and `expression; // Brand` has to have that brand's type. [`scripts/tsconfig.json`](scripts/tsconfig.json) type-checks the scripts, which are TypeScript that Node runs with its types stripped, and the tests Node runs, which are JavaScript with their types in comments.

## Brand tables

The `@types/node` copy in `packages-generated/node` and the lib copies in `packages-generated/lib-*` are generated: edit the table in `brands/`, never the generated files, and run `pnpm generate`. `pnpm test` fails when a committed file of theirs is out of date, before it rebuilds them (`--frozen`), and type-checks them as `pnpm generate` does. Nothing of `packages-generated/lib-*` is committed: the build writes the folders.

The copies aren't committed, so [`brands/emitted/`](brands/emitted) is: for each copy, a file with what every entry takes out of upstream's declarations (`-`) and puts in (`+`), under the entry's key. `pnpm generate` rewrites it, so a change to a table or to the generator shows in review as what it changes in the copy, and an upstream update as the declarations it changed under a brand.

Each key names an API as code reaches it:

| Key                                                      | Brands                                                      |
| -------------------------------------------------------- | ----------------------------------------------------------- |
| `encodeURI`, `fs.readFileSync`, `Intl.supportedValuesOf` | a global, module or namespace function                      |
| `Math.floor`, `Intl.DateTimeFormat.supportedLocalesOf`   | a method of the interface a value is typed as               |
| `Array#includes`, `crypto.Hash#digest`                   | a method of the interface or class named before `#`         |
| `fs.statSync`, `globalThis.process.hrtime`               | the call signatures of a constant's or property's interface |

A key starts at the module with that name (`fs` finds `"fs"` or `"node:fs"`), else at the global; `globalThis.` skips modules, for a global like `process` that is also a module.

An entry lists its branded `signatures` as they'd follow the API's name, or `returns` to copy every original overload with a returned type swapped for its branded alias. A key naming an interface or class (`fs.Stats`, `ImportMeta`) can instead list `properties`, each with its branded type; only the copies can use them. Such an entry can also list `getters`: writable properties that read back what the runtime wrote, whatever was assigned, each with its branded type when read (`URL#href` is always the serialized URL). A key naming a global constant (`NaN`), or one a module exports (`worker_threads.threadId`), can list its branded type as `constant`, for a constant the runtime makes read-only. An entry's `comment` says what a user of the API should know about the brand (when it holds, what the other case is): `API.md` shows it as the note of the entry's row, and the copies leave it out. What only an editor of the table needs is a comment in the code. A key can hold an array of entries with different `only` lists when targets need different text. [`brands/types.mts`](brands/types.mts) types all of it, and `pnpm test` type-checks the tables against it: Node loads them with their types stripped.

For every entry, the generator finds the original declarations in the copy's upstream, and fails with the entry's name when the API is missing, so a table never creates a method upstream doesn't have. It also fails on a key that two of a copy's tables list. Then, in both copies:

- `properties`: a declared property gets its type replaced; an inherited one (`Stats#size` comes from `StatsBase<T>`) is redeclared in the type's own interface. Brand only types that APIs return: code that builds these objects needs branded values. In the lib copies, the generator fails on a property the lib doesn't mark `readonly` (or declare as a getter); `@types/node` rarely marks them, so check there that the runtime makes it read-only. When both copies' tables brand the type of one name (`Blob` and `buffer.Blob`), a property both types have carries the same brand in both, or the entry that leaves it plain says why in `plain`: the generator fails on any other difference. When only one copy's tables brand it and the other copy declares a global type of that name with the property (`Event#timeStamp`), `--check` fails until the other brands it too, or has an entry whose `plain` says why not. A property declared outside the copy, as undici's are, is left alone.
- `getters`: the property is declared as a getter of the brand and a setter of the type upstream declares, so reading it gives the brand and assigning a plain value still compiles. Only for a property the type declares itself, and one upstream doesn't mark `readonly`. The rules for `properties` between the two copies apply to it too.
- `constant`: the constant's declared type is replaced.
- `returns`: each matching overload gets its types swapped where it is, so calls pick the same overload as upstream.
- `signatures`: the branded overloads go before the first original and replace originals with the same parameters. With `inPlace`, one that replaces an original in a later lib's file goes there instead, for an overload that names a type only that lib declares (`Intl.Collator.supportedLocalesOf` takes es2020's `LocalesArgument`); a lower `lib` doesn't load it. When that drops upstream's last signature, the matching branded one is repeated last, since TypeScript reads the last overload when a function is passed as a value or reflected with `ReturnType`. A kept first original gets a copy of upstream's doc comment.
- A method the key's type inherits (the global `URL#toString` from `Object`, the global `TextDecoder#decode` from util's) is added to that type's own interface. The DOM lib declares some of these types too, and its plain members must still match their base.
- A parameter typed as a brand is written so that an `any` argument doesn't fit it: `(path: AbsolutePath)` becomes `<B0 extends AbsolutePath>(path: B0 & (0 extends 1 & B0 ? never : unknown))`. `any` fits every parameter, so without that `path.dirname(value)` would be an `AbsolutePath` for a `value` of type `any`; with it, the call goes on to upstream's own overload. An options object typed `any` still fits an overload that reads a brand from it.
- Brands are written as `import("@branded-types/builtins")`, the `@types/node` copy's helper types as `import("./branded.js")` relative to each file, and a prelude alias as its type, with its type arguments in place. Any other name means what it means where upstream declares the API, or the generator fails with the entry's name. `--check` type-checks each copy as an install loads it, and fails when a property brand doesn't narrow the original type, or leaves out a property of it at any depth: a brand of a property that names its own object type (`TestPass#details`) can't write `details & { … }`, so it writes the type out, in a helper of `branded.d.ts`, and one that drops an optional property of upstream's still narrows it. It also checks each signature against upstream: upstream has to accept every call the signature accepts (its arguments whole, or one member of each union at a time), and its result has to include the type the signature returns, with each type parameter at its constraint. So a signature written from memory can't take a parameter upstream doesn't have, nor return a brand of the wrong type. An entry whose signatures differ on purpose, as `Date#toJSON` returns `null` for an invalid date, says why in `corrects`, and the check fails on a `corrects` with nothing to correct.
- The copies type no call less than upstream does, and `--check` holds them to it, in the copy as an install loads it. For each branded API it calls the copy's declaration and upstream's overloads, written out again from upstream's text, with every list of arguments either side declares (whole, and one member of each union at a time). Where upstream takes the call, the copy has to take it too, and give a type that upstream's result includes. A branded overload goes before upstream's, so one that took a call from a later, more exact overload of upstream's fails here: `os.userInfo(options: UserInfoOptions)` would give `userInfo({ encoding: "buffer" })` a `string | Buffer` user name where upstream gives a `Buffer`. A property brand has to narrow the type it replaces, so the same holds for properties.
- The generator reports every entry it refuses, not only the first. [`scripts/checks/generator.mjs`](scripts/checks/generator.mjs) breaks a copy of the tables in each way it has to refuse, and fails unless it says why: a new rule gets a case there.

### The `@types/node` copy

`brands/node.mts` and `brands/web.mts` are written into a copy of `@types/node` 26 in `packages-generated/node`, published as `@branded-types/node`. Everything in `packages-generated/node` is generated, and only its README and its `package.json` are committed; the workspace needs the `package.json` to install it as `@types/node`. Its hand-written files are in `templates/node`: the README, and `branded.d.ts`, the helper types the copy writes its brands with, which import brands from `@branded-types/builtins` and upstream types from `node:*`.

An entry's `only` list names `node` for this copy.

### The lib copies

`brands/es2024.mts` and up, `dom.mts`, `web.mts` and `webworker.mts` are written into copies of the installed TypeScript's lib files, published as `@branded-types/lib-<lib>` and installed by users as npm aliases of `@typescript/lib-<lib>`. With `libReplacement` on, TypeScript loads `lib.es2016.array.include.d.ts` from `@typescript/lib-es2016/array-include` and `lib.dom.d.ts` from `@typescript/lib-dom`, and its own file when no package has it, so each package in `packages-generated/lib-<lib>` holds only the files a brand edits, plus TypeScript's license and notice and a copy of `templates/lib-copies/README.md`. None of it is committed: the build writes every folder, the root links each one (`link:` needs no folder to install), and `packages-generated/lib/package.json` records the version and `contentHash` they all share. So a brand change shows in review in `brands/emitted/` and that one `package.json`, and the copies' homepage is their README's source in `templates/lib-copies`.

- An entry's `only` list names `lib` for these copies.
- The `webworker` lib declares most of the DOM lib's types again, and can't load with it, so the generator writes the lib copies in two passes: every table with the DOM lib, then `dom.mts`, `web.mts` and `webworker.mts` with the worker lib. In the worker pass, an entry of `dom.mts` or `web.mts` is written where the worker lib has its API, and skipped where it doesn't (`Document`, `HTMLMediaElement`), and so is each property of an entry. Whatever is written is held to every check, under the name `webworker`. An entry that fits only one of the two lists it in `only`: `lib`, or `webworker`. `webworker.mts` has what only the worker lib declares (`WorkerLocation`, `FileReaderSync`), and every entry of it has to exist. [`packages-test/webworker`](packages-test/webworker) is a worker's project.
- A brand that lands in a lib with no package yet creates one: add it to the table in `templates/lib-copies/README.md` and to the root `devDependencies` as `"@typescript/lib-<lib>": "link:packages-generated/lib-<lib>"`, then `pnpm install`. `pnpm test` fails until both list it, and `--check` fails while TypeScript doesn't load it.
- Every test project but `packages-test/root` turns on `libReplacement`, so it runs against the copies the workspace installs.
- A project can use the lib copies with upstream's `@types/node`, and [`packages-test/stock-node`](packages-test/stock-node) compiles that pair. So a method that an upstream class overrides stays plain in the lib: `Buffer` declares its own `indexOf()`, which returns a plain number, and with a branded `Uint8Array#indexOf()` it would no longer be a `Uint8Array`.

`packages-generated/lib` is `@branded-types/lib`, so a user installs one package instead of an alias per lib. `pnpm generate` writes its `package.json`: a dependency on each lib copy at the version they all share (`"@typescript/lib-es5": "npm:@branded-types/lib-es5@7.1.7"`), which is its own version too, and its README from `templates/lib/README.md`. TypeScript only finds a lib package at the top of the `node_modules` next to `tsconfig.json`, so the bundle works only where the package manager hoists its dependencies there: npm does, and pnpm with `publicHoistPattern: ["@typescript/lib-*"]`. It isn't in the workspace (`pnpm-workspace.yaml` excludes it), since its dependencies name versions that merging publishes; the root links each copy instead. [`scripts/checks/install.mjs`](scripts/checks/install.mjs) packs the copies and installs the bundle with npm and with pnpm, with its dependencies pointed at the tarballs, and fails unless TypeScript loads every copy's files from it.

### The docs' tables

`pnpm generate` also writes the tables of `packages/builtins/API.md` and of the brand package's README ([`scripts/docs.mts`](scripts/docs.mts)), and `pnpm test` fails on a stale one. A table sits between a `<!-- generated: … -->` and a `<!-- /generated -->` comment; everything outside them is hand-written and stays.

- The brand tables come from `packages/builtins/src/index.ts`: each brand with its doc comment, in the file's order, under the group whose `// ## Title` line it follows. The line under a title has the group's examples for the README.
- The API tables come from `brands/`, a row per entry: its key, the type it writes, and its `comment` as the note. Entries next to each other with the same type share a row, and a note covers the APIs of its owner that follow it, so a family's comment goes on its first entry. A method's parameters are shown when they decide the type: several return types, or a branded parameter. The Node.js tables are split by module.
- A new table in `brands/` needs a `<!-- generated: apis <table> -->` pair in `API.md`: the generator fails until a document shows it.

## Adding a brand

To find what to brand next, `pnpm candidates` (after `pnpm build`) lists the APIs still plain in the copies whose names suggest a brand (`mtimeNs`, `pid`, `href`), or whose type is an alias that does (`DOMHighResTimeStamp`), with where each is declared. It reads interfaces' and classes' members, the members of object types at any depth (`TestCoverage#summary.files.path`), and modules' and the global scope's variables; `--json` prints them as JSON. Its matches are guesses from names, so check each against the steps below and the rules in [Brand tables](#brand-tables): a writable property, or a value the caller passes in, stays plain. Most stay plain for good, so [`scripts/candidates-baseline.json`](scripts/candidates-baseline.json) lists the ones already looked at, and only the others print: what a table change or an upstream release added since. `--all` prints every candidate. Once the new ones are branded or judged plain, `pnpm candidates --update` rewrites the baseline, which also drops the ones branded since. The weekly update PR counts the new ones.

1. Add the brand type to `packages/builtins/src/index.ts`, under its group's `// ## ` line and with a one-line doc comment: the docs list it from there, in that order.
2. Add an entry to every table whose upstream has the API (`brands/es2024.mts` and up, `dom.mts`, `web.mts`, `webworker.mts` or `node.mts`) and run `pnpm generate`. An entry of `dom.mts` reaches the worker lib's copy by itself.
3. Add a `satisfies` line to the tests, and a `@ts-expect-error` line for the plain case that must stay unbranded. `pnpm test` fails when no type test of a project that loads the copy names the entry ([`scripts/checks/coverage.mjs`](scripts/checks/coverage.mjs)), and when a `@ts-expect-error` hides anything but one error of the code it names, as in `// @ts-expect-error TS2550: why`, or TS1360, a `satisfies` that doesn't hold, when it names none ([`scripts/checks/expect-errors.mjs`](scripts/checks/expect-errors.mjs)).
4. Give a new brand type a validator in [`packages-test/brands/index.mts`](packages-test/brands/index.mts), and `check()` it there on a value an API returns: `pnpm test` fails for a brand without a validator, and for a validator that ran on no value. A fact about one API (what it gives for an invalid date, that a path stays absolute through it) goes in `scripts/checks/runtime.mjs`.
5. Read what `pnpm generate` wrote into the tables of `packages/builtins/API.md` (see [The docs' tables](#the-docs-tables)), and add what a table can't say to the prose around them: what stays plain, and why.

## Adding a Node version

The copy covers one `@types/node` major. To move it to a new one:

1. `pnpm add -D @types-upstream/node@npm:@types/node@NN`. The alias names no major, so nothing else points at the old one.
2. Run `pnpm generate`. An entry the new version changed or removed fails with its name: change or remove it.
3. Add tests for the new APIs, and `@ts-expect-error` lines for any API the new version removed.

## Publishing

Releases publish from CI; don't publish by hand. [`release.yml`](.github/workflows/release.yml) runs on every push to `main` that changes a `packages/*/package.json` or `packages-generated/*/package.json` (and on demand from the Actions tab, on `main` only). It runs `pnpm install --frozen-lockfile` and `pnpm test`, which builds the copies, then [`scripts/publish.sh`](scripts/publish.sh) publishes each package whose version isn't on npm yet, `@branded-types/builtins` first since the copies peer on its current version and `@branded-types/lib` last since it depends on the lib copies, and skips the rest, so a rerun is safe. A prerelease publishes under its first identifier (`7.1.1-rc` under `rc`), which keeps `latest` on a stable release; while a package has no stable release, it publishes under `latest`, so an install without a version gets the newest one. It publishes through npm trusted publishing: no token, and npm attaches provenance. `sh scripts/publish.sh --dry-run` shows what a run would publish. Then [`scripts/release-notes.sh`](scripts/release-notes.sh) creates a GitHub release for each of `@branded-types/builtins`, `@branded-types/node` and the lib copies whose version has none yet (tagged `builtins@0.9.5`, `node@26.6.25`, `lib@7.1.8`), with notes GitHub writes from the pull requests merged since that family's previous release. [`.github/release.yml`](.github/release.yml) puts the pull requests labeled `breaking` under "Breaking changes".

- `@branded-types/builtins`: while it's at `0.x` ([Versioning](packages/builtins/README.md#versioning)), a release that renames or removes a brand type bumps the minor, and one that only adds brands or fixes them bumps the patch. Label a PR that renames or removes a brand `breaking`, and say in its description what to write instead, since the release notes link it. Bump the version in `packages/builtins/package.json` in a PR, then run `pnpm generate`, which moves the copies' peer on it (a caret range, `^0.9.5`, which in `0.x` takes only that minor), and so their versions (see the next item). Merging publishes it, then the copies.
- `@branded-types/node` and `@branded-types/lib-*`: versions follow DefinitelyTyped's scheme ([`scripts/versions.mts`](scripts/versions.mts), with its cases in [`scripts/checks/versions.mjs`](scripts/checks/versions.mjs)). The major and minor are upstream's, and the patch counts the copy's releases in that minor. Each committed `package.json` keeps a `contentHash` of what the copy publishes (all but its README), and `pnpm generate` moves a copy whose hash changed to one past its version on `main`, so a brand change, a new peer range and an upstream release each publish on merge, and rerunning it on a branch bumps once. The lib copies and `@branded-types/lib` release in lockstep, at one version with one `contentHash` of them all, which `packages-generated/lib/package.json` records: a change to any of them moves every one to one past that version on `main`, so `@branded-types/lib@7.1.7` installs the lib copies at `7.1.7`, and a bug report's version names every lib file. `@branded-types/node` and `@branded-types/builtins` keep versions of their own. A copy of a prerelease (TypeScript 7.1.1-rc) gets a plain version too, since npm ranges skip prereleases and the install snippets name a range; its description and `typescript` peer range name the prerelease. `pnpm-lock.yaml` doesn't record the workspace packages' versions, only their dependencies, and `node_modules` records both: when the `@types/node` copy's version or dependencies change (a brand bumped it, upstream moved `undici-types`), `pnpm generate` reinstalls. pnpm records nothing of a linked folder, so a lib copy's bump needs no install. Without that, `pnpm install --frozen-lockfile` fails on a stale lockfile, and `pnpm test` refuses to run after a bump (`verifyDepsBeforeRun`). When two PRs bump the same copy, the second one's `package.json` conflicts (`packages-generated/lib/package.json` for the lib copies): take `main`'s and run `pnpm generate` again. Every Monday [`update.yml`](.github/workflows/update.yml) moves `typescript` and `@types-upstream/node` to the newest versions their ranges in the root `package.json` allow (`pnpm update typescript @types/node`: by its alias, `pnpm update` leaves `@types-upstream/node` where it is), runs `pnpm generate` and `pnpm test`, and opens or updates a PR on the `update-upstream` branch. Merging it publishes every copy whose version changed. A new TypeScript minor changes the lib copies' peer range and can break a table entry: the PR still opens, with its checks failing. Fix the tables in a PR of your own that includes its changes: each run rewrites the `update-upstream` branch, dropping commits pushed to it.
- The install snippets in the root `README.md`, `packages/builtins/README.md` and the READMEs in `templates/` are `npm i` and `pnpm add` commands that name the copies by range: `@types/node`'s major (`@26`) and TypeScript's minor (`@7.1`). npm saves the version it picks, so a release doesn't change them; a new Node.js major or TypeScript minor does, and `pnpm generate` rewrites them from `@types-upstream/node` and `typescript` (`pnpm test` fails on a stale one).
- The same workflow's `latest` job tests the newest releases beyond those ranges (a new `@types/node` or TypeScript major) without opening a PR; moving to one is done by hand (see [Adding a Node version](#adding-a-node-version)).

### One-time setup

Each package trusts `release.yml` in this repository to publish it. With npm 11.15 or later, logged in to an account that can publish the packages and has 2FA on (the first command asks for it; skipping 2FA for the next 5 minutes on that page covers the rest):

```sh
for dir in packages/* packages-generated/*; do
	name=$(node -p "require('./$dir/package.json').name")
	npm trust github "$name" --repo all1ndev/branded-types --file release.yml --allow-publish --yes
	sleep 2
done
npm trust list @branded-types/builtins
```

Optionally, on each package's npm settings page, set publishing access to require 2FA and disallow tokens: trusted publishing still works, and a leaked token can't publish.

On GitHub, under Settings → Actions → General → Workflow permissions, allow GitHub Actions to create and approve pull requests, for `update.yml`.

npm can only set up trust for a package that exists (`npm trust` fails with E404 before then): a new package, such as a new lib package (see [The lib copies](#the-lib-copies)), needs its first publish by hand (`npm publish ./packages/<folder>`), then the `npm trust github` command above for it. Until then `release.yml` fails on it, after publishing the packages before it.
