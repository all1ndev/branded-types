#!/bin/sh
# Type-checks the brand tables and every test project, checks the tests' @ts-expect-error lines and
# that every brand and table entry has its docs and a test, runs the runtime and version checks, and
# installs @branded-types/lib with npm and pnpm. Runs after the build (`pnpm test` builds with
# --frozen, which also fails on a stale committed file).
set -e
echo "typescript $(node node_modules/typescript/bin/tsc -v)"
# Every project there is, so a new one runs without being listed here: the tables, the scripts and
# the tests Node runs, then the type tests.
for project in $(find brands scripts test packages-development -name node_modules -prune -o -name tsconfig.json -print | sort); do
	node node_modules/typescript/bin/tsc -p "$project"
done
node test/expect-errors.mjs
node test/coverage.mjs
node test/readmes.mjs
node test/runtime.mjs
node test/brands/index.mts
node test/versions.mjs
node test/generator.mjs
node test/install.mjs
