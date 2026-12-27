#!/bin/sh
# Type-checks the brand tables and every test project, checks the tests' @ts-expect-error lines and
# that every brand and table entry has its docs and a test, runs the runtime and version checks, and
# installs @branded-types/lib with npm and pnpm. Runs after the build (`pnpm test` builds with
# --frozen, which also fails on a stale committed file).
set -e
# From the repo's root, wherever it's called from, since pnpm links it into node_modules/.bin.
cd "$(dirname "$0")/../../../.."
echo "typescript $(node packages-private/scripts/node_modules/typescript/bin/tsc -v)"
# Every project there is, so a new one runs without being listed here: the tables, the scripts and
# the tests Node runs, then the type tests. Not the base config the others extend, which has no files.
for project in $(find packages-public/shim packages-private packages-private-test -name node_modules -prune -o -path packages-private/typescript-config -prune -o -name tsconfig.json -print | sort); do
	node packages-private/scripts/node_modules/typescript/bin/tsc -p "$project"
done
# The library's declarations import the shim, never the brand types its users may not have.
if grep -rl "@branded-types/builtins" packages-private-test/library/dist; then
	echo "packages-private-test/library's declarations import @branded-types/builtins: write their types with @branded-types/shim's" >&2
	exit 1
fi
node packages-private/scripts/src/lib/checks/expect-errors.js
node packages-private/scripts/src/lib/checks/coverage.js
node packages-private/scripts/src/lib/checks/readmes.js
node packages-private/scripts/src/lib/checks/runtime.js
node packages-private-test/brands/src/index.ts
# Every guard's own cases. The dot reporter keeps the two thousand passing ones to a few lines.
node packages-private/scripts/node_modules/typescript/bin/tsc -p packages-public/guards
node --test-reporter=dot packages-public/guards/src/guards.test.ts
node packages-private/scripts/src/lib/checks/versions.js
node packages-private/scripts/src/lib/checks/manifests.js
node packages-private/scripts/src/lib/checks/generator.js
node packages-private/scripts/src/lib/checks/install.js
