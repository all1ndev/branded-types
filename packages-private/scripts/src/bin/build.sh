#!/bin/sh
# Builds packages-public/builtins/dist with TypeScript 7, then the @types/node and lib copies, then
# packages-public/guards/dist, then the shim tests' library in packages-private-test. Arguments go to
# the generator: `pnpm test` passes --frozen, so a stale committed file fails the build instead of
# being rewritten by it.
set -e
# From the repo's root, wherever it's called from, since pnpm links it into node_modules/.bin.
cd "$(dirname "$0")/../../../.."
tsc() { node packages-private/scripts/node_modules/typescript/bin/tsc "$@"; }
rm -rf packages-public/builtins/dist
tsc -p packages-public/builtins
# The @types/node copy in packages-public-generated/node and the lib copies in packages-public-generated/lib-*,
# published as their own packages. --check also type-checks them, and that each property brand
# narrows the type it replaces.
node packages-private/scripts/src/lib/generate.ts --check "$@" types-node lib
# The guards, which type-check against the @types/node copy just written.
rm -rf packages-public/guards/dist
tsc -p packages-public/guards/tsconfig.build.json
# The shim tests' library, as its author builds it: with the copies just written.
tsc -p packages-private-test/library
