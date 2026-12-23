#!/bin/sh
# Builds packages/builtins/dist with TypeScript 7, then the @types/node and lib copies, then the shim
# tests' library in packages-test. Arguments go to the generator: `pnpm test` passes --frozen, so a stale committed file fails the build instead of
# being rewritten by it.
set -e
# From the repo's root, wherever it's called from, since pnpm links it into node_modules/.bin.
cd "$(dirname "$0")/../../.."
tsc() { node node_modules/typescript/bin/tsc "$@"; }
rm -rf packages/builtins/dist
tsc -p packages/builtins/src
# The @types/node copy in packages-generated/node and the lib copies in packages-generated/lib-*,
# published as their own packages. --check also type-checks them, and that each property brand
# narrows the type it replaces.
node packages-development/scripts/lib/generate.mts --check "$@" types-node lib
# The shim tests' library, as its author builds it: with the copies just written.
tsc -p packages-test/library
