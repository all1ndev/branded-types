#!/bin/sh
# Type-checks the brand tables and every test project, checks the tests' @ts-expect-error lines and
# that every brand and table entry has its docs and a test, runs the runtime and version checks, and
# installs @branded-types/lib with npm and pnpm. Runs after the build (`pnpm test` builds with
# --frozen, which also fails on a stale committed file).
set -e
echo "typescript $(node node_modules/typescript/bin/tsc -v)"
# Every project there is, so a new one runs without being listed here: the tables, the scripts and
# the tests Node runs, then the type tests.
for project in $(find brands scripts packages-test -name node_modules -prune -o -name tsconfig.json -print | sort); do
	node node_modules/typescript/bin/tsc -p "$project"
done
node scripts/checks/expect-errors.mjs
node scripts/checks/coverage.mjs
node scripts/checks/readmes.mjs
node scripts/checks/runtime.mjs
node packages-test/brands/index.mts
node scripts/checks/versions.mjs
node scripts/checks/generator.mjs
node scripts/checks/install.mjs
