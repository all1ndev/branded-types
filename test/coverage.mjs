// Checks what adding a brand asks for besides the table entry (CONTRIBUTING.md#adding-a-brand), so a
// step left out fails here rather than in a later review:
// - every brand type has a doc comment, and a row in API.md's and the README's brand tables, which
//   name no brand that isn't exported;
// - every table entry is named in a type test of a project that loads its copy.
// The second is a floor, not proof: it finds an API no test mentions, not a test that proves little.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const problems = [];

const brandsFile = "packages/builtins/src/index.ts";
const lines = read(brandsFile).split("\n");
const brands = [];
lines.forEach((line, i) => {
	const name = line.match(/^export type (\w+) = Brand</)?.[1];
	if (!name) return;
	brands.push(name);
	if (!lines[i - 1].startsWith("/**")) problems.push(`${brandsFile}:${i + 1}: ${name} has no doc comment`);
});

// The names in the brand column of a document's "## Brands" table.
const listed = (file) => {
	const section = read(file).match(/^## Brands\n([^]*?)(?=^## |(?![^]))/m)?.[1];
	if (!section) throw new Error(`${file} has no "## Brands" section`);
	const rows = section.split("\n").filter((line) => line.startsWith("|"));
	return new Set(rows.flatMap((row) => [...row.split("|")[2].matchAll(/`(\w+)`/g)].map((m) => m[1])));
};
for (const file of ["packages/builtins/API.md", "packages/builtins/README.md"]) {
	const names = listed(file);
	for (const name of brands) if (!names.has(name)) problems.push(`${file}: the brand table doesn't list ${name}`);
	for (const name of names)
		if (!brands.includes(name)) problems.push(`${file}: the brand table lists ${name}, which isn't a brand`);
}

// The type tests of the projects that load each copy, and the tables written into it.
const tests = (...folders) =>
	folders
		.flatMap((folder) => fs.readdirSync(path.join(root, folder)).map((name) => path.join(folder, name)))
		.filter((file) => file.endsWith(".mts"))
		.map(read)
		.join("\n");
const copies = [
	{
		tables: ["es2024", "es2025", "esnext", "dom", "web"],
		text: tests("test/es5", "test/es2024", "test/esnext", "test/dom"),
	},
	{ tables: ["node", "web"], text: tests("test", "test/node-dom") },
];
// Entries a test reaches without naming them, each with the test's text that does.
const unnamed = {
	"Headers#[Symbol.iterator]": "for (const [name] of headers)",
};
for (const { tables, text } of copies)
	for (const table of tables) {
		const file = `brands/${table}.mts`;
		const { default: entries } = await import(path.join(root, file));
		for (const [key, value] of Object.entries(entries)) {
			if (key in unnamed) {
				if (!text.includes(unnamed[key]))
					problems.push(`${file}: no type test has "${unnamed[key]}", for ${key}`);
				continue;
			}
			const member = key
				.split(/[.#]/)
				.at(-1)
				.replace(/^\[(.+)\]$/, "$1");
			const names = [value]
				.flat()
				.flatMap((entry) => (entry.properties ? Object.keys(entry.properties) : [member]));
			for (const name of new Set(names))
				if (!new RegExp(`(?<![\\w$])${name.replace(/[.$]/g, "\\$&")}(?![\\w$])`).test(text))
					problems.push(`${file}: no type test names ${name}, for ${key}`);
		}
	}

if (problems.length) {
	for (const problem of problems) console.error(problem);
	process.exitCode = 1;
} else console.log("every brand is documented, and every table entry is in a type test");
