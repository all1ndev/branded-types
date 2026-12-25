// Writes the tables of the brand package's API.md and README from what they describe: the brand
// types in packages-public/builtins/src/index.ts and the brand tables of @branded-types/tables. Everything around the
// tables is hand-written and stays as it is.
//
// A table sits between two HTML comments, which GitHub and npm don't show:
//   <!-- generated: brands -->            every brand with its doc comment, by group
//   <!-- generated: brand-groups -->      each group's brands, with the group's examples
//   <!-- generated: apis dom web -->      every entry of those tables, with its type
//   <!-- generated: modules node web -->  the same, in a table per Node.js module
//   <!-- /generated -->
//
// packages-private/scripts/src/lib/generate.ts runs it: `pnpm generate` rewrites the tables, and --verify and --frozen fail
// on a stale one.
import fs from "node:fs";
import path from "node:path";
import * as prettier from "prettier";
import type { SourceFile } from "typescript/ast";
import * as is from "typescript/ast/is";
import { loadTable, tablePath, tablesFolder } from "./tables.ts";

// A group of brands, as index.ts has it.
type Group = { title: string; examples: string; brands: { name: string; doc: string }[] };
// A type alias of a table's prelude or of the copy's helper types.
type Alias = { name: string; parameters: number; type: string };
// An API of a row: `Date#getTime()` is the member `getTime()` of `Date`, after a `#`.
type Api = { owner: string; separator: string; name: string };
type Row = { section: string; apis: Api[]; cell: string; note: string };
type TableRow = { section: string; cells: string[] };
type Parse = (text: string) => SourceFile;

export const documents = ["packages-public/builtins/API.md", "packages-public/builtins/README.md"];
const brandsFile = "packages-public/builtins/src/index.ts";
const helpersFile = "templates/node/branded.d.ts";

export class DocsError extends Error {}

// The brand types, in the order and the groups index.ts has them. A group starts at a `// ## Title`
// line, and the comment lines right under it are its examples.
const readBrands = (root: string) => {
	const groups: Group[] = [];
	const lines = fs.readFileSync(path.join(root, brandsFile), "utf8").split("\n");
	lines.forEach((line, i) => {
		const at = `${brandsFile}:${i + 1}`;
		const title = line.match(/^\/\/ ## (.+)$/)?.[1];
		if (title) {
			const examples: string[] = [];
			for (const next of lines.slice(i + 1)) {
				if (!next.startsWith("// ")) break;
				examples.push(next.slice(3));
			}
			groups.push({ title, examples: examples.join(" "), brands: [] });
			return;
		}
		const name = line.match(/^export type (\w+) = Brand</)?.[1];
		if (!name) return;
		const doc = lines[i - 1]?.match(/^\/\*\* (.+) \*\/$/)?.[1];
		if (!doc) throw new DocsError(`${at}: ${name} needs a one-line doc comment, which API.md shows`);
		const group = groups.at(-1);
		if (!group) throw new DocsError(`${at}: ${name} is above the first "// ## Group" line`);
		group.brands.push({ name, doc });
	});
	for (const group of groups)
		if (!group.brands.length) throw new DocsError(`${brandsFile}: the group "${group.title}" has no brands`);
	return groups;
};

const names = (text: string): string[] => text.match(/[A-Za-z_$][\w$]*/g) ?? [];
const aliases = (parse: Parse, text: string) =>
	parse(text)
		.statements.filter(is.isTypeAliasDeclaration)
		.map((s): Alias => ({ name: s.name.text, parameters: s.typeParameters?.length ?? 0, type: s.type.getText() }));

const escape = (text: string) => text.replace(/\s+/g, " ").replaceAll("|", "\\|");
// Table text is wrapped as Prettier leaves it, which a line reads without: `Dict< | (A) | (B) >`.
const oneLine = (text: string) =>
	text
		.replace(/\s+/g, " ")
		.replace(/([<(]) (\| )?/g, "$1")
		.replace(/;? ([>)])/g, "$1")
		.replace(/; }/g, " }");
const code = (text: string) =>
	text.includes("`") ? `\`\` ${escape(oneLine(text))} \`\`` : `\`${escape(oneLine(text))}\``;
const table = (header: string[], rows: string[][]) =>
	[header, header.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");

// Types with one instance, which code reaches by a name of its own: a table names the type, since
// that is what the generator rewrites, and the docs name the instance, as `process.cwd()`.
const instances: Record<string, string> = {
	"NodeJS.Process": "process",
	"NodeJS.MemoryUsageFn": "process.memoryUsage",
	"NodeJS.RequireResolve": "require.resolve",
	"perf_hooks.Performance": "perf_hooks.performance",
	"BufferConstructor": "Buffer",
	"NumberConstructor": "Number",
	"ImportMeta": "import.meta",
	"Crypto": "crypto",
	"Performance": "performance",
	"Document": "document",
	"Location": "location",
	"Window": "window",
};
const seenInstances = new Set<string>();
// An API's owner and how its member follows it: `#` for a member of a type's instances, `.` for one
// reached by name.
const owned = (owner: string, separator: string) => {
	const instance = instances[owner];
	if (instance === undefined) return { owner, separator };
	seenInstances.add(owner);
	return { owner: instance, separator: "." };
};
// A key's parts: `Date#getTime` is the member getTime of Date, `fs.readFileSync` of fs, and `btoa`
// of nothing. `globalThis.` only tells the generator where to look.
const split = (key: string) => {
	const shown = key.replace(/^globalThis\./, "");
	const at = shown.includes("#") ? shown.indexOf("#") : shown.lastIndexOf(".");
	return at < 0
		? { owner: "", separator: "", name: shown }
		: { ...owned(shown.slice(0, at), shown.charAt(at)), name: shown.slice(at + 1) };
};

export const generateDocs = async ({ root, parse }: { root: string; parse: Parse }) => {
	const groups = readBrands(root);
	const brands = new Set(groups.flatMap((g) => g.brands.map((b) => b.name)));
	// The brands a helper type of the @types/node copy stands for, through the helpers it names.
	const helperTypes = new Map(
		aliases(parse, fs.readFileSync(path.join(root, helpersFile), "utf8")).map((a) => [a.name, names(a.type)]),
	);
	const brandsOf = (text: string, preludes: Map<string, Alias>, seen = new Set<string>()) => {
		const found = new Set<string>();
		for (const name of names(text)) {
			if (brands.has(name)) found.add(name);
			const type = preludes.get(name)?.type ?? helperTypes.get(name)?.join(" ");
			if (type === undefined || seen.has(name)) continue;
			seen.add(name);
			for (const brand of brandsOf(type, preludes, seen)) found.add(brand);
		}
		return found;
	};

	// A table's rows: one per API, or per run of APIs that share a type. A note starts a row, and
	// reads as the note of its owner's APIs that follow, so an entry's comment goes on the first of
	// a family (`Date#setTime` for the setters); another owner's APIs start a row of their own.
	// `section` names the part of the document a key's row goes in, which a run stays within.
	const used = new Set<string>();
	const rowsOf = async (name: string, section: (key: string) => string = () => ""): Promise<TableRow[]> => {
		used.add(name);
		const { default: entries, prelude = "" } = await loadTable(name);
		const preludes = new Map(aliases(parse, prelude).map((a) => [a.name, a]));
		// A prelude alias without parameters reads as its type, as the copies have it: `BrandedUUID`
		// is how a table names the brand inside "node:crypto", where `UUID` is crypto's own type.
		const plain = (text: string): string =>
			text.replace(/[A-Za-z_$][\w$]*/g, (word) => {
				const alias = preludes.get(word);
				if (!alias || alias.parameters) return word;
				const type = plain(alias.type);
				return /^[\w$.]+$/.test(type) ? type : `(${type})`;
			});
		const typeCell = (text: string) => {
			const shown = plain(text);
			const all = brandsOf(shown, preludes);
			const behind = [...all].filter((brand) => !names(shown).includes(brand));
			return { brands: all, cell: code(shown) + (behind.length ? `: ${behind.map(code).join(", ")}` : "") };
		};
		const rows: Row[] = [];
		for (const [key, value] of Object.entries(entries))
			for (const entry of [value].flat()) {
				const { owner, separator, name: member } = split(key);
				const items: { type: string; apis: Api[] }[] = [];
				const add = (item: Api, type: string) => {
					const same = items.find((i) => i.type === type);
					if (same) same.apis.push(item);
					else items.push({ type, apis: [item] });
				};
				if (entry.properties)
					for (const [property, type] of Object.entries({ ...entry.properties, ...entry.getters }))
						add({ ...owned(key.replace(/^globalThis\./, ""), "#"), name: property }, type);
				else if (entry.constant !== undefined) add({ owner, separator, name: member }, entry.constant);
				else if (entry.returns)
					add({ owner, separator, name: `${member}()` }, Object.values(entry.returns).join(" | "));
				else {
					const signatures = (entry.signatures ?? []).map((text) => {
						const [declaration] = parse(`declare function f${text};`).statements;
						if (!declaration || !is.isFunctionDeclaration(declaration) || !declaration.type)
							throw new DocsError(
								`${tablePath(name)}: ${key}: ${text} is not a signature with a returned type`,
							);
						const parameters = declaration.parameters.map((p) => p.getText()).join(", ");
						return { parameters, type: declaration.type.getText() };
					});
					// The parameters are shown when they decide the type: several types, or a branded input.
					const decide =
						new Set(signatures.map((s) => s.type)).size > 1 ||
						signatures.some((s) => names(plain(s.parameters)).some((word) => brands.has(word)));
					for (const { parameters, type } of signatures)
						add({ owner, separator, name: `${member}(${decide ? plain(parameters) : ""})` }, type);
				}
				const note = escape(entry.comment ?? "");
				// `unknownResults` adds a row of its own, with a note of its own: the entry's comment is
				// about its brands.
				const handlers = entry.unknownResults
					? [
							{
								type: "(…) => unknown",
								apis: [
									key === "globalThis"
										? { owner: "", separator: "", name: "on…" }
										: // A callback type's own call signature: OnErrorEventHandlerNonNull.
											/(?:NonNull|Callback)$/.test(key)
											? { owner: key, separator: "", name: "()" }
											: { ...owned(key, "#"), name: "on…" },
								],
								note: escape(
									"An event handler property's result is `unknown` rather than `any`; any function still fits.",
								),
							},
						]
					: [];
				[...items.map((item, i) => ({ ...item, note: i ? "" : note })), ...handlers].forEach(
					({ type, apis, note }) => {
						const { brands: found, cell } = typeCell(type);
						// An overload that brands nothing is there so that a call with plain values still
						// type-checks: it has a row only for what the entry's comment says about it.
						if (!found.size && !note) return;
						const unique = apis.filter((a, j) => apis.findIndex((b) => b.name === a.name) === j);
						const row = { section: section(key), apis: unique, cell, note };
						const last = rows.at(-1);
						const continues = last?.note
							? row.note === last.note || (!row.note && unique[0]?.owner === last.apis.at(-1)?.owner)
							: !row.note;
						if (last && continues && last.section === row.section && last.cell === row.cell)
							last.apis.push(...unique);
						else rows.push(row);
					},
				);
			}
		// An API after another of the same owner goes by its member: `Date#getTime()`, `#valueOf()`.
		const label = (api: Api, i: number, apis: Api[]) =>
			code(`${apis[i - 1]?.owner === api.owner ? "" : api.owner}${api.separator}${api.name}`);
		return rows.map(({ section, apis, cell, note }) => ({
			section,
			cells: [apis.map(label).join(", "), cell, note],
		}));
	};
	const apiTable = (rows: TableRow[]) =>
		table(
			["API", "Type", "Notes"],
			rows.map((row) => row.cells),
		);
	// A Node.js module's name, for a key that starts at one: the generator looks a key up in a
	// module before the globals unless it starts with `globalThis.`, and every module's name starts
	// in lower case.
	const moduleOf = (key: string) => {
		const [first = "", ...rest] = key.split(/[.#]/);
		return rest.length && /^[a-z]/.test(first) && first !== "globalThis" ? first : undefined;
	};

	const regions: Record<string, (tables: string[]) => string | Promise<string>> = {
		"brands": () =>
			table(
				["Group", "Brand", "Meaning"],
				groups.flatMap((g) => g.brands.map((b, i) => [i ? "" : g.title, code(b.name), escape(b.doc)])),
			),
		"brand-groups": () =>
			table(
				["", "Brands", "From, for example"],
				groups.map((g) => [g.title, g.brands.map((b) => code(b.name)).join(", "), escape(g.examples)]),
			),
		"apis": async (tables) => apiTable((await Promise.all(tables.map((name) => rowsOf(name)))).flat()),
		"modules": async (tables) => {
			const rows = (await Promise.all(tables.map((name) => rowsOf(name, (key) => moduleOf(key) ?? "")))).flat();
			const byModule = Map.groupBy(rows, (row) => row.section);
			return [...byModule.keys()]
				.sort()
				.map(
					(module) =>
						`### ${module ? `\`node:${module}\`` : "Globals"}\n\n${apiTable(byModule.get(module) ?? [])}`,
				)
				.join("\n\n");
		},
	};

	const output = new Map<string, string>();
	for (const file of documents) {
		const text = fs.readFileSync(path.join(root, file), "utf8");
		const parts = text.split(/(<!-- generated: [^>]*? -->\n[^]*?<!-- \/generated -->)/);
		for (let i = 1; i < parts.length; i += 2) {
			const [kind = "", ...args] = (parts[i]?.match(/^<!-- generated: ([^>]*?) -->/)?.[1] ?? "").split(" ");
			const region = regions[kind];
			if (!region) throw new DocsError(`${file}: no generated table is called "${kind}"`);
			parts[i] =
				`<!-- generated: ${[kind, ...args].join(" ")} -->\n\n${await region(args)}\n\n<!-- /generated -->`;
		}
		if (/<!-- \/?generated/.test(parts.filter((_, i) => i % 2 === 0).join("")))
			throw new DocsError(`${file}: a "generated" comment has no pair`);
		const options = await prettier.resolveConfig(path.join(root, file));
		output.set(file, await prettier.format(parts.join(""), { ...options, filepath: path.join(root, file) }));
	}
	for (const type of Object.keys(instances))
		if (!seenInstances.has(type))
			throw new DocsError(
				`packages-private/scripts/src/lib/docs.ts: no table has a key of ${type}, which \`instances\` names`,
			);
	// A table no document shows would be a set of brands no one can look up.
	for (const name of fs.readdirSync(tablesFolder).map((f) => f.match(/^(.+)\.ts$/)?.[1]))
		if (name && name !== "types" && !used.has(name))
			throw new DocsError(`${documents[0]} has no generated table for ${tablePath(name)}`);
	return output;
};
