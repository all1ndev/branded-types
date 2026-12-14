#!/bin/sh
# Type-checks every test project, runs the runtime and version checks, and installs @branded-types/lib
# with npm and pnpm.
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
# The brand types and the @types/node copy also support the newest TypeScript 5 and 6, without the
# lib copies.
for typescript in typescript59 typescript60; do
	echo "typescript $(node node_modules/$typescript/bin/tsc -v)"
	node node_modules/$typescript/bin/tsc -p test/typescript5
done
node test/runtime.mjs
node test/versions.mjs
node test/install.mjs
node scripts/generate.mjs --verify
