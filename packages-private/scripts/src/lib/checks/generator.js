// Checks that packages-private/scripts/src/lib/generate.ts refuses what it should, and says why. Each case breaks the tables
// in one way, in a copy of the tables, and runs the generator on the copy: it has to fail with the
// message of the rule that was broken, so a rule that stops being enforced fails here.
//
// What the generator writes for the real tables is in packages-private/tables/emitted/, which `pnpm test` verifies.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { tablePath, tablesFolder } from "../tables.ts";

const root = path.resolve(import.meta.dirname, "../../../../..");
/** @param {string} text */
const signature = (text) => `{ signatures: [${JSON.stringify(text)}] }`;
// A case: the table to break, the text to replace in it (or an entry to add when there is none),
// and what the generator has to say. The cases of a run break different entries, so one run of the
// generator reports them all: `run` is the target to generate, and "--check" for a rule that
// --check enforces, which runs only once the tables' entries are all found.
const cases = [
	{
		name: "an API upstream doesn't have",
		run: "types-node",
		table: "node",
		add: `"fs.nope": ${signature("(): AbsolutePath")}`,
		says: "types-node: fs.nope: no export named nope",
	},
	{
		name: "a module or global that doesn't exist",
		run: "types-node",
		table: "node",
		add: `"nope.read": ${signature("(): AbsolutePath")}`,
		says: "types-node: nope.read: no module or global named nope",
	},
	{
		name: "a returned type no overload returns",
		run: "types-node",
		table: "node",
		replace: `"os.homedir": ${signature("(): AbsolutePath")}`,
		add: `"os.homedir": { returns: { Nope: "AbsolutePath" } }`,
		says: "types-node: os.homedir: no overload returns only Nope",
	},
	{
		name: "a key in two of a copy's tables",
		run: "types-node",
		table: "node",
		add: `"btoa": ${signature("(data: string): Base64")}`,
		says: "types-node: btoa: is in both packages-private/tables/src/node.ts and packages-private/tables/src/web.ts",
	},
	{
		name: "two entries for one target",
		run: "types-node",
		table: "node",
		replace: `"os.tmpdir": ${signature("(): AbsolutePath")}`,
		add: `"os.tmpdir": [${signature("(): AbsolutePath")}, ${signature("(): AbsolutePath")}]`,
		says: "types-node: os.tmpdir: has more than one entry for this target",
	},
	{
		name: "a type both copies brand differently",
		run: "types-node",
		table: "node",
		replace: `"perf_hooks.Performance": { properties: { timeOrigin: "EpochMilliseconds" } }`,
		add: `"perf_hooks.Performance": { properties: { timeOrigin: "Milliseconds" } }`,
		says: "types-node: perf_hooks.Performance: brands timeOrigin as Milliseconds, but packages-private/tables/src/dom.ts brands Performance#timeOrigin as EpochMilliseconds",
	},
	{
		name: "a property the other copy brands, left plain without a reason",
		run: "types-node",
		table: "node",
		replace: `\t\tplain: { name: "performance.markResourceTiming() takes it from its caller, as any string." },\n`,
		add: "",
		says: "types-node: perf_hooks.PerformanceResourceTiming: packages-private/tables/src/dom.ts brands PerformanceResourceTiming#name as AbsoluteUrl: brand it here too, or say why not in `plain`",
	},
	{
		name: "a `plain` no other table brands",
		run: "types-node",
		table: "node",
		replace: `"buffer.Blob": { properties: { size: "Bytes" } }`,
		add: `"buffer.Blob": { properties: { size: "Bytes" }, plain: { type: "why" } }`,
		says: "types-node: buffer.Blob: `plain` lists type, which no other table brands",
	},
	{
		name: "a constant its module doesn't export",
		run: "types-node",
		table: "node",
		add: `"os.nope": { constant: "Bytes" }`,
		says: "types-node: os.nope: is not a constant that os exports",
	},
	{
		name: "an API of the worker's own table that the worker lib doesn't have",
		run: "lib",
		table: "webworker",
		add: `"Document#nope": ${signature("(): AbsoluteUrl")}`,
		says: "webworker: Document#nope: no module or global named Document",
	},
	{
		name: "a method its type doesn't have",
		run: "lib",
		table: "es2024",
		add: `"Array#nope": ${signature("(): SafeInteger")}`,
		says: "lib: Array#nope: Array has no member named nope",
	},
	{
		name: "an index signature its type doesn't declare",
		run: "lib",
		table: "es2024",
		add: `"Atomics": { properties: { "[string]": "unknown" } }`,
		says: "lib: Atomics: Atomics has no [string] index signature",
	},
	{
		name: "unknown results on a type with no function returning any",
		run: "lib",
		table: "es2024",
		add: `"WeakSet": { unknownResults: true }`,
		says: "lib: WeakSet: WeakSet declares no function returning any",
	},
	{
		name: "a type name that means nothing",
		run: "lib",
		table: "es2024",
		add: `"Math.abs": ${signature("(x: number): Nope")}`,
		says: "lib: Math.abs: unknown name Nope",
	},
	{
		name: "a constant that isn't a global",
		run: "lib",
		table: "es2024",
		add: `"Nope": { constant: "NaN" }`,
		says: "lib: Nope: is not a global constant",
	},
	{
		name: "a property its type doesn't have",
		run: "lib",
		table: "dom",
		replace: `"Blob": { properties: { size: "Bytes" } }`,
		add: `"Blob": { properties: { size: "Bytes", nope: "Bytes" } }`,
		says: "lib: Blob: Blob has no property named nope",
	},
	{
		name: "a method branded as a property",
		run: "lib",
		table: "dom",
		replace: `"Location": { properties: { origin: 'Origin | "null"' }, getters: { href: "AbsoluteUrl" } }`,
		add: `"Location": { properties: { origin: 'Origin | "null"', assign: "Json" } }`,
		says: "lib: Location: assign is not a property or a getter without a setter",
	},
	{
		name: "a read-only property as a getter",
		run: "lib",
		table: "dom",
		replace: `"ServiceWorker": { unknownResults: true, properties: { scriptURL: "AbsoluteUrl" } }`,
		add: `"ServiceWorker": { unknownResults: true, properties: {}, getters: { scriptURL: "AbsoluteUrl" } }`,
		says: "lib: ServiceWorker: scriptURL is read-only: brand it in `properties`",
	},
	{
		name: "a getter for a property its type inherits",
		run: "lib",
		table: "dom",
		add: `"HTMLAnchorElement": { properties: {}, getters: { href: "AbsoluteUrl" } }`,
		says: "lib: HTMLAnchorElement: href is inherited: `getters` takes a property the type declares",
	},
	{
		name: "a strict signature that replaces no original",
		run: "types-node",
		table: "node",
		add: `"os.hostname": { signatures: ["(scratch: Port): string"], strict: true }`,
		says: "types-node: os.hostname: (scratch: Port): string is strict, but replaces no original: its brands read as their primitives give (scratch: number)",
	},
	{
		name: "a parameter upstream doesn't have",
		run: "types-node --check",
		table: "node",
		replace: `"os.homedir": ${signature("(): AbsolutePath")}`,
		add: `"os.homedir": ${signature("(user: string): AbsolutePath")}`,
		says: "types-node: os.homedir: (user: string): AbsolutePath takes arguments upstream doesn't accept",
	},
	{
		name: "a brand of a type upstream doesn't return",
		run: "types-node --check",
		table: "node",
		replace: `"os.tmpdir": ${signature("(): AbsolutePath")}`,
		add: `"os.tmpdir": ${signature("(): Bytes")}`,
		says: "types-node: os.tmpdir: (): Bytes returns a type upstream's result doesn't include",
	},
	{
		name: "a brand of a type upstream doesn't return, from a signature that says `this`",
		run: "lib --check",
		table: "es2024",
		add: `"Int8Array#find": ${signature("(predicate: (value: number, index: number, obj: this) => boolean, thisArg?: any): Hex | undefined")}`,
		says: "lib: Int8Array#find: (predicate: (value: number, index: number, obj: this) => boolean, thisArg?: any): Hex | undefined returns a type upstream's result doesn't include",
	},
	{
		name: "a `corrects` with nothing to correct",
		run: "types-node --check",
		table: "node",
		replace: `"os.uptime": ${signature("(): Seconds")}`,
		add: `"os.uptime": { corrects: "why", signatures: ["(): Seconds"] }`,
		says: "types-node: os.uptime: `corrects` says its signatures differ from upstream, but they don't",
	},
];

const folder = fs.mkdtempSync(path.join(os.tmpdir(), "generator-"));
// Breaks a copy of the tables in every way the run's cases say, and runs the generator on it.
/** @param {string} name @param {typeof cases} list */
const run = async (name, list) => {
	const tables = path.join(folder, name.replace(/\W+/g, "-"));
	fs.cpSync(tablesFolder, tables, { recursive: true });
	const problems = [];
	for (const { name: what, table, add, replace } of list) {
		const file = path.join(tables, `${table}.ts`);
		const text = fs.readFileSync(file, "utf8");
		// An entry is added before the table's first one, and a replaced one has to be there.
		const start = "export default {\n";
		const at = replace ?? start;
		if (text.split(at).length !== 2) problems.push(`${what}: ${tablePath(table)} doesn't have ${at.trim()} once`);
		fs.writeFileSync(file, text.replace(at, replace === undefined ? `${start}\t${add},\n` : add));
	}
	const stderr = await new Promise((resolve) =>
		execFile(
			process.execPath,
			[
				path.join(root, "packages-private/scripts/src/bin/generate.ts"),
				"--verify",
				"--tables",
				tables,
				...name.split(" ").reverse(),
			],
			{ cwd: root },
			(error, _, output) => resolve(error ? output : "the generator accepted the tables"),
		),
	);
	for (const { name: what, says } of list)
		if (!stderr.includes(says)) problems.push(`${what}: the generator didn't say "${says}"`);
	return problems.length ? [...problems, `It said:\n${stderr.trim()}`] : [];
};

try {
	const runs = Map.groupBy(cases, (c) => c.run);
	const problems = (await Promise.all([...runs].map(([name, list]) => run(name, list)))).flat();
	if (problems.length) {
		for (const problem of problems) console.error(problem);
		process.exitCode = 1;
	} else console.log(`the generator refuses ${cases.length} kinds of broken tables`);
} finally {
	fs.rmSync(folder, { recursive: true, force: true });
}
