// Compiles the TypeScript examples in the READMEs against the copies, so an example that stops being
// true fails here. In a ```ts block:
// - a line ending in `// ❌ …` has to be a type error, and every other line has to compile;
// - a line `expression; // Brand …` has to have that brand's type.
// Each block is a module of its own, in a project with the DOM lib and @types/node, written at the
// root so that packages resolve as they do there. Runs after the build, like the type tests.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../../../../..");
// Inside the scripts package, so the project resolves what the package installs.
const project = path.join(root, "packages-private/scripts/.readmes");
const readmes = [
	"README.md",
	"packages-public/builtins/README.md",
	"packages-public/shim/README.md",
	"packages-public/guards/README.md",
	"templates/node/README.md",
	"templates/lib/README.md",
	"templates/lib-copies/README.md",
];
const brands = new Set(
	[
		...fs
			.readFileSync(path.join(root, "packages-public/builtins/src/index.ts"), "utf8")
			.matchAll(/^export type (\w+) = Brand</gm),
	].map((match) => match[1]),
);

fs.rmSync(project, { recursive: true, force: true });
try {
	fs.mkdirSync(project);
	fs.writeFileSync(
		path.join(project, "tsconfig.json"),
		JSON.stringify({
			extends: "@branded-types/typescript-config/base",
			compilerOptions: {
				lib: ["esnext", "dom"],
				libReplacement: true,
				// An example declares functions only to call them, or not at all.
				noUnusedLocals: false,
				noUnusedParameters: false,
			},
			include: ["*.ts"],
		}),
	);
	// Where each block came from, and the lines that have to be errors, by the block's file.
	const blocks = new Map();
	for (const readme of readmes) {
		const lines = fs.readFileSync(path.join(root, readme), "utf8").split("\n");
		for (let start = lines.indexOf("```ts"); start >= 0; start = lines.indexOf("```ts", start + 1)) {
			const end = lines.indexOf("```", start);
			const file = `${readme.replace(/\W/g, "-")}-${start + 1}.ts`;
			// The block keeps its line numbers, so an error's line is the README's.
			const text = lines.map((line, i) => {
				if (i <= start || i >= end) return "";
				const [, indent, expression, brand] = line.match(/^(\s*)(.+);\s*\/\/ (\w+)\b/) ?? [];
				return brands.has(brand)
					? `${indent}(${expression}) satisfies import("@branded-types/builtins").${brand};`
					: line;
			});
			const errors = new Set(
				lines.flatMap((line, i) => (i > start && i < end && line.includes("// ❌") ? [i + 1] : [])),
			);
			fs.writeFileSync(path.join(project, file), [...text.slice(0, end), "export {};"].join("\n"));
			blocks.set(file, { readme, errors });
		}
	}

	let output = "";
	try {
		execFileSync(
			process.execPath,
			[
				path.join(root, "packages-private/scripts/node_modules/typescript/bin/tsc"),
				"-p",
				project,
				"--pretty",
				"false",
			],
			{
				cwd: project,
				encoding: "utf8",
			},
		);
	} catch (error) {
		// tsc exits with 2 when it reports errors, which the ❌ lines are.
		if (!(error instanceof Error && "stdout" in error && error.stdout)) throw error;
		output = String(error.stdout);
	}
	const problems = [];
	const found = new Map([...blocks.keys()].map((file) => [file, new Set()]));
	for (const line of output.split("\n").filter(Boolean)) {
		const [, file, row, message] = line.match(/^(.+)\((\d+),\d+\): error (TS\d+: .+)$/) ?? [];
		if (!file) {
			if (/^\S/.test(line)) throw new Error(`unexpected output from tsc: ${line}`);
			continue;
		}
		const block = blocks.get(path.basename(file));
		if (!block) throw new Error(`tsc reported ${file}, which is no README's example`);
		found.get(path.basename(file))?.add(Number(row));
		if (!block.errors.has(Number(row))) problems.push(`${block.readme}:${row}: ${message}`);
	}
	for (const [file, { readme, errors }] of blocks)
		for (const row of errors)
			if (!found.get(file)?.has(row)) problems.push(`${readme}:${row}: marked ❌, but it compiles`);
	if (problems.length) {
		for (const problem of problems) console.error(problem);
		process.exitCode = 1;
	} else console.log(`${blocks.size} README examples compile as they say`);
} finally {
	fs.rmSync(project, { recursive: true, force: true });
}
