#!/bin/sh
# Type-checks every test project, runs the runtime and version checks, and installs @branded-types/lib
# with npm and pnpm. Runs after the build (`pnpm test` builds with --frozen, which also fails on a stale
# committed file).
set -e
projects="
test
test/node-dom
test/ts-reset
test/dom
test/es5
test/es2024
test/esnext
test/root
test/declaration
"
echo "typescript $(node node_modules/typescript/bin/tsc -v)"
for project in $projects; do
	node node_modules/typescript/bin/tsc -p "$project"
done
node test/runtime.mjs
node test/versions.mjs
node test/install.mjs
