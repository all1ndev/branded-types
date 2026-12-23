#!/bin/sh
# Builds packages/builtins/dist with TypeScript 7, then the @types/node and lib copies. Arguments go to
# the generator: `pnpm test` passes --frozen, so a stale committed file fails the build instead of
# being rewritten by it.
set -e
tsc() { node node_modules/typescript/bin/tsc "$@"; }
rm -rf packages/builtins/dist
tsc -p packages/builtins/src
# The @types/node copy in packages-generated/node and the lib copies in packages-generated/lib-*,
# published as their own packages. --check also type-checks them, and that each property brand
# narrows the type it replaces.
node scripts/generate.mts --check "$@" types-node lib
