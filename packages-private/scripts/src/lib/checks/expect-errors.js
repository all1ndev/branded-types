// Checks that each `@ts-expect-error` in the type tests hides the error it is there for. TypeScript
// accepts the directive over any error, so a misspelled API or a wrong argument would pass as the
// plain case the line means to show.
//
// A directive hides exactly one error, of the code it names: `// @ts-expect-error TS2550: why`, and
// has to name one. What a value's type is, or isn't, is an expect-type assertion instead
// (`expectTypeOf(x).not.toExtend<B.Hex>()`), which needs no directive.
//
// It compiles a copy of packages-private-test/ with the directives taken out, next to it so that every
// relative path in it still resolves, and reads the errors. Runs after the build, like the type tests.
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";

const root = path.resolve(import.meta.dirname, "../../../../..");
const copy = path.join(root, ".expect-errors");
const directive = /\/\/ @ts-expect-error\b(?: (TS\d+)\b)?.*$/;

// Every tsconfig.json under a folder, and every type test.
/** @param {string} dir @param {(name: string) => boolean} test */
const find = (dir, test) =>
	fs
		.readdirSync(dir, { recursive: true, encoding: "utf8" })
		.filter((file) => !file.split(path.sep).includes("node_modules") && test(path.basename(file)))
		.map((file) => path.join(dir, file));

const tests = path.join(root, "packages-private-test");

fs.rmSync(copy, { recursive: true, force: true });
try {
	// Each package's node_modules is a link to its own, so the copy resolves what the package does.
	fs.cpSync(tests, copy, { recursive: true, filter: (source) => path.basename(source) !== "node_modules" });
	for (const entry of fs.readdirSync(tests, { withFileTypes: true }))
		if (entry.isDirectory() && fs.existsSync(path.join(tests, entry.name, "node_modules")))
			fs.symlinkSync(path.join(tests, entry.name, "node_modules"), path.join(copy, entry.name, "node_modules"));
	// The code each directive expects, by the line it covers: the one after it.
	const expected = new Map();
	for (const file of find(copy, (name) => name.endsWith(".ts") && !name.endsWith(".d.ts"))) {
		const lines = fs.readFileSync(file, "utf8").split("\n");
		lines.forEach((line, i) => {
			const match = line.match(directive);
			if (!match) return;
			expected.set(`${path.relative(copy, file)}:${i + 2}`, match[1]);
			lines[i] = line.replace(directive, "//");
		});
		fs.writeFileSync(file, lines.join("\n"));
	}

	// A file in two projects reports its errors twice, so they're collected by where they are.
	const found = new Map();
	const tsc = path.join(root, "packages-private/scripts/node_modules/typescript/bin/tsc");
	const outputs = await Promise.all(
		find(copy, (name) => name === "tsconfig.json").map((config) =>
			promisify(execFile)(process.execPath, [tsc, "-p", config, "--pretty", "false"], { cwd: copy }).then(
				({ stdout }) => stdout,
				// tsc exits with 2 when it reports errors, which is every project with a directive.
				(error) =>
					error instanceof Error && "stdout" in error && typeof error.stdout === "string"
						? error.stdout
						: Promise.reject(error),
			),
		),
	);
	for (const output of outputs)
		for (const line of output.split("\n").filter(Boolean)) {
			const match = line.match(/^(.+)\((\d+),(\d+)\): error (TS\d+): /);
			// Not an error at a position: a message's next line, or a failure of the project itself.
			if (!match) {
				if (/^\S/.test(line)) throw new Error(`unexpected output from tsc: ${line}`);
				continue;
			}
			const [, file = "", row, column, code] = match;
			const where = `${path.relative(copy, path.resolve(copy, file))}:${row}`;
			const errors = found.get(where) ?? found.set(where, new Set()).get(where);
			errors.add(`${code} at column ${column}`);
		}

	const problems = [];
	for (const [where, code] of expected) {
		const errors = [...(found.get(where) ?? [])];
		// The directive's own line, one above the line it covers.
		const at = where.replace(
			/:(\d+)$/,
			(/** @type {string} */ _, /** @type {string} */ row) => `:${Number(row) - 1}`,
		);
		if (!code)
			problems.push(
				`packages-private-test/${at}: name the code the directive expects, as in "@ts-expect-error TS2339: why", or check a type with expectTypeOf`,
			);
		else if (!errors.length) problems.push(`packages-private-test/${at}: the directive hides no error`);
		else if (errors.length > 1)
			problems.push(`packages-private-test/${at}: the directive hides ${errors.join(" and ")}`);
		else if (!errors[0].startsWith(`${code} `))
			problems.push(`packages-private-test/${at}: the directive hides ${errors[0]}, not ${code}`);
	}
	for (const [where, errors] of found)
		if (!expected.has(where))
			problems.push(`packages-private-test/${where}: ${[...errors].join(", ")} outside a directive`);
	if (problems.length) {
		for (const problem of problems) console.error(problem);
		process.exitCode = 1;
	} else console.log(`${expected.size} @ts-expect-error directives hide the errors they name`);
} finally {
	fs.rmSync(copy, { recursive: true, force: true });
}
