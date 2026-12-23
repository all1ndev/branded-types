// Checks that each `@ts-expect-error` in the type tests hides the error it is there for. TypeScript
// accepts the directive over any error, so a misspelled API or a wrong argument would pass as the
// plain case the line means to show.
//
// A directive hides exactly one error, of the code it names: `// @ts-expect-error TS2550: why`. One
// that names none expects TS1360, a `satisfies` that doesn't hold, which is what most lines test.
//
// It compiles a copy of test/ and of each package of packages-development/ with the directives taken
// out, next to test/ so that every relative path in it still resolves, and reads the errors. Runs after the build, like the type tests.
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";

const root = path.resolve(import.meta.dirname, "..");
const copy = path.join(root, ".expect-errors");
const directive = /\/\/ @ts-expect-error\b(?: (TS\d+)\b)?.*$/;
const unnamed = "TS1360";

// Every tsconfig.json under a folder, and every type test.
/** @param {string} dir @param {(name: string) => boolean} test */
const find = (dir, test) =>
	fs
		.readdirSync(dir, { recursive: true, encoding: "utf8" })
		.filter((file) => test(path.basename(file)))
		.map((file) => path.join(dir, file));

// Where each copied folder came from: test/, unless listed here.
const origins = new Map();
// A path in the copy, as the path of the file it copies.
/** @param {string} where */
const original = (where) => `${origins.get(where.split(/[\\/]/)[0]) ?? "test"}/${where}`;

fs.rmSync(copy, { recursive: true, force: true });
try {
	fs.cpSync(path.join(root, "test"), copy, { recursive: true });
	// And each package of packages-development, next to the test projects, so its paths to the root
	// resolve as they do there. Not its node_modules: the copy resolves its packages from the root's.
	const development = path.join(root, "packages-development");
	for (const entry of fs.readdirSync(development, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		if (fs.existsSync(path.join(copy, entry.name)))
			throw new Error(`test/${entry.name} and packages-development/${entry.name} clash`);
		fs.cpSync(path.join(development, entry.name), path.join(copy, entry.name), {
			recursive: true,
			filter: (source) => path.basename(source) !== "node_modules",
		});
		origins.set(entry.name, "packages-development");
	}
	// The code each directive expects, by the line it covers: the one after it.
	const expected = new Map();
	for (const file of find(copy, (name) => name.endsWith(".mts"))) {
		const lines = fs.readFileSync(file, "utf8").split("\n");
		lines.forEach((line, i) => {
			const match = line.match(directive);
			if (!match) return;
			expected.set(`${path.relative(copy, file)}:${i + 2}`, match[1] ?? unnamed);
			lines[i] = line.replace(directive, "//");
		});
		fs.writeFileSync(file, lines.join("\n"));
	}

	// A file in two projects reports its errors twice, so they're collected by where they are.
	const found = new Map();
	const tsc = path.join(root, "node_modules/typescript/bin/tsc");
	const outputs = await Promise.all(
		find(copy, (name) => name === "tsconfig.json").map((config) =>
			promisify(execFile)(process.execPath, [tsc, "-p", config, "--pretty", "false"], { cwd: copy }).then(
				({ stdout }) => stdout,
				// tsc exits with 2 when it reports errors, which is every project with a directive.
				(error) => error.stdout ?? Promise.reject(error),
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
			const [, file, row, column, code] = match;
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
		if (!errors.length) problems.push(`${original(at)}: the directive hides no error`);
		else if (errors.length > 1) problems.push(`${original(at)}: the directive hides ${errors.join(" and ")}`);
		else if (!errors[0].startsWith(`${code} `))
			problems.push(
				`${original(at)}: the directive hides ${errors[0]}, not ${code}${code === unnamed ? `: name the code it expects, as in "@ts-expect-error ${errors[0].split(" ")[0]}: why"` : ""}`,
			);
	}
	for (const [where, errors] of found)
		if (!expected.has(where)) problems.push(`${original(where)}: ${[...errors].join(", ")} outside a directive`);
	if (problems.length) {
		for (const problem of problems) console.error(problem);
		process.exitCode = 1;
	} else console.log(`${expected.size} @ts-expect-error directives hide the errors they name`);
} finally {
	fs.rmSync(copy, { recursive: true, force: true });
}
