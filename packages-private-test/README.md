# packages-private-test

The type tests, a private workspace package per project, never published. Each project loads the copies as a user's project does, with its own `lib` and `types`, and its `package.json` lists what it installs. `pnpm test` type-checks every `tsconfig.json` here, and [`packages-private/scripts/src/lib/checks/expect-errors.js`](../packages-private/scripts/src/lib/checks/expect-errors.js) checks their `@ts-expect-error` lines. See [CONTRIBUTING.md](../CONTRIBUTING.md#layout).
