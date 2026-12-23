# packages-development

Private workspace packages for the tests, never published. Each one installs its dependencies as a user's package does, so it resolves only what its own `package.json` lists. `pnpm test` type-checks each `tsconfig.json` here, and `test/expect-errors.mjs` checks their `@ts-expect-error` lines with the tests'.
