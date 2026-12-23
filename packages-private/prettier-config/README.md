# @branded-types/prettier-config

The formatting every file in the repo follows, in [`index.mjs`](index.mjs): [`@all1ndev/prettier-config`](https://github.com/all1ndev/prettier-config) with a 120-column line. A private workspace package, never published.

The root's `package.json` names it as its Prettier config (`"prettier": "@branded-types/prettier-config"`) and lists it in its `devDependencies`, with `prettier` itself. `pnpm format` writes it, and `pnpm check` fails on a file that doesn't follow it.
