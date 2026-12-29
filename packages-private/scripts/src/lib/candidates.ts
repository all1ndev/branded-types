// Lists APIs that are still plain in the copies but whose names suggest a brand: `mtimeNs` returning
// a bigint, `pid` a number, `href` a string. A type that is an alias of one counts as it
// (`GPUSize64Out` is a number), and an alias that says what the number is suggests a brand whatever
// the name: `domComplete: DOMHighResTimeStamp`. It reads the members of interfaces and classes, of
// object types at any depth (`TestCoverage#summary.files.path`, through arrays and unions), and the
// variables of modules and of the global scope (`http.maxHeaderSize`). And what the caller passes in,
// which strict signatures and `properties` brand: parameters (`fs.fchmod(fd)`) and the members of
// options types (`http.AgentOptions#timeout`). A starting point for new table entries, not a list
// to brand wholesale: check each against the rules in CONTRIBUTING.md#adding-a-brand.
//
// It loads the lib copies and the @types/node copy the way a user's program does (libReplacement on,
// @types/node from the workspace), so an API a table already brands doesn't show up. Build the copies
// first (`pnpm build`).
//
// Some of what it lists stays plain for good (a name that suggests a brand the value doesn't have), so
// packages-private/scripts/src/lib/candidates-baseline.json keeps the keys already looked at, and only the others print:
// what a table change or an upstream release added since. --all prints every candidate, and --update
// rewrites the baseline to the current list, after the new ones are branded or judged plain.
//
// --any lists instead every `any` the copies still give a caller: what a function or method returns,
// a property, a getter, an index signature or a variable reads, a parameter of a callback the runtime
// calls (`on("data", (chunk: any) => void)`) and of a method of a type the caller fills in. Each is a
// candidate for `unknown` (CONTRIBUTING.md#unknown-for-any). An `any` the caller passes in isn't listed:
// as a parameter it takes what `unknown` takes. It has no baseline: the list is what is left to do.
//
// Usage: node packages-private/scripts/src/lib/candidates.ts [--json] [--all | --update | --any]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import { NodeFlags, SyntaxKind } from "typescript/ast";
import * as is from "typescript/ast/is";
import { API } from "typescript/sync";
import type { Declaration } from "./ast.ts";

const root = path.resolve(import.meta.dirname, "../../../..");
// Strict: a misspelled flag fails, rather than print the default list as if it had been asked for.
const {
	values: { json, all, update, any: anyMode },
} = parseArgs({
	options: {
		json: { type: "boolean" },
		all: { type: "boolean" },
		update: { type: "boolean" },
		any: { type: "boolean" },
	},
});
const baselineFile = path.join(import.meta.dirname, "candidates-baseline.json");

// Each rule matches the words of a member's name (`mtimeNs` → mtime, ns) and the primitive it
// returns, and suggests a brand. `outputsOnly` leaves a rule out for what the caller passes in, where
// a plain value is legitimate: `fs.readFile("relative")`, `fetch("/api")`, `postMessage(data, "*")`,
// `net.connect({ host: "localhost" })`. `inputsOnly` is the other way round.
const rules: {
	type: string;
	last?: string[];
	words?: string[];
	brand: string;
	outputsOnly?: true;
	inputsOnly?: true;
}[] = [
	// Time
	{ type: "number", last: ["ms", "millis", "milliseconds"], brand: "Milliseconds" },
	{ type: "number", last: ["us", "micros", "microseconds"], brand: "Microseconds" },
	{ type: "number", last: ["ns", "nanos", "nanoseconds"], brand: "Nanoseconds" },
	{ type: "bigint", last: ["ns", "nanos", "nanoseconds", "bigint"], brand: "BigIntNanoseconds or EpochNanoseconds" },
	{ type: "number", last: ["s", "sec", "secs", "seconds"], brand: "Seconds" },
	{ type: "number", last: ["minutes"], brand: "Minutes" },
	{ type: "number", last: ["hours"], brand: "Hours" },
	{
		type: "number",
		last: ["timeout", "delay", "interval", "duration", "elapsed", "uptime", "ttl", "latency"],
		brand: "a duration (check the unit)",
	},
	{
		type: "number",
		last: ["time", "timestamp", "now", "stamp"],
		brand: "EpochMilliseconds or PerformanceTimestamp (check the clock)",
	},
	{
		type: "number",
		last: ["start", "end", "origin"],
		brand: "EpochMilliseconds or PerformanceTimestamp (check the clock)",
		outputsOnly: true,
	},
	// What the caller passes as a start or an end is mostly a position: `Array#slice(start, end)`.
	{ type: "number", last: ["start", "end"], brand: "ZeroBased, or a time (check)", inputsOnly: true },
	// Sizes
	{ type: "number", last: ["bytes", "size", "rss", "mark"], brand: "Bytes" },
	{ type: "number", words: ["byte"], brand: "Bytes" },
	{ type: "number", words: ["bytes"], brand: "Bytes" },
	{ type: "number", last: ["kb", "kilobytes"], brand: "Kilobytes" },
	// Identity
	{ type: "number", last: ["pid", "ppid"], brand: "Pid" },
	{ type: "number", last: ["port"], brand: "Port" },
	{ type: "number", last: ["uid"], brand: "Uid" },
	{ type: "number", last: ["gid"], brand: "Gid" },
	{ type: "number", last: ["fd"], brand: "FileDescriptor" },
	{ type: "number", last: ["mode", "umask"], brand: "FileMode" },
	{ type: "number", last: ["id"], brand: "an id brand (AsyncId, TimerId, …) or a new one" },
	// Numbers
	{ type: "number", last: ["line", "lineno", "column", "colno", "col"], brand: "ZeroBased or OneBased" },
	{ type: "number", last: ["index"], brand: "ZeroBased" },
	{ type: "number", last: ["count"], brand: "SafeInteger" },
	// Strings
	{
		type: "string",
		last: ["path", "dir", "dirname", "file", "filename", "cwd", "homedir", "tmpdir", "directory"],
		brand: "AbsolutePath",
		outputsOnly: true,
	},
	{ type: "string", last: ["url", "href", "uri", "src", "referrer"], brand: "AbsoluteUrl", outputsOnly: true },
	{ type: "string", last: ["origin"], brand: "Origin", outputsOnly: true },
	{ type: "string", last: ["uuid"], brand: "UUID" },
	{ type: "string", last: ["address", "ip"], brand: "IPv4 or IPv6", outputsOnly: true },
	{ type: "string", last: ["cidr"], brand: "Cidr" },
	{ type: "string", last: ["mac"], brand: "MacAddress" },
	{ type: "string", last: ["locale", "lang", "language", "locales"], brand: "UnicodeCanonicalizedLocaleIdentifier" },
	{ type: "string", last: ["zone"], words: ["time"], brand: "TimeZoneId" },
	{ type: "string", last: ["currency"], brand: "CurrencyCode" },
	{ type: "string", last: ["hex", "digest"], brand: "Hex" },
	{ type: "string", words: ["fingerprint"], brand: "ColonHexFingerprint" },
	{ type: "string", words: ["base64"], brand: "Base64" },
	{ type: "string", last: ["base64url"], brand: "Base64Url" },
	{ type: "string", last: ["json"], brand: "Json" },
	{ type: "string", last: ["pem"], brand: "Pem" },
];
// A type alias that says what a number is, whatever the member is called: the DOM lib types
// `domComplete` and `renderTime` as DOMHighResTimeStamp.
const aliasRules: Record<string, string> = {
	DOMHighResTimeStamp: "PerformanceTimestamp, or Milliseconds for a duration",
	EpochTimeStamp: "EpochMilliseconds",
};

// Types whose properties the caller fills in, so their values aren't the runtime's to promise.
// The inspector protocol's `…ParameterType` types are what a caller sends.
const callerFilled =
	/(Options|Init|Config|Configuration|Settings|Args|Arguments|Params|Parameters|ParameterType|Dictionary|Descriptor|Opts)$/;
// Except what a `resolvedOptions()` returns, which the runtime fills in. Its brands go on the method's
// return type (`ResolvedDateTimeFormatOptions & { timeZone: TimeZoneId }`), so its own members stay
// plain and aren't read.
const resolved = /^Resolved/;

// A constant's name: `BYTES_PER_ELEMENT`, `HTTP_STATUS_REQUEST_TIMEOUT`.
const constant = (name: string) => /^[A-Z][A-Z\d]*(?:_[A-Z\d]+)+$/.test(name);

const words = (name: string) =>
	name
		.replace(/([a-z\d])([A-Z])/g, "$1 $2")
		.replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
		.split(/[\s_$]+/)
		.filter(Boolean)
		.map((w: string) => w.toLowerCase());

const match = (name: string, type: string, alias: string | undefined, input: boolean) => {
	const w = words(name);
	const found = alias !== undefined && aliasRules[alias] !== undefined ? [aliasRules[alias]] : [];
	for (const rule of rules) {
		if (rule.type !== type || (input ? rule.outputsOnly : rule.inputsOnly)) continue;
		if (rule.last && !rule.last.includes(w.at(-1) ?? "")) continue;
		if (rule.words && !rule.words.every((x) => w.includes(x))) continue;
		if (!found.includes(rule.brand)) found.push(rule.brand);
	}
	return found;
};

// The aliases of a primitive, by name: `type DOMHighResTimeStamp = number`. A name that two files
// give different types is left out.
const aliases = new Map<string, string | undefined>();
// The primitive a type annotation is made of, when it's only that primitive: `number`,
// `string | undefined`, `Promise<bigint>`, `readonly number[]`, or an alias of one, with the first
// alias it goes through.
const primitiveOf = (text: string) => {
	let t = text.replace(/\s+/g, " ").trim();
	let alias: string | undefined;
	for (let previous; previous !== t;) {
		previous = t;
		const aliased = aliases.get(t);
		if (aliased !== undefined) {
			alias ??= t;
			t = aliased.replace(/\s+/g, " ").trim();
		}
		t = t
			.replace(/^\((.*)\)$/, "$1")
			.replace(/^(?:Promise|PromiseLike|ReadonlyArray|Array)<(.*)>$/, "$1")
			.replace(/^readonly /, "")
			.replace(/\[\]$/, "")
			.replace(/ \| (?:undefined|null)\b/g, "")
			.replace(/^(?:undefined|null) \| /, "")
			.trim();
	}
	return ["number", "string", "bigint"].includes(t) ? { primitive: t, alias } : undefined;
};

const branded = (text: string) => /@branded-types\/builtins|branded\.js"/.test(text);

// From the scripts package, where TypeScript finds the @typescript/lib-* copies it installs.
const api = new API({ cwd: path.join(root, "packages-private/scripts") });
const empty: string = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "candidates-")), "empty.ts");
fs.writeFileSync(empty, "");
// However the script ends: a thrown error and --update's process.exit() included.
process.on("exit", () => fs.rmSync(path.dirname(empty), { recursive: true, force: true }));
// The programs a user's project can be: the DOM lib with @types/node, and the worker lib, which
// declares many of the DOM lib's types again and can't load with it.
const programs = [
	{ lib: ["lib.esnext.d.ts", "lib.dom.d.ts"], types: ["node"] },
	{ lib: ["lib.esnext.d.ts", "lib.webworker.d.ts"], types: [] },
].map((options) => {
	const [project] = api
		.createSnapshot({
			createPrograms: [
				{
					rootFiles: [empty],
					compilerOptions: {
						...options,
						typeRoots: [path.join(root, "packages-private/scripts/node_modules/@types")],
						libReplacement: true,
					},
				},
			],
		})
		.getProjects();
	if (!project) throw new Error("TypeScript made no program of the root file");
	return project.program;
});

// Every declaration of a member, by key, so an API counts as branded when any overload is.
type Member = {
	key: string;
	owner: string;
	name: string;
	kind: string;
	declarations: { where: string; type: string; branded: boolean; readonly: boolean; givesAny: boolean }[];
};

// Whether reading a type gives an `any`, with `out` false for a type the reader writes (a parameter):
// `any` itself, in a function's result, a property, an element or a type argument, and in a
// callback's parameters, which flip twice. Not in a conditional type's condition
// (`typeof globalThis extends { onmessage: any }`), nor a type parameter's default or constraint.
const givesAny = (node: Declaration, out: boolean): boolean => {
	if (!node) return false;
	if (node.kind === SyntaxKind.AnyKeyword) return out;
	if (is.isFunctionOrConstructorTypeNode(node) || is.isSignatureDeclaration(node))
		return (
			(node.parameters ?? []).some(
				(p: Declaration) => !(is.isIdentifier(p.name) && p.name.text === "this") && givesAny(p.type, !out),
			) || givesAny(node.type, out)
		);
	if (is.isConditionalTypeNode(node)) return givesAny(node.trueType, out) || givesAny(node.falseType, out);
	if (is.isUnionOrIntersectionTypeNode(node)) return node.types.some((t: Declaration) => givesAny(t, out));
	if (is.isTupleTypeNode(node)) return node.elements.some((t: Declaration) => givesAny(t, out));
	if (is.isTypeReferenceNode(node)) return (node.typeArguments ?? []).some((t: Declaration) => givesAny(t, out));
	if (is.isArrayTypeNode(node)) return givesAny(node.elementType, out);
	if (is.isTypeLiteralNode(node)) return node.members.some((m: Declaration) => givesAny(m, out));
	if (is.isPropertySignatureDeclaration(node) || is.isIndexSignatureDeclaration(node))
		return givesAny(node.type, out);
	if (
		is.isParenthesizedTypeNode(node) ||
		is.isTypeOperatorNode(node) ||
		is.isNamedTupleMember(node) ||
		is.isRestTypeNode(node) ||
		is.isOptionalTypeNode(node) ||
		is.isMappedTypeNode(node)
	)
		return givesAny(node.type, out);
	return false;
};
const members = new Map<string, Member>();

const hasModifier = (node: Declaration, kind: SyntaxKind): boolean =>
	node.modifiers?.some((m: Declaration) => m.kind === kind) ?? false;

// A file both programs load, as the ES libs are, is read once.
const read = new Set<string>();
for (const program of programs)
	for (const fileName of program.getSourceFileNames()) {
		if (fileName === empty) continue;
		const real = fs.realpathSync(fileName);
		if (read.has(real)) continue;
		read.add(real);
		// A lib file TypeScript loads from its own folder, since no copy has a brand in it.
		const copy = real.startsWith(path.join(root, "packages-public-generated") + path.sep);
		const builtinLib = /\/lib\/lib\.[\w.]+\.d\.ts$/.test(real) && !copy;
		// The copies, and TypeScript's lib files no copy replaces. Not what @types/node depends on, such as
		// undici-types: the copy can't brand it.
		if (!builtinLib && !copy) continue;
		// The @types/node copy's helper types restate upstream's types with brands: what they leave plain
		// is upstream's, and shows up there.
		if (real === path.join(root, "packages-public-generated/node/branded.d.ts")) continue;
		const source = program.getSourceFile(fileName);
		if (!source) continue;
		const text = source.text;
		const where = builtinLib ? `typescript/lib/${path.basename(real)}` : path.relative(root, real);
		const lineOf = (node: Declaration) => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
		const textOf = (node: Declaration) => text.slice(node.getStart(source), node.end);

		const add = (
			key: string,
			owner: string,
			node: Declaration,
			typeNode: Declaration,
			kind: string,
			isConst = false,
			name: string = node.name.text,
		) => {
			if (!typeNode) return;
			const typeText = textOf(typeNode);
			const entry: Member = members.get(key) ?? { key, owner, name, kind, declarations: [] };
			members.set(key, entry);
			entry.declarations.push({
				where: `${where}:${lineOf(node)}`,
				type: typeText,
				branded: branded(typeText),
				readonly: kind === "getter" || isConst || hasModifier(node, SyntaxKind.ReadonlyKeyword),
				// What the caller passes in reads the other way round. A method's parameters are entries
				// of their own, so its type here is its result.
				givesAny: givesAny(typeNode, kind !== "parameter" && kind !== "option"),
			});
		};

		// The parameters of a function, a method or a constructor, keyed `fs.read(fd)`, and the
		// properties of an object type one takes, `timers.setInterval(options).ref`: values the caller
		// passes in, which a strict signature brands.
		const parameters = (key: string, owner: string, node: Declaration): void => {
			for (const parameter of node.parameters ?? []) {
				if (!is.isIdentifier(parameter.name) || parameter.name.text === "this") continue;
				const parameterKey = `${key}(${parameter.name.text})`;
				add(parameterKey, owner, parameter, parameter.type, "parameter");
				literals(parameterKey, parameter.type, true, true);
			}
		};
		// The members of an interface, a class or an object type, keyed after `prefix`: `fs.Stats#size`,
		// and for a nested object type its path, `TestCoverage#summary.files.path`. With `input`, the
		// members of a type the caller fills in (`net.ListenOptions#port`), as "option"s. Its methods are
		// callbacks, whose parameters are what the runtime passes, as "argument"s: TypeScript compares a
		// method's parameters both ways, so a branded one still takes a hook typed with plain values
		// (`async_hooks.HookCallbacks#init(asyncId)`). A property typed as a function is compared one
		// way, and branding its parameters would take callbacks upstream refuses, so it's left out.
		const visitMembers = (owner: string, prefix: string, list: readonly Declaration[], input = false): void => {
			for (const member of list) {
				if (anyMode && !input && is.isIndexSignatureDeclaration(member)) {
					const index = member.parameters[0]?.type;
					if (index)
						add(
							`${prefix}[${textOf(index)}]`,
							owner,
							member,
							member.type,
							"index",
							false,
							`[${textOf(index)}]`,
						);
					continue;
				}
				// What calling the type gives (NodeJS.Require's `(id: string): any`, which `require()` is).
				if (
					anyMode &&
					!input &&
					(is.isCallSignatureDeclaration(member) || is.isConstructSignatureDeclaration(member))
				) {
					const name = is.isCallSignatureDeclaration(member) ? "()" : "new()";
					add(`${prefix}${name}`, owner, member, member.type, "call", false, name);
					continue;
				}
				if (!input && is.isConstructorDeclaration(member)) {
					parameters(`${prefix}constructor`, owner, member);
					continue;
				}
				// Every kind of member this reads has a name, which the type of a member in general doesn't.
				const { name } = member as { name?: Declaration };
				if (!name || !(is.isIdentifier(name) || is.isStringLiteral(name)) || constant(name.text)) continue;
				const key = `${prefix}${name.text}`;
				if (input) {
					const callback =
						member.type && (is.isFunctionTypeNode(member.type) || is.isConstructorTypeNode(member.type));
					if ((is.isPropertySignatureDeclaration(member) || is.isPropertyDeclaration(member)) && !callback) {
						add(key, owner, member, member.type, "option");
						literals(key, member.type, true, true);
					} else if (is.isMethodSignatureDeclaration(member))
						for (const parameter of member.parameters ?? [])
							if (is.isIdentifier(parameter.name) && parameter.name.text !== "this")
								add(`${key}(${parameter.name.text})`, owner, parameter, parameter.type, "argument");
				} else if (is.isMethodSignatureDeclaration(member) || is.isMethodDeclaration(member)) {
					add(key, owner, member, member.type, "method");
					parameters(key, owner, member);
				} else if (is.isGetAccessorDeclaration(member)) add(key, owner, member, member.type, "getter");
				else if (is.isPropertySignatureDeclaration(member) || is.isPropertyDeclaration(member)) {
					if (member.type && (is.isFunctionTypeNode(member.type) || is.isConstructorTypeNode(member.type))) {
						add(key, owner, member, member.type.type, "method");
						parameters(key, owner, member.type);
					} else {
						add(key, owner, member, member.type, "property");
						literals(key, member.type, true);
					}
				}
			}
		};
		// The object types a type is made of, through unions, intersections, parentheses, arrays and
		// type arguments (`Array<{ path: string }>`), visited as members of `key`.
		const literals = (key: string, type: Declaration, nested = false, input = false): void => {
			if (!type) return;
			if (is.isTypeLiteralNode(type)) visitMembers(key, nested ? `${key}.` : `${key}#`, type.members, input);
			else if (is.isUnionOrIntersectionTypeNode(type))
				for (const t of type.types) literals(key, t, nested, input);
			else if (is.isParenthesizedTypeNode(type) || is.isTypeOperatorNode(type))
				literals(key, type.type, nested, input);
			else if (is.isArrayTypeNode(type)) literals(key, type.elementType, nested, input);
			else if (is.isTypeReferenceNode(type))
				for (const t of type.typeArguments ?? []) literals(key, t, nested, input);
		};
		// `scope` is the dotted path a key starts with: the module ("fs", without "node:"), then
		// namespaces. A global script has none.
		const visit = (node: Declaration, scope: string[]) => {
			if (is.isModuleDeclaration(node)) {
				const name = is.isStringLiteral(node.name) ? node.name.text.replace(/^node:/, "") : node.name.text;
				const inner = name === "global" ? [] : [...scope, name];
				if (node.body) visit(node.body, inner);
				return;
			}
			if (is.isModuleBlock(node) || is.isSourceFile(node)) {
				for (const statement of node.statements) visit(statement, scope);
				return;
			}
			if (is.isTypeAliasDeclaration(node)) {
				const name = node.name.text;
				if (!node.typeParameters?.length) {
					const type = textOf(node.type);
					aliases.set(name, aliases.has(name) && aliases.get(name) !== type ? undefined : type);
				}
				if (!resolved.test(name))
					literals([...scope, name].join("."), node.type, false, callerFilled.test(name));
				return;
			}
			// `declare var origin: string`, `const maxHeaderSize: number`. Not the `constants` a module
			// exports: they are a protocol's or a library's (`ZSTD_c_jobSize`), which no brand describes.
			if (is.isVariableStatement(node)) {
				const isConst = (node.declarationList.flags & NodeFlags.Const) !== 0;
				for (const d of node.declarationList.declarations) {
					if (
						!is.isIdentifier(d.name) ||
						!d.type ||
						constant(d.name.text) ||
						[...scope, d.name.text].includes("constants")
					)
						continue;
					const key = [...scope, d.name.text].join(".");
					if (is.isFunctionTypeNode(d.type)) {
						add(key, scope.join("."), d, d.type.type, "function");
						parameters(key, scope.join("."), d.type);
					} else {
						add(key, scope.join("."), d, d.type, "variable", isConst);
						literals(key, d.type);
					}
				}
				return;
			}
			// Not `fs.chown.__promisify__`: what util.promisify() makes of a function, which a table brands
			// through the function itself.
			if (is.isFunctionDeclaration(node) && node.name && node.name.text !== "__promisify__") {
				const key = [...scope, node.name.text].join(".");
				add(key, scope.join("."), node, node.type, "function");
				parameters(key, scope.join("."), node);
				return;
			}
			if ((is.isInterfaceDeclaration(node) || is.isClassDeclaration(node)) && node.name) {
				const owner = [...scope, node.name.text].join(".");
				if (resolved.test(node.name.text)) return;
				visitMembers(owner, `${owner}#`, node.members, callerFilled.test(node.name.text));
			}
		};
		visit(source, []);
	}
// Everything below works from what the loop collected.
api.close();

// A member name branded on any type, so one inherited from a plain base (`StatsBase#size`, branded
// on `Stats`) can be told apart.
const brandedNames = new Map<string, string[]>();
for (const entry of members.values())
	if (entry.declarations.some((d) => d.branded))
		brandedNames.set(entry.name, [...(brandedNames.get(entry.name) ?? []), entry.key]);

// Every `any` a caller still gets, by kind.
if (anyMode) {
	// A parameter that gives an `any` does so through a callback it takes.
	const kinds: Record<string, string> = { parameter: "callback argument", option: "callback argument in options" };
	const found = [...members.values()]
		.flatMap((entry) => {
			const declaration = entry.declarations.find((d) => d.givesAny);
			return declaration
				? [
						{
							key: entry.key,
							kind: kinds[entry.kind] ?? entry.kind,
							type: declaration.type.replace(/\s+/g, " "),
							where: declaration.where,
						},
					]
				: [];
		})
		.sort((a, b) => a.kind.localeCompare(b.kind) || a.key.localeCompare(b.key));
	if (json) console.log(JSON.stringify(found, null, "\t"));
	else {
		const byKind = Map.groupBy(found, (c) => c.kind);
		console.log(
			`# \`any\` a caller gets\n\n${found.length} APIs: ${[...byKind].map(([kind, list]) => `${list.length} ${kind}`).join(", ")}.\n`,
		);
		for (const [kind, list] of byKind) {
			console.log(`## ${kind} (${list.length})\n`);
			console.log("| API | Type | Declared |\n| --- | --- | --- |");
			for (const c of list) console.log(`| \`${c.key}\` | \`${c.type.replace(/\|/g, "\\|")}\` | ${c.where} |`);
			console.log();
		}
	}
	process.exit();
}

const candidates = [];
for (const entry of members.values()) {
	if (entry.declarations.some((d) => d.branded)) continue;
	const plain = entry.declarations.filter((d) => primitiveOf(d.type));
	const [first] = plain;
	const made = first && primitiveOf(first.type);
	if (!first || !made) continue;
	const input = entry.kind === "parameter" || entry.kind === "option";
	const brands = match(entry.name, made.primitive, made.alias, input);
	if (!brands.length) continue;
	// Branded on both sides when it's writable: assigning it then takes the brand too.
	const writable = (entry.kind === "property" || entry.kind === "variable") && !plain.some((d) => d.readonly);
	const notes = [];
	if (writable) notes.push("writable");
	const elsewhere = brandedNames.get(entry.name);
	if (elsewhere) notes.push(`branded on ${elsewhere.slice(0, 3).join(", ")}${elsewhere.length > 3 ? ", …" : ""}`);
	candidates.push({
		key: entry.key,
		kind: entry.kind,
		type: first.type.replace(/\s+/g, " "),
		brand: brands.join("; "),
		where: first.where,
		notes,
	});
}
candidates.sort((a, b) => a.brand.localeCompare(b.brand) || a.key.localeCompare(b.key));

if (update) {
	const keys = [...new Set(candidates.map((c) => c.key))].sort();
	fs.writeFileSync(baselineFile, JSON.stringify(keys, null, "\t") + "\n");
	console.log(`wrote ${path.relative(root, baselineFile)}: ${keys.length} APIs`);
	process.exit();
}

const baseline = new Set(JSON.parse(fs.readFileSync(baselineFile, "utf8")) as string[]);
const current = new Set(candidates.map((c) => c.key));
// Baseline keys that are no longer candidates: branded since, or gone upstream.
const gone = [...baseline].filter((key) => !current.has(key));
const shown = all ? candidates : candidates.filter((c) => !baseline.has(c.key));

if (json) {
	console.log(JSON.stringify(shown, null, "\t"));
} else {
	const byBrand = Map.groupBy(shown, (c) => c.brand);
	console.log(
		all
			? `# Brand candidates\n\n${shown.length} plain APIs whose names suggest a brand.\n`
			: `# New brand candidates\n\n${shown.length} plain APIs whose names suggest a brand, not in the baseline (${candidates.length - shown.length} more are, \`--all\` lists them).\n`,
	);
	if (!all && gone.length)
		console.log(
			`${gone.length} baseline APIs are no longer candidates (branded, or gone upstream): \`--update\` drops them.\n`,
		);
	for (const [brand, list] of byBrand) {
		console.log(`## ${brand} (${list.length})\n`);
		console.log("| API | Kind | Type | Declared | Notes |\n| --- | --- | --- | --- | --- |");
		for (const c of list)
			console.log(
				`| \`${c.key}\` | ${c.kind} | \`${c.type.replace(/\|/g, "\\|")}\` | ${c.where} | ${c.notes.join("; ")} |`,
			);
		console.log();
	}
}
