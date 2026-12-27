// Every published package names the TypeScript versions it serves in engines.typescript, and none
// has a peer on typescript. pnpm installs a copy of a package for each `typescript` that satisfies
// its peer (a project with TypeScript 7 for tsc and 6 for typescript-eslint gets two), and two
// copies of @branded-types/builtins have brands that don't fit each other. Package managers don't
// check engines.typescript, so it records the range without splitting an install.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../../../../..");
// The shim takes whatever TypeScript a library's users have, so it names no range.
const anyTypescript = new Set(["@branded-types/shim"]);

const folders = ["packages-public", "packages-public-generated"].flatMap((parent) =>
	fs
		.readdirSync(path.join(root, parent), { withFileTypes: true })
		.filter((entry) => entry.isDirectory() && fs.existsSync(path.join(root, parent, entry.name, "package.json")))
		.map((entry) => path.join(parent, entry.name)),
);
assert.ok(folders.length > 3, `found only ${folders.join(", ")}`);

for (const folder of folders) {
	const manifest =
		/** @type {{ name: string; private?: boolean; peerDependencies?: Record<string, string>; engines?: Record<string, string> }} */ (
			JSON.parse(fs.readFileSync(path.join(root, folder, "package.json"), "utf8"))
		);
	if (manifest.private) continue;
	assert.equal(
		manifest.peerDependencies?.["typescript"],
		undefined,
		`${folder}/package.json has a peer on typescript: name the range in engines.typescript instead`,
	);
	if (anyTypescript.has(manifest.name)) continue;
	assert.ok(manifest.engines?.["typescript"], `${folder}/package.json has no engines.typescript`);
}

console.log(`manifest checks passed (${folders.length} packages)`);
