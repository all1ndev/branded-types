// Checks that every table entry is named in a type test of a project that loads its copy, so an
// entry added without one (CONTRIBUTING.md#adding-a-brand) fails here rather than in a later review.
// It is a floor, not proof: it finds an API no test mentions, not a test that proves little.
import fs from "node:fs";
import path from "node:path";
import { loadTable, tablePath } from "../tables.ts";

const root = path.resolve(import.meta.dirname, "../../../../..");
/** @param {string} file */
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const problems = [];

// The type tests of the projects that load each copy, and the tables written into it.
/** @param {string[]} folders */
const tests = (...folders) =>
	folders
		.map((folder) => path.join(folder, "src"))
		.flatMap((folder) => fs.readdirSync(path.join(root, folder)).map((name) => path.join(folder, name)))
		.filter((file) => file.endsWith(".ts"))
		.map(read)
		.join("\n");
const copies = [
	{
		tables: ["es2024", "es2025", "esnext", "dom", "web"],
		text: tests(
			"packages-private-test/es5",
			"packages-private-test/es2024",
			"packages-private-test/esnext",
			"packages-private-test/dom",
		),
	},
	{ tables: ["node", "web"], text: tests("packages-private-test/node", "packages-private-test/node-dom") },
	// The worker lib's copy: its own table. The dom and web entries it shares are tested above.
	{ tables: ["webworker"], text: tests("packages-private-test/webworker") },
];
// Entries a test reaches without naming them, each with the test's text that does.
/** @type {Record<string, string>} */
const unnamed = {
	"Headers#[Symbol.iterator]": "for (const [name] of headers)",
	// An index signature has no name to look for.
	"Storage": 'localStorage["theme"]',
};
for (const { tables, text } of copies)
	for (const table of tables) {
		const file = tablePath(table);
		const { default: entries } = await loadTable(table);
		for (const [key, value] of Object.entries(entries)) {
			const reached = unnamed[key];
			if (reached !== undefined) {
				if (!text.includes(reached)) problems.push(`${file}: no type test has "${reached}", for ${key}`);
				continue;
			}
			// A constructor is named by `new` and its class: `new tty.ReadStream(`, `new ReadStream(`. An
			// interface's construct signatures by the global typed with it: `new Map(` for MapConstructor.
			const constructed =
				key.endsWith("#constructor") &&
				key
					.slice(0, -"#constructor".length)
					.split(".")
					.at(-1)
					?.replace(/(?<=.)Constructor$/, "");
			const member = constructed
				? `new (?:[\\w$]+\\.)*${constructed}`
				: (key.split(/[.#]/).at(-1) ?? "").replace(/^\[(.+)\]$/, "$1");
			const names = [value]
				.flat()
				.flatMap((entry) =>
					entry.properties ? Object.keys({ ...entry.properties, ...entry.getters }) : [member],
				);
			for (const name of new Set(names))
				if (
					!new RegExp(`(?<![\\w$])${constructed ? name : name.replace(/[.$]/g, "\\$&")}(?![\\w$])`).test(text)
				)
					problems.push(`${file}: no type test names ${name}, for ${key}`);
		}
	}

// Every brand type, in each project that tests @branded-types/shim: plain where the program
// registers nothing, the brand or the plain type where it registers what the loaded copies return.
const brands = [...read("packages-public/builtins/src/index.ts").matchAll(/^export type (\w+) = Brand</gm)].map(
	(m) => m[1],
);
for (const folder of fs
	.readdirSync(path.join(root, "packages-private-test"))
	.filter((name) => name.startsWith("shim"))) {
	const text = tests(`packages-private-test/${folder}`);
	for (const brand of brands)
		if (!text.includes(`shim.${brand}>`))
			problems.push(`packages-private-test/${folder}: no type test names shim.${brand}`);
}

if (problems.length) {
	for (const problem of problems) console.error(problem);
	process.exitCode = 1;
} else console.log("every table entry is in a type test, and every brand in each shim test");
