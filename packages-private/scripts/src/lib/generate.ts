// Writes the brand tables of @branded-types/tables into copies of upstream's declarations, one per target: the
// @types/node copy in packages-public-generated/node and the lib copies in packages-public-generated/lib-*.
//
// For each table entry it finds the original declarations in the target's lib or @types/node and
// rewrites them in place (see generateCopy). It also writes the tables of the brand package's API.md
// and README (see packages-private/scripts/src/lib/docs.ts).
//
// Usage: node packages-private/scripts/src/lib/generate.ts [--check] [--verify | --frozen] [--tables <folder>] [target...]
//   --check    type-check each copy as an install loads it, and each branded signature against
//              upstream
//   --verify   write nothing; fail when a committed file differs from the output (the @types/node
//              copy's package.json and README, the lib bundle's, and the generated tables of the
//              docs)
//   --frozen   the same check, then write each copy that passes it, as `pnpm test` builds: a stale
//              committed file fails instead of being rewritten
//   --tables   a folder to read the tables from instead of @branded-types/tables, as packages-private/scripts/src/lib/checks/generator.js does
//              with tables it has broken
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import { SyntaxKind } from "typescript/ast";
import * as is from "typescript/ast/is";
import { API, formatDiagnostics, SymbolFlags, TypeFormatFlags } from "typescript/sync";
import type { Checker, Program, Symbol as TsSymbol } from "typescript/sync";
import type { Entry, Target as TargetName } from "@branded-types/tables/types.ts";
import type { Declaration } from "./ast.ts";
import { DocsError, generateDocs } from "./docs.ts";
import { generateShim, namedBrands, readBrandTypes, returnedList, ShimError, shimFile } from "./shim.ts";
import { loadTable as loadTableFrom, tablePath } from "./tables.ts";
import { copyRelease } from "./versions.ts";

// A package.json, as far as the generator reads one.
type Manifest = Record<string, unknown>;
type PackageJson = {
	name?: string;
	version: string;
	homepage: string;
	bugs: unknown;
	repository: Record<string, string>;
	license: string;
	types?: string;
	files?: string[];
	dependencies?: Record<string, string>;
	devDependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
	engines?: Record<string, string>;
};
// The copies' JSON.parse returns `unknown`, so a reader says what the file holds: a package.json of
// the workspace's or of upstream's, which have the fields the generator reads.
const readJson = <T>(file: string) => JSON.parse(fs.readFileSync(file, "utf8")) as T;
// The TypeScript versions a package serves go in `engines`, which package managers don't enforce,
// rather than a peer on `typescript`: pnpm installs a copy of a package for each `typescript` that
// satisfies a peer, and two copies of @branded-types/builtins have brands that don't fit each other.
const typescriptEngine = (pkg: PackageJson) => {
	const range = pkg.engines?.["typescript"];
	if (range === undefined) throw new Error(`${pkg.name} has no engines.typescript`);
	return range;
};
const brandsManifest = () => readJson<PackageJson>(path.join(root, "packages-public/builtins/package.json"));
// What the generator does for a copy: where its tables and upstream are, and where it goes. The
// two copies are told apart by name: the @types/node copy is one package from a folder of upstream's,
// and the lib copies are a package per lib, from the lib folder of the installed TypeScript.
type CopyOf = { tables: string[]; only: TargetName; config: string; types: string[]; out: string };
type NodeTarget = CopyOf & {
	name: "types-node";
	from: string;
	templates: string;
	helpers: string;
	packageName: string;
};
// A lib that declares another lib's types again and can't load with it, as "webworker" does the
// DOM's: the lib target's `shared` tables are written into it too, each entry where it has the API,
// and `tables` are its own.
type LibVariant = { name: string; lib: string[]; shared: string[]; tables: string[]; only: TargetName };
type LibTarget = CopyOf & {
	name: "lib";
	lib: string[];
	also: LibVariant[];
	folderPrefix: string;
	packagePrefix: string;
	readme: string;
	bundle: { folder: string; packageName: string; readme: string };
};
type Target = NodeTarget | LibTarget;

const root = path.resolve(import.meta.dirname, "../../../..");
// The package name, as the @types/node copy imports the brands.
const brandsModule = "@branded-types/builtins";
const targets: Target[] = [
	// A copy of @types/node with every node and web brand written in place, published as its own
	// package and installed as an npm alias of @types/node. Built, not committed.
	{
		name: "types-node",
		tables: ["node", "web"],
		// The entries an `only` list gives this name apply.
		only: "node",
		config: "packages-public/builtins/tsconfig.json",
		types: ["node"],
		// Upstream's @types/node, under an alias that names no major: moving to a new one changes
		// only its version in the pnpm-workspace.yaml catalog.
		from: "packages-private/scripts/node_modules/@types-upstream/node",
		// The copy's hand-written files: its README, and the helper types, which go in the copy's
		// folder, where each copy file imports them by a relative path that resolves however the
		// copy is installed.
		templates: "templates/node",
		helpers: "branded.d.ts",
		out: "packages-public-generated/node",
		packageName: "@branded-types/node",
	},
	// Copies of TypeScript's lib files with every ES, DOM and web brand written in place, one package
	// per lib that has a brand, installed as npm aliases of @typescript/lib-*. Built, not committed:
	// the bundle's package.json records the version and contentHash they all share.
	{
		name: "lib",
		tables: ["es2024", "es2025", "esnext", "dom", "web"],
		only: "lib",
		config: "packages-public/builtins/tsconfig.json",
		// Every lib a table brands, and no @types/node; the copy comes from the lib folder of the
		// installed TypeScript.
		lib: ["esnext", "dom"],
		// The worker lib declares most of the DOM lib's types again, so the DOM and web tables apply
		// to it wherever it has the API. It can't load with the DOM lib, so it is a pass of its own.
		also: [
			{
				name: "webworker",
				lib: ["esnext", "webworker"],
				shared: ["dom", "web"],
				tables: ["webworker"],
				only: "webworker",
			},
		],
		types: [],
		// Each package goes in packages-public-generated/lib-<lib>, with a copy of this README, which GitHub shows in
		// templates/ since the packages aren't committed.
		out: "packages-public-generated",
		folderPrefix: "lib-",
		packagePrefix: "@branded-types/lib-",
		readme: "templates/lib-copies/README.md",
		// One package that depends on every lib package under its @typescript/lib-* name, for a package
		// manager that hoists them where TypeScript looks.
		bundle: { folder: "lib", packageName: "@branded-types/lib", readme: "templates/lib/README.md" },
	},
];
const brandsFile = "packages-public/builtins/src/index.ts";
// The brand types with their tags, for the lists of brands each file of a copy returns.
const brandList = readBrandTypes(root);
// A file of a copy with its list of the brands it returns appended (see packages-private/scripts/src/lib/shim.ts).
const withReturned = (text: string, names = namedBrands(text, brandList)) => text + returnedList(names, brandList);

// Strict: a misspelled flag or target fails, rather than run as if it weren't there (`--frozn` would
// write the copies it was meant to verify, and an unknown target would generate nothing and pass).
const { values: flags, positionals: selected } = parseArgs({
	options: {
		check: { type: "boolean" },
		verify: { type: "boolean" },
		frozen: { type: "boolean" },
		tables: { type: "string" },
	},
	allowPositionals: true,
});
// A table, by its name in a target's list: from @branded-types/tables, or from the folder --tables names.
const loadTable = (name: string) => loadTableFrom(name, flags.tables);
const unknown = selected.filter((name) => !targets.some((t) => t.name === name));
if (unknown.length) {
	console.error(`unknown target ${unknown.join(", ")}: the targets are ${targets.map((t) => t.name).join(", ")}`);
	process.exit(1);
}
// Both compare the committed files with the output before anything is written.
const verifying = flags.verify || flags.frozen;

class EntryError extends Error {}
// An entry whose API the copy's upstream doesn't have. A lib that shares another's tables skips it.
class MissingError extends EntryError {}
function missing(key: string, target: string, message: string): never {
	throw new MissingError(`${target}: ${key}: ${message}`);
}
// A declared function, with the type it returns written: what follows a call then knows what the
// call ruled out.
function fail(key: string, target: string, message: string): never {
	throw new EntryError(`${target}: ${key}: ${message}`);
}

// From the scripts package, where TypeScript finds the @typescript/lib-* copies it installs.
const api = new API({ cwd: path.join(root, "packages-private/scripts") });
// A program needs a root file to load anything, so one that only wants the lib and @types/node gets
// an empty one. It also serves as the location for looking up globals.
const empty: string = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "generate-")), "empty.ts");
fs.writeFileSync(empty, "");
// The checks' files beside it are modules, as the repo's are.
fs.writeFileSync(path.join(path.dirname(empty), "package.json"), '{ "type": "module" }\n');
const createProject = (rootFiles: string[], options: CompilerOptions) => {
	const project = api
		.createSnapshot({ createPrograms: [{ rootFiles: [empty, ...rootFiles], compilerOptions: options }] })
		.getProjects()[0];
	const scope = project?.program.getSourceFile(empty);
	if (!project || !scope) throw new Error("TypeScript made no program of the root file");
	return { program: project.program, checker: project.checker, scope };
};
const declarationsOf = (symbol: TsSymbol): Declaration[] => symbol.declarations.map((handle) => handle.resolve());
// A symbol's name as the key of a table of symbols, which TypeScript types as a string of its own.
type SymbolName = Parameters<ReturnType<TsSymbol["getExports"]>["get"]>[0];

const parse = (text: string) => api.createSourceFile("x.ts", text).sourceFile;
const print = (node: Declaration) => api.printer.printNode(node).replace(/\s+/g, " ");
const withoutComments = (text: string) => text.replace(/\/\*[^]*?\*\/|\/\/[^\n]*/g, "");
// A table's signature, parsed as the declaration of a function `f` with it.
const functionOf = (signature: string) => {
	const [declaration] = parse(`declare function f${signature};`).statements;
	if (!declaration || !is.isFunctionDeclaration(declaration)) throw new Error(`${signature} is not a signature`);
	return declaration;
};
// What decides whether a signature restates another: its type parameters and parameters.
const parametersKey = (signature: string) => {
	const decl = functionOf(withoutComments(signature));
	return [...(decl.typeParameters ?? []), ...decl.parameters].map(print).join(", ");
};

const exportedNames = (file: string) => {
	const source = parse(fs.readFileSync(path.join(root, file), "utf8"));
	const names = new Set<string>();
	for (const statement of source.statements) {
		if (is.isExportDeclaration(statement) && statement.exportClause && is.isNamedExports(statement.exportClause))
			for (const element of statement.exportClause.elements) names.add(element.name.text);
		else {
			// Whatever kind of declaration it is, when it has a name and is exported.
			const { modifiers, name } = statement as { modifiers?: { kind: number }[]; name?: { text: string } };
			if (name && modifiers?.some((m) => m.kind === SyntaxKind.ExportKeyword)) names.add(name.text);
		}
	}
	return names;
};

const loadConfig = (file: string) => api.parseConfigFile(path.join(root, file));
type CompilerOptions = ReturnType<typeof loadConfig>["options"];
type TypeRoot = NonNullable<CompilerOptions["typeRoots"]>[number];

// A table's signature as the copies declare it: a parameter typed as a brand doesn't take `any`.
// Left as written, `path.dirname(value)` would be an AbsolutePath for a `value` of type any, which
// fits every parameter, so the brand would come from nowhere. The parameter becomes a type parameter
// B of the brand, typed `B & (0 extends 1 & B ? never : unknown)`: an `any` argument makes that
// `never`, which nothing fits, and the call goes on to upstream's own overload.
const brandTypes = exportedNames(brandsFile);
// Each brand's primitive, for a `strict` entry's signatures: a branded parameter read as its primitive
// names the original it replaces.
const brandPrimitives = new Map(
	[
		...fs
			.readFileSync(path.join(root, brandsFile), "utf8")
			.matchAll(/^export type (\w+) = Brand<(number|string|bigint|`[^`]*`),/gm),
	].map(([, name = "", primitive = ""]) => [name, primitive.startsWith("`") ? "string" : primitive]),
);
const unbrandedKey = (signature: string) =>
	parametersKey(signature).replace(/\b[A-Z]\w*\b/g, (name) => brandPrimitives.get(name) ?? name);
const withoutAny = (signature: string) => {
	const declaration = functionOf(signature);
	const taken = new Set((declaration.typeParameters ?? []).map((p) => p.name.text));
	const added: string[] = [];
	const parameters = declaration.parameters.map((p) => {
		const brand = p.type && is.isTypeReferenceNode(p.type) && !p.type.typeArguments && p.type.typeName.getText();
		if (!brand || !brandTypes.has(brand) || p.dotDotDotToken) return p.getText();
		let name = `B${added.length}`;
		while (taken.has(name)) name += "_";
		taken.add(name);
		added.push(`${name} extends ${brand}`);
		return `${p.name.getText()}${p.questionToken ? "?" : ""}: ${name} & (0 extends 1 & ${name} ? never : unknown)`;
	});
	if (!added.length) return signature;
	const typeParameters = [...(declaration.typeParameters ?? []).map((p) => p.getText()), ...added];
	return `<${typeParameters.join(", ")}>(${parameters.join(", ")}): ${declaration.type?.getText()}`;
};

// Root identifiers of every type reference in a node, which are the names it needs in scope.
const referencedNames = (node: Declaration): Declaration[] => {
	const names: Declaration[] = [];
	const visit = (n: Declaration) => {
		let name;
		if (is.isTypeReferenceNode(n)) name = n.typeName;
		else if (is.isExpressionWithTypeArguments(n)) name = n.expression;
		else if (is.isTypeQueryNode(n)) name = n.exprName;
		while (name && (is.isQualifiedName(name) || is.isPropertyAccessExpression(name)))
			name = is.isQualifiedName(name) ? name.left : name.expression;
		if (name && is.isIdentifier(name)) names.push(name);
		n.forEachChild(visit);
	};
	visit(node);
	return names;
};
// Whether an identifier names a type parameter declared around it, in text parsed on its own.
const isLocalTypeParameter = (id: Declaration) => {
	for (let n = id.parent; n; n = n.parent) {
		if (n.typeParameters?.some((p: Declaration) => p.name.text === id.text)) return true;
		if (is.isMappedTypeNode(n) && n.typeParameter.name.text === id.text) return true;
		if (is.isConditionalTypeNode(n)) {
			let found = false;
			const visit = (c: Declaration) => {
				if (is.isInferTypeNode(c) && c.typeParameter.name.text === id.text) found = true;
				else c.forEachChild(visit);
			};
			visit(n.extendsType);
			if (found) return true;
		}
	}
	return false;
};

const isExportEquals = (namespace: Declaration) =>
	is.isModuleBlock(namespace.parent) &&
	namespace.parent.statements.some(
		(s: Declaration) =>
			is.isExportAssignment(s) &&
			s.isExportEquals &&
			is.isIdentifier(s.expression) &&
			s.expression.text === namespace.name.text,
	);

// Where a declaration sits: its ambient module ("fs", "node:fs") or "global", and the namespaces
// around it, outermost first.
const placeOf = (node: Declaration) => {
	const namespaces = [];
	for (let n = node.parent; n; n = n.parent) {
		if (is.isModuleDeclaration(n) && is.isStringLiteral(n.name)) return { block: n.name.text, namespaces };
		// `global { }` inside a module, as @types/node declares its globals.
		if (is.isModuleDeclaration(n) && n.name.text === "global") return { block: "global", namespaces };
		// A namespace a module exports with `export =` is the module itself, as "node:path" declares it.
		if (is.isModuleDeclaration(n) && !isExportEquals(n)) namespaces.unshift(n.name.text);
	}
	return { block: "global", namespaces };
};

// getAmbientModules returns each module as declared upstream; its merged symbol also has the
// declarations of every module augmentation.
const ambientModule = (checker: Checker, name: string) => {
	const symbol = checker.getAmbientModules().find((m) => m.name === `"${name}"`);
	return symbol && checker.getMergedSymbol(symbol);
};

// A function type's text, or a union's with one, with each `any` result made `unknown`:
// `((this: Window, ev: Event) => any) | null` gives `((this: Window, ev: Event) => unknown) | null`.
// Undefined when the type has no such result.
const unknownResultText = (node: Declaration): string | undefined => {
	const source = node.getSourceFile();
	const results: Declaration[] = [];
	const visit = (n: Declaration): void => {
		if (is.isParenthesizedTypeNode(n)) visit(n.type);
		else if (is.isUnionTypeNode(n)) n.types.forEach(visit);
		else if (is.isFunctionTypeNode(n) && n.type?.kind === SyntaxKind.AnyKeyword) results.push(n.type);
	};
	visit(node);
	if (!results.length) return undefined;
	let text = "";
	let from = node.getStart(source);
	for (const result of results) {
		text += `${source.text.slice(from, result.getStart(source))}unknown`;
		from = result.end;
	}
	return (text + source.text.slice(from, node.end)).replace(/\s*\n\s*/g, " ");
};

const isSignature = (node: Declaration) =>
	is.isConstructorDeclaration(node) ||
	is.isFunctionDeclaration(node) ||
	is.isMethodSignatureDeclaration(node) ||
	is.isMethodDeclaration(node) ||
	is.isCallSignatureDeclaration(node);

// A signature's text after its name, with type names swapped and `this: never` added on request.
const signatureText = (
	decl: Declaration,
	{ swap = {}, thisNever = false }: { swap?: Record<string, string>; thisNever?: boolean } = {},
) => {
	const text = (node: Declaration) => {
		if (!node) return "";
		const source = node.getSourceFile();
		const start = node.getStart(source);
		const edits = referencedNames(node)
			.filter((id) => Object.hasOwn(swap, id.text) && is.isTypeReferenceNode(id.parent))
			.map((id): [from: number, to: number, replacement: string] => [
				id.getStart(source) - start,
				id.end - start,
				swap[id.text] ?? id.text,
			])
			.sort((a, b) => b[0] - a[0]);
		let result = node.getText(source);
		for (const [from, to, replacement] of edits) result = result.slice(0, from) + replacement + result.slice(to);
		// Upstream's line breaks, collapsed so a signature is one line.
		return result.replace(/\s*\n\s*/g, " ");
	};
	const typeParameters = decl.typeParameters ? `<${decl.typeParameters.map(text).join(", ")}>` : "";
	const parameters = decl.parameters.map(text);
	if (thisNever) parameters.unshift("this: never");
	// A constructor gives an instance of its class, which the tables' signatures write as its type.
	const returned =
		!decl.type && is.isConstructorDeclaration(decl)
			? (decl.parent as { name?: { text: string } }).name?.text
			: text(decl.type);
	return `${typeParameters}(${parameters.join(", ")}): ${returned}`;
};

const isUndefined = (n: Declaration) =>
	n.kind === SyntaxKind.UndefinedKeyword ||
	(is.isLiteralTypeNode(n) && n.literal.kind === SyntaxKind.UndefinedKeyword);
// Whether every member of a return type is one of the swapped types or undefined.
const returnsOnly = (type: Declaration, swap: Record<string, string>) => {
	const members: Declaration[] = is.isUnionTypeNode(type) ? [...type.types] : [type];
	const swapped = members.filter(
		(m) => is.isTypeReferenceNode(m) && is.isIdentifier(m.typeName) && Object.hasOwn(swap, m.typeName.text),
	);
	return swapped.length > 0 && members.every((m) => swapped.includes(m) || isUndefined(m));
};

// Finds where a target declares an API. A key is a path from a module or a global, through
// namespaces, values and properties:
//   "fs.readFileSync", "Intl.getCanonicalLocales", "encodeURI"   a function
//   "Math.floor", "globalThis.process.memoryUsage.rss"           a method of the interface a value is typed as
//   "fs.statSync", "globalThis.process.hrtime"                   the call signatures of a constant's or property's interface
//   "Array#includes", "crypto.Hash#digest"                       a method of the interface or class named before #
// With `type`, the key names an interface or class itself ("fs.Stats", "ImportMeta").
type Project = ReturnType<typeof createProject>;
// The kinds of entry a table has.
type SignaturesEntry = Extract<Entry, { signatures: string[] }>;
type ReturnsEntry = Extract<Entry, { returns: Record<string, string> }>;
type PropertiesEntry = Extract<Entry, { properties: Record<string, string> }>;
type ConstantEntry = Extract<Entry, { constant: string }>;
// A change to a file of upstream's: the text between two positions, replaced.
type Edit = { start: number; end: number; text: string };
// A table's prelude alias: its type parameters' names and its type.
type Prelude = { parameters: string[]; type: string };
// A member added to a type's own interface, for one it inherits.
type Addition = { home: Declaration; members: { key: string; doc?: string | undefined; text: string }[] };
// What --check asks of a property or constant brand: that it narrows the type it replaces.
type Check = { key: string; name: string; text: string; original: string };
// What --check asks of a brand another copy's tables have: that this copy's type carries it too.
type Parity = { type: string; property: string; text: string; message: string };
// What --check asks of a signature (see checkSignatures), or why it can't be asked.
type TypeParameter = { name: string; constraint: string | undefined };
type Probe = { key: string; signature: string; corrects: string | undefined } & (
	| { skipped: string }
	| {
			skipped?: undefined;
			upstream: string;
			ownerParameters: TypeParameter[];
			own: (TypeParameter & { text: string })[];
			parameters: string[];
			split: string[][];
			returns: string;
			// The signature as an interface can declare it, with what `this` means written out.
			member: string;
			// A class's constructor, which the check calls with `new`.
			construct?: true;
			// What the signature's `this` parameter says, which the check calls the API on.
			self?: string;
	  }
);
type CheckedProbe = Exclude<Probe, { skipped: string }>;
// What an entry wrote, for the snapshot.
type Emitted = { key: string; file: string; label: string; removed: string; inserted: string };
// A copy, generated: its files by their path in the copy's folder, and what --check asks of it.
type Copy = {
	outFile: string;
	files: Map<string, string>;
	snapshot: { file: string; text: string };
	passes: Pass[];
};
// What --check asks of a copy, for one set of libs it is written for: the lib copies are written
// once for the DOM lib and once for the worker lib, which can't load in one program.
type Pass = {
	// The name a message gives the copy.
	label: string;
	checks: Check[];
	parity: Parity[];
	probes: Probe[];
	// Upstream's own overloads of the APIs the tables brand, for what --check asks of the copy: that
	// it takes each call upstream takes, and types its result no less.
	originals: Probe[];
	config: { options: CompilerOptions };
};
// A pass, and what it writes: the edits of the lib files, for the lib target to make packages of
// once every pass has run, or the files of the @types/node copy.
type Generated = {
	pass: Pass;
	snapshotLines: string[];
	lib?: { edits: Map<string, Edit[]>; edited: (file: string, text: string) => string };
	files?: Map<string, string>;
};
// A package released with others at one version: its folder, its package.json without a version,
// and the files it publishes.
type FamilyMember = { folder: string; manifest: Manifest; published: Map<string, string> };
// Where an API is: its declarations, the symbol code calls, and for a member the type it is of.
type Site = { name: string; declarations: Declaration[]; symbol: TsSymbol } & (
	{ kind: "method" | "call" | "construct" | "new"; interface: TsSymbol } | { kind: "function"; interface?: undefined }
);
// The type literal of a global declared with one, like the DOM's `declare var AbortSignal: { … }`,
// by the symbol locate() gives it, for the type of its members.
const literalTypes = new WeakMap<TsSymbol, Declaration>();
const ownTypeOf = (checker: Checker, owner: TsSymbol) => {
	const literal = literalTypes.get(owner);
	return literal ? checker.getTypeAtLocation(literal) : checker.getDeclaredTypeOfSymbol(owner);
};
function locate(project: Project, key: string, target: string, options: { type: true }): { interface: TsSymbol };
function locate(project: Project, key: string, target: string, options?: { type?: false }): Site;
function locate(
	{ checker, scope }: Project,
	key: string,
	target: string,
	{ type: wantType = false }: { type?: boolean } = {},
): Site | { interface: TsSymbol } {
	const resolve = (symbol: TsSymbol | undefined) =>
		symbol && symbol.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
	const isValue = (symbol: TsSymbol) => symbol.flags & (SymbolFlags.Variable | SymbolFlags.Property);
	const isNamespace = (symbol: TsSymbol) =>
		ambientModuleSymbols.has(symbol) ||
		(symbol.flags & (SymbolFlags.ValueModule | SymbolFlags.NamespaceModule) && !isValue(symbol));
	const isType = (symbol: TsSymbol) => symbol.flags & (SymbolFlags.Interface | SymbolFlags.Class);
	const exportOf = (symbol: TsSymbol, name: string) =>
		resolve(
			ambientModuleSymbols.has(symbol)
				? checker.getExportsOfModule(symbol).find((s) => s.name === name)
				: symbol.getExports().get(name as SymbolName),
		);
	const ambientModuleSymbols = new Set<TsSymbol>();
	const global = (name: string, meaning: number) =>
		checker.getSymbolsInScope(scope, meaning).find((s) => s.name === name);
	// The interface or class a constant or property is declared with.
	const typeOf = (symbol: TsSymbol) => {
		const typeNode = declarationsOf(symbol).find((d: Declaration) => d.type && !isSignature(d))?.type;
		if (typeNode && is.isTypeLiteralNode(typeNode)) {
			const literal = checker.getSymbolOfNode(typeNode);
			if (literal) {
				literalTypes.set(literal, typeNode);
				return literal;
			}
		}
		if (!typeNode || !is.isTypeReferenceNode(typeNode))
			return fail(key, target, `${symbol.name} has an anonymous type, which a key can't name`);
		const type = resolve(checker.getSymbolAtLocation(typeNode.typeName));
		if (!type || !isType(type)) return fail(key, target, `${symbol.name}'s type is not an interface`);
		return type;
	};
	// A member the type declares or inherits, like the global URL's toString from the "url" module's
	// URL class in @types/node. A computed name like "[Symbol.iterator]" is found by its text.
	const memberOf = (type: TsSymbol, name: string) => {
		const declared = ownTypeOf(checker, type);
		const member = name.startsWith("[")
			? checker
					.getPropertiesOfType(declared)
					.find((p) => declarationsOf(p).some((d: Declaration) => d.name?.getText() === name))
			: checker.getPropertyOfType(declared, name);
		return member ?? missing(key, target, `${type.name} has no member named ${name}`);
	};
	// `symbol` is what code calls: the method or function, or for a constant its interface.
	const method = (type: TsSymbol, name: string): Site => {
		const symbol = memberOf(type, name);
		return {
			kind: "method",
			interface: type,
			name,
			declarations: declarationsOf(symbol).filter(isSignature),
			symbol,
		};
	};
	const call = (type: TsSymbol): Site => {
		const declarations = declarationsOf(type).flatMap((d: Declaration) =>
			d.members.filter(is.isCallSignatureDeclaration),
		);
		return { kind: "call", interface: type, name: type.name, declarations, symbol: type };
	};

	const [path = "", instanceMember] = key.split("#");
	const asType = wantType || instanceMember !== undefined;
	const segments = path.split(".");
	// Keys start at a module when one has the name; "globalThis." starts at the global instead, for a
	// global like `process` that is also a module.
	const fromGlobal = segments[0] === "globalThis" && segments.length > 1;
	if (fromGlobal) segments.shift();
	const first = segments.shift() ?? "";
	const module = fromGlobal ? undefined : (ambientModule(checker, first) ?? ambientModule(checker, `node:${first}`));
	if (module) ambientModuleSymbols.add(module);
	let current =
		module ??
		global(first, asType ? SymbolFlags.Type | SymbolFlags.Namespace : SymbolFlags.Value) ??
		missing(key, target, `no module or global named ${first}`);

	if (asType) {
		for (const segment of segments)
			current = exportOf(current, segment) ?? missing(key, target, `no type named ${path}`);
		if (!isType(current)) fail(key, target, `${path} is not an interface or class`);
		// `tty.ReadStream#constructor`: the class's constructors. `MapConstructor#constructor`: the
		// construct signatures of an interface a global constant is typed as (`new (): Map<any, any>`).
		if (instanceMember === "constructor") {
			const members = declarationsOf(current).flatMap((d: Declaration) => d.members ?? []);
			const constructors = members.filter(is.isConstructorDeclaration);
			if (constructors.length)
				return {
					kind: "construct",
					interface: current,
					name: "constructor",
					declarations: constructors,
					symbol: current,
				};
			const signatures = members.filter(is.isConstructSignatureDeclaration);
			if (!signatures.length) return missing(key, target, `${path} declares no constructor`);
			return { kind: "new", interface: current, name: "constructor", declarations: signatures, symbol: current };
		}
		return instanceMember === undefined ? { interface: current } : method(current, instanceMember);
	}
	let owner;
	for (const segment of segments) {
		if (isNamespace(current)) {
			owner = undefined;
			current = exportOf(current, segment) ?? missing(key, target, `no export named ${segment}`);
		} else {
			owner = typeOf(current);
			current = memberOf(owner, segment);
		}
	}
	if (current.flags & SymbolFlags.Function && !owner)
		return {
			kind: "function",
			name: current.name,
			declarations: declarationsOf(current).filter(isSignature),
			symbol: current,
		};
	if (current.flags & SymbolFlags.Method && owner) return method(owner, current.name);
	if (isValue(current)) return call(typeOf(current));
	return fail(key, target, "is not a function, method or constant");
}

// Copies a target's @types/node or lib files with every table entry written in place:
// - `constant`: a global constant's declared type, or an exported one's, is replaced.
// - `getters`, of a `properties` entry: a writable property the type declares becomes a getter of
//   the brand and a setter of the declared type.
// - `properties`: a property the type declares gets its type replaced; one it inherits, like
//   Stats#size from StatsBase<T>, is redeclared in the type's own interface with upstream's comment,
//   which TypeScript allows for a subtype.
// - `returns`: each matching overload gets its types swapped where upstream declares it, so calls
//   pick the same overload as before.
// - `signatures`: the branded overloads go before the first original, which calls try first, and
//   replace the originals with the same parameters. When that drops upstream's last signature, the
//   matching branded one is repeated last, since TypeScript reads the last signature when a function
//   is passed as a value or reflected with ReturnType.
// Brands are written as `import("@branded-types/builtins").X` and helpers as
// `import("./branded.js").X` (or "../branded.js"), so a global script stays a script; every other name must resolve where upstream declares the API. The tables'
// comments stay out: the copy differs from upstream only in its types.
const generatePass = async (target: Target, variant?: LibVariant): Promise<Generated> => {
	const loaded = loadConfig(target.config);
	// The name messages give the copy, the tables written into it, and the `only` name its entries go by.
	const label = variant?.name ?? target.name;
	const tables = variant ? [...variant.shared, ...variant.tables] : target.tables;
	const only = variant?.only ?? target.only;
	const config = {
		...loaded,
		options: {
			...loaded.options,
			...(target.name === "lib" && { lib: (variant ?? target).lib.map((l) => `lib.${l}.d.ts`) }),
			...(target.types && { types: target.types }),
			// Upstream's @types/node, from the folder the scripts package installs it in.
			...(target.name !== "lib" && {
				typeRoots: [path.dirname(path.join(root, target.from)) as string as TypeRoot],
			}),
		},
	};
	const project = createProject([], config.options);
	const { checker, scope, program } = project;
	const from = target.name === "lib" ? libFolder(program) : fs.realpathSync(path.join(root, target.from));
	// Upstream, as a message names it.
	const upstreamName = target.name === "lib" ? "the lib" : target.from;
	const ours = (node: Declaration) =>
		!path.relative(from, fs.realpathSync(node.getSourceFile().fileName)).startsWith("..");
	const sameNode = (a: Declaration, b: Declaration) =>
		a.getSourceFile().fileName === b.getSourceFile().fileName && a.pos === b.pos;
	const globalTypes = new Set(
		checker.getSymbolsInScope(scope, SymbolFlags.Type | SymbolFlags.Namespace).map((s) => s.name),
	);
	// Where a name the tables write comes from: the brands, or the helpers, whose specifier depends on
	// the file it lands in, so it's written as a placeholder until then.
	const modules = new Map<string, string>();
	for (const name of exportedNames(brandsFile)) modules.set(name, brandsModule);
	if (target.name === "types-node")
		for (const name of exportedNames(path.join(target.templates, target.helpers)))
			modules.set(name, helpersPlaceholder);

	// Table text with each brand and helper qualified by the module that exports it, and a prelude
	// alias replaced by its type. Every other name means what it means where upstream declares the
	// API (`origin`, else `at`); text that lands elsewhere (`at`) names it by its module when it means
	// something else there, as the global TextDecoder's decode names util's TextDecodeOptions.
	let preludes = new Map<string, Prelude>();
	const resolveSymbol = (symbol: TsSymbol | undefined) =>
		symbol && symbol.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
	const applyEdits = (text: string, edits: [start: number, end: number, replacement: string][]) => {
		for (const [start, end, replacement] of edits.sort((a, b) => b[0] - a[0]))
			text = text.slice(0, start) + replacement + text.slice(end);
		return text;
	};
	// A prelude alias's type with its type arguments in place of its type parameters, as
	// `Unbranded<T>` in an Array method becomes the conditional type on that T.
	const instantiate = ({ parameters, type }: Prelude, args: string[]) => {
		if (!parameters.length) return type;
		const wrap = (t: string) => `type X<${parameters.join(", ")}> = ${t};`;
		const [before = ""] = wrap("\0").split("\0");
		const source = parse(wrap(type));
		const edits = referencedNames(source)
			.filter(
				(id) => parameters.includes(id.text) && is.isTypeReferenceNode(id.parent) && !id.parent.typeArguments,
			)
			.map((id): [start: number, end: number, replacement: string] => {
				const arg = args[parameters.indexOf(id.text)] ?? "";
				const start = id.getStart(source) - before.length;
				return [start, id.end - before.length, /^([\w$.]+|"[^"]*")$/.test(arg) ? arg : `(${arg})`];
			});
		return applyEdits(type, edits);
	};
	// Replaces each prelude alias, its type arguments already qualified, by its qualified type.
	const expandPreludes = (
		key: string,
		text: string,
		wrap: (text: string) => string,
		local: Map<string, Prelude> = new Map(),
	): string => {
		const [before = ""] = wrap("\0").split("\0");
		const source = parse(wrap(text));
		const edits: [start: number, end: number, replacement: string][] = [];
		let covered = 0;
		for (const id of referencedNames(source)) {
			const reference = id.parent;
			const alias = preludes.get(id.text) ?? local.get(id.text);
			if (!alias || isLocalTypeParameter(id) || !is.isTypeReferenceNode(reference)) continue;
			if (reference.getStart(source) < covered) continue;
			const args = (reference.typeArguments ?? []).map((a) => a.getText(source));
			if (args.length !== alias.parameters.length)
				fail(key, label, `${id.text} takes ${alias.parameters.length} type arguments`);
			const start = reference.getStart(source) - before.length;
			edits.push([start, reference.end - before.length, `(${instantiate(alias, args)})`]);
			covered = reference.end;
		}
		// An argument can name another alias.
		return edits.length ? expandPreludes(key, applyEdits(text, edits), wrap, local) : text;
	};
	const qualify = (
		key: string,
		text: string,
		{
			at,
			origin = at,
			wrap = (t) => `type T = ${t};`,
			upstream = false,
		}: { at?: Declaration; origin?: Declaration; wrap?: (text: string) => string; upstream?: boolean } = {},
	): string => {
		const [before = ""] = wrap("\0").split("\0");
		const source = parse(wrap(text));
		const edits: [start: number, end: number, replacement: string][] = [];
		// Aliases upstream keeps to a module, written out as their types like a prelude's.
		const local = new Map<string, Prelude>();
		for (const id of referencedNames(source)) {
			const name = id.text;
			if (isLocalTypeParameter(id) || local.has(name)) continue;
			const start = id.getStart(source) - before.length;
			// A brand's name in upstream's own text means upstream's type of that name, as Intl's
			// string alias `UnicodeBCP47LocaleIdentifier` would if a brand had its name.
			if (modules.has(name) && !upstream) edits.push([start, start, `import("${modules.get(name)}").`]);
			// Expanded once its arguments are qualified.
			else if (preludes.has(name)) continue;
			else {
				const resolveAt = (node: Declaration) =>
					node &&
					resolveSymbol(checker.resolveName(name, SymbolFlags.Type | SymbolFlags.Namespace, node, false));
				const meant = resolveAt(origin);
				if (!meant) {
					if (!globalTypes.has(name)) fail(key, label, `unknown name ${name}`);
					continue;
				}
				const here = origin === at ? meant : resolveAt(at);
				const declaration = declarationsOf(meant)[0];
				if (here && sameNode(declarationsOf(here)[0], declaration)) continue;
				// A module that a file imports whole, like tty.d.ts's `import * as net from "node:net"`, is
				// named by its specifier anywhere else.
				if (is.isModuleDeclaration(declaration) && is.isStringLiteral(declaration.name)) {
					edits.push([start, start + name.length, `import("${declaration.name.text}")`]);
					continue;
				}
				// Named from outside: by its module, and by the namespaces around it, as `CpuUsage` inside
				// `NodeJS` is `NodeJS.CpuUsage` anywhere else.
				const { block, namespaces } = placeOf(declaration);
				const module = block !== "global" && ambientModule(checker, block);
				const exported =
					module && checker.getExportsOfModule(module).some((e) => e.name === (namespaces[0] ?? name));
				if (block === "global" ? !namespaces.length : !exported) {
					// Like web-globals/timers.d.ts's MakeVoidParameterOptional, which setTimeout's rest
					// parameter is typed with.
					if (!is.isTypeAliasDeclaration(declaration) || namespaces.length)
						fail(key, label, `${name} is private to "${block}"`);
					const parameters = declaration.typeParameters?.map((p: Declaration) => p.name.text) ?? [];
					const inAlias = (t: string) => `type X<${parameters.join(", ")}> = ${t};`;
					const type = qualify(key, declaration.type.getText().replace(/\s*\n\s*/g, " "), {
						at,
						origin: declaration,
						upstream: true,
						...(parameters.length ? { wrap: inAlias } : {}),
					});
					local.set(name, { parameters, type });
					continue;
				}
				edits.push([start, start, [...(module ? [`import("${block}")`] : []), ...namespaces, ""].join(".")]);
			}
		}
		return expandPreludes(key, applyEdits(text, edits), wrap, local);
	};

	// Edits per upstream file, and members to add per interface declaration.
	const edits = new Map<string, Edit[]>();
	let lenient = false;
	// What each entry writes, for the snapshot: the text an edit takes out of upstream's file and the
	// text it puts in, after a `label` when the text alone wouldn't say what it is of.
	const emitted: Emitted[] = [];
	let entryKey: string | undefined;
	const addEdit = (
		node: Declaration,
		{ label = "", record = true, ...edit }: Edit & { label?: string; record?: boolean },
	) => {
		const source = node.getSourceFile();
		const changes = edits.get(source.fileName) ?? [];
		edits.set(source.fileName, changes);
		changes.push(edit);
		if (entryKey === undefined || !record) return;
		const removed = source.text.slice(edit.start, edit.end);
		emitted.push({ key: entryKey, file: source.fileName, label, removed, inserted: edit.text });
	};
	const lineIndent = (node: Declaration) => {
		const text = node.getSourceFile().text;
		const lineStart = text.lastIndexOf("\n", node.getStart(node.getSourceFile())) + 1;
		return text.slice(lineStart).match(/^[ \t]*/)[0];
	};
	const additions: Addition[] = [];
	const checks: Check[] = [];
	// What --check asks of each branded signature, against upstream: that upstream accepts every call
	// the signature accepts, and that the signature returns a type upstream's result includes. So a
	// signature written from memory can't take an argument upstream doesn't, nor return a brand for
	// what upstream types as something else.
	const probes: Probe[] = [];
	const upstreamOverloads: Probe[] = [];
	const typeText = (type: Parameters<Checker["typeToString"]>[0]) =>
		checker.typeToString(type, undefined, TypeFormatFlags.UseFullyQualifiedType | TypeFormatFlags.NoTruncation);
	const addProbe = (
		key: string,
		entry: SignaturesEntry,
		signature: string,
		site: Site,
		origin: Declaration,
		probes: Probe[],
		// The signature is upstream's own text rather than a table's.
		upstreamText = false,
	) => {
		// The type parameters of the API's type, which upstream's type and the signature both name.
		const owner =
			site.interface && declarationsOf(site.interface).find((d: Declaration) => d.typeParameters?.length);
		const names = (owner?.typeParameters ?? []).map((p: Declaration) => p.name.text);
		const inOwner = (t: string) => `type X<${names.join(", ")}> = ${t};`;
		const text = (node: Declaration) => node.getText().replace(/\s*\n\s*/g, " ");
		let ownerParameters, qualified;
		try {
			ownerParameters = (owner?.typeParameters ?? []).map((p: Declaration) => ({
				name: p.name.text,
				constraint:
					p.constraint &&
					qualify(key, text(p.constraint), { at: scope, origin: owner, wrap: inOwner, upstream: true }),
			}));
			qualified = qualify(key, signature, {
				at: scope,
				origin,
				upstream: upstreamText,
				wrap: (t) => `interface X<${names.join(", ")}> { f${t}; }`,
			});
		} catch (error) {
			if (!(error instanceof EntryError)) throw error;
			probes.push({ key, signature, corrects: entry.corrects, skipped: error.message });
			return;
		}
		const declaration = functionOf(qualified);
		const own = (declaration.typeParameters ?? []).map((p) => ({
			name: p.name.text,
			// `const` is for a function's type parameter, and the check declares it on a type.
			text: text(p).replace(/^const\s+/, ""),
			constraint: p.constraint && text(p.constraint),
		}));
		// Upstream's type of what a call calls, named from where it is rather than written out, so
		// that it can use types its module keeps to itself: a member of its type, the type of a
		// constant, or the function.
		const ownerType = (owner: TsSymbol) => typeText(ownTypeOf(checker, owner));
		const member = site.name.startsWith("[") ? `typeof ${site.name.slice(1, -1)}` : JSON.stringify(site.name);
		const { block, namespaces } = placeOf(origin);
		const constructed = [
			...(block === "global" ? [] : [`import("${block}")`]),
			...namespaces,
			site.interface?.name,
		].join(".");
		const upstream =
			site.kind === "construct"
				? `typeof ${constructed}`
				: site.kind === "method"
					? `NonNullable<(${ownerType(site.interface)})[${member}]>`
					: site.kind === "call" || site.kind === "new"
						? ownerType(site.interface)
						: `typeof ${[...(block === "global" ? [] : [`import("${block}")`]), ...namespaces, site.name].join(".")}`;
		// `this` in a method's signature is the type that has the method (the typed arrays pass it to
		// findIndex()'s predicate), and the check writes the signature's types outside of that type.
		const self = site.kind === "method" && site.interface ? ownerType(site.interface) : undefined;
		const spelled = (node: Declaration) => {
			if (self === undefined) return text(node);
			const source = node.getSourceFile();
			let spelling = "";
			let from = node.getStart(source);
			const visit = (n: Declaration) => {
				if (!is.isThisTypeNode(n)) return n.forEachChild(visit);
				spelling += source.text.slice(from, n.getStart(source)) + self;
				from = n.end;
			};
			visit(node);
			return (spelling + source.text.slice(from, node.end)).replace(/\s*\n\s*/g, " ");
		};
		// A type predicate is checked as what a call gives: a boolean, or nothing for an assertion.
		if (!declaration.type) return fail(key, label, `${signature} returns no type`);
		const predicate = is.isTypePredicateNode(declaration.type) ? declaration.type : undefined;
		const returned = spelled(declaration.type);
		// Each parameter as a tuple element, and the members of a parameter that is a union: upstream
		// may take each in an overload of its own, as Temporal.Duration#total takes a unit or options.
		const parameters = declaration.parameters
			.filter((p) => p.name.getText() !== "this")
			.map((p) => {
				if (!p.type) return fail(key, label, `${signature} has a parameter without a type`);
				let type = p.type;
				while (is.isParenthesizedTypeNode(type)) type = type.type;
				const members =
					is.isUnionTypeNode(type) && !p.dotDotDotToken ? type.types.map(spelled) : [spelled(p.type)];
				const element = (t: string) => (p.dotDotDotToken ? `...${t}` : p.questionToken ? `(${t})?` : t);
				return { whole: element(spelled(p.type)), members: members.map(element) };
			});
		// The member below names parameters by position, so a predicate on one (`arg is unknown[]`)
		// names it by position too.
		const renamedPredicate = (written: string) => {
			const named = predicate?.parameterName.getText();
			const j = declaration.parameters.findIndex((p) => p.name.getText() === named);
			return j < 0 || named === "this"
				? written
				: written.replace(new RegExp(`^(asserts\\s+)?${named}\\b`), `$1p${j}`);
		};
		const thisType = declaration.parameters.find((p) => p.name.getText() === "this")?.type;
		const combinations = parameters.reduce((all, p) => all.flatMap((list) => p.members.map((m) => [...list, m])), [
			[],
		] as string[][]);
		probes.push({
			key,
			signature,
			corrects: entry.corrects,
			upstream,
			// A parameter of the signature hides one of the type with its name.
			ownerParameters: ownerParameters.filter((p: Declaration) => !own.some((o) => o.name === p.name)),
			own,
			parameters: parameters.map((p) => p.whole),
			// Tried when upstream doesn't take the unions whole.
			split: combinations.length > 1 && combinations.length <= 32 ? combinations : [],
			returns: predicate ? (predicate.assertsModifier ? "void" : "boolean") : returned,
			...(site.kind === "construct" || site.kind === "new" ? { construct: true as const } : {}),
			...(thisType ? { self: spelled(thisType) } : {}),
			member: `${own.length ? `<${own.map((p) => p.text).join(", ")}>` : ""}(${declaration.parameters
				.map(
					(p, j) =>
						// By position, but for `this`: upstream names a parameter `arguments`, which a module can't.
						`${p.dotDotDotToken ? "..." : ""}${p.name.getText() === "this" ? "this" : `p${j}`}${p.questionToken ? "?" : ""}: ${p.type ? spelled(p.type) : "any"}`,
				)
				.join(", ")}): ${predicate ? renamedPredicate(text(declaration.type)) : returned}`,
		});
	};

	// The properties this copy's tables brand or leave plain with a reason, by the name of their type.
	const settledProperties = new Map<string, Set<string>>();
	const written = new Map<string, { key: string; brands: object }>();

	const brandProperties = (key: string, entry: PropertiesEntry) => {
		const site = locate(project, key, label, { type: true });
		const own = declarationsOf(site.interface).filter(
			(d: Declaration) => (is.isInterfaceDeclaration(d) || is.isClassDeclaration(d)) && ours(d),
		);
		if (!own.length) fail(key, label, `${upstreamName} doesn't declare ${site.interface.name}`);
		const declared = checker.getDeclaredTypeOfSymbol(site.interface);
		const settled = settledProperties.get(site.interface.name) ?? new Set();
		settledProperties.set(site.interface.name, settled);
		// Every brand the entry writes: on a read-only property, or on what reads a writable one.
		const getters = entry.getters ?? {};
		// With `unknownResults`, each property the type declares as a function returning `any` (the
		// `on*` event handlers) returns `unknown`, unless `properties` says otherwise.
		const results: Record<string, string> = {};
		if (entry.unknownResults) {
			let calls = 0;
			for (const o of own)
				for (const member of o.members ?? []) {
					if (is.isPropertySignatureDeclaration(member) && member.type && is.isIdentifier(member.name)) {
						const text = unknownResultText(member.type);
						if (text !== undefined) results[member.name.text] ??= text;
					}
					// A callback type's own call signature (OnErrorEventHandlerNonNull, which `onerror` is).
					if (is.isCallSignatureDeclaration(member) && member.type?.kind === SyntaxKind.AnyKeyword) {
						calls++;
						const source = member.getSourceFile();
						const signature = source.text.slice(member.getStart(source), member.type.getStart(source));
						if (!o.typeParameters?.length)
							checks.push({
								key,
								name: "()",
								text: `{ ${signature}unknown }`,
								original: `{ ${signature}any }`,
							});
						addEdit(member, {
							start: member.type.getStart(source),
							end: member.type.end,
							text: "unknown",
							label: "(): ",
						});
					}
				}
			if (!Object.keys(results).length && !calls)
				fail(key, label, `${site.interface.name} declares no function returning any`);
		}
		const properties = { ...results, ...entry.properties };
		// A result's text is upstream's own, written where it was, so it needs no qualifying. It can
		// name the type's parameters (`this: IDBRequest<T>`), which the check can't, but it only turns
		// an `any` result into `unknown`.
		const derived = new Set(Object.keys(results).filter((name) => !Object.hasOwn(entry.properties, name)));
		const generic = own.some((o: Declaration) => o.typeParameters?.length);
		const brands = { ...properties, ...getters };
		for (const name of Object.keys(getters))
			if (name in properties) fail(key, label, `${name} is in both \`properties\` and \`getters\``);
		for (const name of [...Object.keys(brands), ...Object.keys(entry.plain ?? {})]) settled.add(name);
		// A type another copy declares too (the DOM lib's Blob and node:buffer's) carries the same
		// brands in both, or one's objects stop fitting the other's type. A property left plain here
		// says why in `plain`.
		const elsewhere = new Set();
		for (const twin of twins.get(site.interface.name) ?? [])
			for (const [name, branded] of Object.entries(twin.properties)) {
				if (!checker.getPropertyOfType(declared, name)) continue;
				elsewhere.add(name);
				const here = brands[name];
				if (here === branded || (here === undefined && entry.plain?.[name])) continue;
				fail(
					key,
					label,
					here === undefined
						? `${twin.table} brands ${twin.key}#${name} as ${branded}: brand it here too, or say why not in \`plain\``
						: `brands ${name} as ${here}, but ${twin.table} brands ${twin.key}#${name} as ${branded}`,
				);
			}
		for (const name of Object.keys(entry.plain ?? {})) {
			if (name in brands) fail(key, label, `${name} is both branded and in \`plain\``);
			if (!elsewhere.has(name)) fail(key, label, `\`plain\` lists ${name}, which no other table brands`);
		}
		for (const [name, branded] of Object.entries(brands)) {
			// An index signature, named by its key's type: `[string]` is `[name: string]: any`.
			const indexKey = name.match(/^\[(string|number|symbol)\]$/)?.[1];
			if (indexKey) {
				if (Object.hasOwn(getters, name)) fail(key, label, `${name} is an index signature, not a getter`);
				const isKeyed = (m: Declaration) =>
					is.isIndexSignatureDeclaration(m) && m.parameters[0]?.type?.getText() === indexKey;
				// The type's own, else one it inherits, edited where it's declared: @types/node's global
				// Storage extends a Storage its storage.d.ts keeps to itself, which a key can't name.
				const ownSignatures = own.flatMap((o: Declaration) => o.members.filter(isKeyed));
				const signatures = ownSignatures.length
					? ownSignatures
					: checker
							.getIndexInfosOfType(declared)
							.flatMap((info) => (info.declaration ? [info.declaration.resolve()] : []))
							.filter(isKeyed);
				if (!signatures.length) fail(key, label, `${site.interface.name} has no ${name} index signature`);
				if (!signatures.every(ours)) fail(key, label, `${name} is declared outside ${upstreamName}`);
				const text = qualify(key, branded);
				for (const d of signatures) {
					const source = d.getSourceFile();
					const original = source.text.slice(d.type.getStart(source), d.type.end);
					checks.push({ key, name, text, original });
					addEdit(d, { start: d.type.getStart(source), end: d.type.end, text, label: `${name}: ` });
				}
				continue;
			}
			const property = checker.getPropertyOfType(declared, name);
			if (!property) {
				if (lenient) continue;
				fail(key, label, `${site.interface.name} has no property named ${name}`);
			}
			const declarations = declarationsOf(property);
			if (Object.hasOwn(getters, name)) {
				// A writable property becomes a getter of the brand and a setter of the declared type.
				const [d, ...others] = declarations;
				if (!d || others.length || !(is.isPropertySignatureDeclaration(d) || is.isPropertyDeclaration(d)))
					fail(key, label, `${name} is not a property declared once, which \`getters\` is for`);
				if (d.modifiers?.some((m: Declaration) => m.kind === SyntaxKind.ReadonlyKeyword))
					fail(key, label, `${name} is read-only: brand it in \`properties\``);
				if (d.modifiers?.length || d.postfixToken || !d.type)
					fail(key, label, `${name} can't be declared as a getter and a setter`);
				if (!ours(d)) fail(key, label, `${name} is declared outside ${upstreamName}`);
				if (!own.some((o) => sameNode(o, d.parent)))
					fail(key, label, `${name} is inherited: \`getters\` takes a property the type declares`);
				const text = qualify(key, branded);
				checks.push({ key, name, text, original: typeText(checker.getTypeOfSymbol(property)) });
				const source = d.getSourceFile();
				const declaredType = source.text.slice(d.type.getStart(source), d.type.end);
				addEdit(d, {
					start: d.getStart(source),
					end: d.end,
					text: `get ${name}(): ${text};\n${lineIndent(d)}set ${name}(value: ${declaredType});`,
				});
				continue;
			}
			// A getter without a setter is a read-only property; its return type is the one to replace.
			if (
				!declarations.every(
					(d: Declaration) =>
						is.isPropertySignatureDeclaration(d) ||
						is.isPropertyDeclaration(d) ||
						is.isGetAccessorDeclaration(d),
				) ||
				(declarations.some(is.isGetAccessorDeclaration) &&
					declarations.some((d: Declaration) => !is.isGetAccessorDeclaration(d)))
			)
				fail(key, label, `${name} is not a property or a getter without a setter`);
			if (!declarations.every(ours)) fail(key, label, `${name} is declared outside ${upstreamName}`);
			const text = derived.has(name) ? branded : qualify(key, branded);
			// Fully qualified, so a type the module keeps to itself (http2's Settings) still resolves.
			const original = checker.typeToString(
				checker.getTypeOfSymbol(property),
				undefined,
				TypeFormatFlags.UseFullyQualifiedType | TypeFormatFlags.NoTruncation,
			);
			if (!(derived.has(name) && generic)) checks.push({ key, name, text, original });
			const declaredHere = declarations.filter((d: Declaration) => own.some((o) => sameNode(o, d.parent)));
			for (const d of declaredHere) {
				if (!d.type) fail(key, label, `${name} has no declared type`);
				addEdit(d, { start: d.type.getStart(d.getSourceFile()), end: d.type.end, text, label: `${name}: ` });
			}
			if (declaredHere.length) continue;
			// Inherited: redeclare it in the type's first interface (or class) declaration.
			const home = own.find(is.isInterfaceDeclaration) ?? own[0];
			const base: Declaration = declarations[0];
			const source = base.getSourceFile();
			const docs = source.text.slice(base.pos, base.getStart(source)).match(/\/\*\*[^]*?\*\//g);
			const readonly =
				is.isGetAccessorDeclaration(base) ||
				base.modifiers?.some((m: Declaration) => m.kind === SyntaxKind.ReadonlyKeyword)
					? "readonly "
					: "";
			const optional = base.questionToken ? "?" : "";
			let addition = additions.find((a) => sameNode(a.home, home));
			if (!addition) additions.push((addition = { home, members: [] }));
			addition.members.push({ key, doc: docs?.at(-1), text: `${readonly}${name}${optional}: ${text};` });
		}
	};

	// `"globalThis": { unknownResults: true }`: each global variable declared as a function returning
	// `any` (`onclick`) returns `unknown`.
	const unknownGlobalResults = (key: string) => {
		let found = 0;
		for (const symbol of checker.getSymbolsInScope(scope, SymbolFlags.Variable)) {
			const declarations = declarationsOf(symbol).filter(is.isVariableDeclaration);
			if (!declarations.length || !declarations.every(ours)) continue;
			for (const d of declarations) {
				const type = d.type;
				const text = type && unknownResultText(type);
				if (!type || text === undefined) continue;
				found++;
				const original = checker.typeToString(
					checker.getTypeOfSymbol(symbol),
					undefined,
					TypeFormatFlags.UseFullyQualifiedType | TypeFormatFlags.NoTruncation,
				);
				checks.push({ key, name: symbol.name, text, original });
				addEdit(d, {
					start: type.getStart(d.getSourceFile()),
					end: type.end,
					text,
					label: `${symbol.name}: `,
				});
			}
		}
		if (!found) fail(key, label, "no global variable is a function returning any");
	};

	// A global constant, like `NaN`, or one a module exports, like "worker_threads.threadId": its
	// declared type is replaced.
	const brandConstant = (key: string, entry: ConstantEntry) => {
		const [first = "", exported, ...more] = key.split(".");
		const module =
			exported === undefined || more.length
				? undefined
				: (ambientModule(checker, first) ?? ambientModule(checker, `node:${first}`));
		const symbol = module
			? checker.getExportsOfModule(module).find((s) => s.name === exported)
			: checker.getSymbolsInScope(scope, SymbolFlags.Variable).find((s) => s.name === key);
		if (!symbol) fail(key, label, module ? `is not a constant that ${first} exports` : "is not a global constant");
		const declarations = declarationsOf(symbol).filter(is.isVariableDeclaration);
		if (!declarations.length || !declarations.every(ours))
			fail(key, label, `is not a variable declared in ${upstreamName}`);
		const text = qualify(key, entry.constant);
		const original = checker.typeToString(
			checker.getTypeOfSymbol(symbol),
			undefined,
			TypeFormatFlags.UseFullyQualifiedType | TypeFormatFlags.NoTruncation,
		);
		checks.push({ key, name: key, text, original });
		for (const d of declarations) {
			if (!d.type) fail(key, label, "has no declared type");
			addEdit(d, { start: d.type.getStart(d.getSourceFile()), end: d.type.end, text, label: `${key}: ` });
		}
	};

	const brandSignatures = (key: string, entry: SignaturesEntry | ReturnsEntry) => {
		const site = locate(project, key, label);
		const originals = site.declarations;
		if (!originals.length) fail(key, label, "has no original declaration");
		// A method the key's type inherits, like the global URL's toString from Object or the global
		// TextDecoder's decode from util's, is added to that type's own interface. The DOM
		// lib declares some of these types too, and its plain members must still match their base.
		const inherited =
			site.kind === "method" &&
			!originals.some((d: Declaration) => declarationsOf(site.interface).some((o) => sameNode(o, d.parent)));
		if (!inherited && !originals.every(ours)) fail(key, label, `is declared outside ${upstreamName}`);
		// Two keys typed by one interface, like statSync and lstatSync with StatSyncFn.
		const where = (d: Declaration) => `${d.getSourceFile().fileName}:${d.pos}`;
		const id = [...(inherited ? [where(declarationsOf(site.interface)[0])] : []), ...originals.map(where)].join();
		const { comment: _, only: __, ...brands } = entry;
		const sameSite = written.get(id);
		if (sameSite) {
			if (JSON.stringify(sameSite.brands) !== JSON.stringify(brands))
				fail(key, label, `brands ${site.name} differently than ${sameSite.key}`);
			return;
		}
		written.set(id, { key, brands });
		const at = originals[0];

		const { returns } = entry;
		if (returns) {
			const kept = originals.filter((d: Declaration) => d.type && returnsOnly(d.type, returns));
			if (!kept.length) fail(key, label, `no overload returns only ${Object.keys(returns).join(", ")}`);
			const swap = Object.fromEntries(
				Object.entries(returns).map(([name, branded]) => [name, qualify(key, branded, { at })]),
			);
			for (const d of kept) {
				const source = d.getSourceFile();
				// The snapshot has the overload before and after, since a swapped name alone says little.
				const name = d.name?.getText(source) ?? "";
				const removed = `${name}${signatureText(d)};`;
				const inserted = `${name}${signatureText(d, { swap })};`;
				emitted.push({ key, file: source.fileName, label: "", removed, inserted });
				for (const node of [...(d.typeParameters ?? []), ...d.parameters, d.type])
					for (const ref of referencedNames(node))
						if (Object.hasOwn(swap, ref.text) && is.isTypeReferenceNode(ref.parent))
							addEdit(d, {
								start: ref.getStart(source),
								end: ref.end,
								text: swap[ref.text] ?? ref.text,
								record: false,
							});
			}
			return;
		}

		for (const signature of entry.signatures) addProbe(key, entry, signature, site, originals[0], probes);
		// A `strict` entry's signatures replace the originals that take their brands' primitives, and keep
		// their branded parameters as written, so even an `any` argument has to fit them.
		const keyFor = entry.strict ? unbrandedKey : parametersKey;
		const prepare = entry.strict ? (signature: string) => signature : withoutAny;
		// Upstream's overloads in the order TypeScript tries them: a later declaration of an interface
		// puts its overloads before an earlier one's.
		const blocks = [...new Set(originals.map((d: Declaration) => d.parent))].reverse();
		for (const block of blocks)
			for (const original of originals.filter((d: Declaration) => d.parent === block))
				addProbe(key, entry, signatureText(original), site, original, upstreamOverloads, true);
		const wrap = (t: string) => `declare function f${t};`;
		if (inherited) {
			if (!entry.signatures) return fail(key, label, "inherits the method; list its signatures");
			const own = declarationsOf(site.interface).filter(
				(d: Declaration) => is.isInterfaceDeclaration(d) && ours(d),
			);
			if (!own.length) fail(key, label, `${upstreamName} doesn't declare ${site.interface.name}`);
			const last = originals.at(-1);
			const listed = entry.signatures.map((line) =>
				qualify(key, prepare(line), { at: own[0], origin: originals[0], wrap }),
			);
			// Upstream's last overload, repeated last, is upstream's own text, read where it's declared.
			if (keyFor(entry.signatures.at(-1) ?? "") !== parametersKey(signatureText(last)))
				listed.push(
					qualify(key, prepare(signatureText(last, { thisNever: originals.length > 1 })), {
						at: own[0],
						origin: last,
						wrap,
						upstream: true,
					}),
				);
			let addition = additions.find((a) => sameNode(a.home, own[0]));
			if (!addition) additions.push((addition = { home: own[0], members: [] }));
			for (const line of listed) addition.members.push({ key, text: `${site.name}${line};` });
			return;
		}
		const branded = entry.signatures;
		// A strict signature and what it replaces are read with each alias of a primitive written as
		// it, as MIDIOutput#send's DOMHighResTimeStamp is a number: so a strict signature can keep
		// upstream's names for the parameters it doesn't brand (clientWaitSync's GLbitfield).
		const primitiveKinds = [SyntaxKind.NumberKeyword, SyntaxKind.StringKeyword, SyntaxKind.BigIntKeyword];
		const reduce = (key: string, d: Declaration) =>
			key.replace(/\b[A-Z]\w*\b/g, (name) => {
				const symbol = resolveSymbol(checker.resolveName(name, SymbolFlags.Type, d, false));
				const alias = symbol && declarationsOf(symbol)[0];
				return alias && is.isTypeAliasDeclaration(alias) && primitiveKinds.includes(alias.type.kind)
					? alias.type.getText()
					: name;
			});
		const brandedKey = (s: string) => (entry.strict ? reduce(keyFor(s), originals[0]) : keyFor(s));
		const keyOf = new Map(branded.map((s: string) => [brandedKey(s), s]));
		const originalKey = (d: Declaration) => {
			const key = parametersKey(signatureText(d));
			return entry.strict ? reduce(key, d) : key;
		};
		if (entry.strict)
			for (const [k, s] of keyOf)
				if (!originals.some((d: Declaration) => originalKey(d) === k))
					fail(
						key,
						label,
						`${s} is strict, but replaces no original: its brands read as their primitives give (${k})`,
					);
		const dropped = originals.filter((d: Declaration) => keyOf.has(originalKey(d)));
		const kept = originals.filter((d: Declaration) => !dropped.includes(d));
		const lastKey = originalKey(originals.at(-1));

		// With `inPlace`, a branded overload that replaces an original goes where the original is: in
		// another file, like es2020's merged into an interface es5 declares, it can name a type only
		// that lib declares (LocalesArgument), and a later lib's overloads come first in the merged
		// interface; a fallback, like Object.assign's `...sources: any[]`, stays after the overloads
		// a call picks first.
		const declareAt = (node: Declaration, s: string) => {
			const source = node.getSourceFile();
			// A constructor declares no return type, and its modifiers stay.
			if (site.kind === "construct") {
				const qualified = functionOf(qualify(key, prepare(s), { at: node, wrap }));
				const prefix = source.text.slice(
					node.getStart(source),
					source.text.indexOf("constructor", node.getStart(source)),
				);
				return `${prefix}constructor(${qualified.parameters.map((p) => p.getText()).join(", ")});`;
			}
			// An optional method, like the hooks of async_hooks.HookCallbacks, stays optional.
			const name =
				site.kind === "call"
					? ""
					: site.kind === "new"
						? "new "
						: `${node.name.getText(source)}${node.postfixToken?.kind === SyntaxKind.QuestionToken ? "?" : ""}`;
			const prefix =
				site.kind === "call" || site.kind === "new"
					? ""
					: source.text.slice(node.getStart(source), node.name.getStart(source));
			return `${prefix}${name}${qualify(key, prepare(s), { at: node, wrap })};`;
		};
		const elsewhere = new Map(
			dropped.filter((d: Declaration) => entry.inPlace && d !== at).map((d: Declaration) => [originalKey(d), d]),
		);
		const declare = (s: string) => declareAt(at, s);
		const source = at.getSourceFile();
		const indent = lineIndent(at);
		const block = branded
			.filter((s: string) => !elsewhere.has(brandedKey(s)))
			.map(declare)
			.join(`\n${indent}`);
		// The block goes after the first original's comment, which then documents it. A kept original
		// gets a copy of that comment, so hovering a call that picks it still shows upstream's docs.
		if (dropped.includes(at)) addEdit(at, { start: at.getStart(source), end: at.end, text: block });
		else if (block) {
			const doc = source.text
				.slice(at.pos, at.getStart(source))
				.match(/\/\*\*[^]*?\*\//g)
				?.at(-1);
			const text = `${block}\n${indent}${doc ? `${doc}\n${indent}` : ""}`;
			addEdit(at, { start: at.getStart(source), end: at.getStart(source), text });
		}
		for (const [k, d] of elsewhere)
			addEdit(d, { start: d.getStart(d.getSourceFile()), end: d.end, text: declareAt(d, keyOf.get(k) ?? "") });
		for (const d of dropped)
			if (d !== at && !elsewhere.has(originalKey(d))) addEdit(d, { start: d.pos, end: d.end, text: "" });
		// Keep upstream's last signature last, or its branded replacement, unless it was replaced in place.
		if (
			keyOf.has(lastKey) &&
			!elsewhere.has(lastKey) &&
			(kept.length || brandedKey(branded.at(-1) ?? "") !== lastKey)
		) {
			const after = kept.at(-1) ?? at;
			addEdit(after, {
				start: after.end,
				end: after.end,
				text: `\n${lineIndent(after)}${declare(keyOf.get(lastKey) ?? "")}`,
			});
		}
	};

	// The property entries of the tables this copy doesn't read, by the name of the type each brands.
	const twins = new Map<string, { key: string; table: string; properties: Record<string, string> }[]>();
	for (const other of targets)
		for (const tableName of other.tables.filter((t) => !tables.includes(t))) {
			const { default: table } = await loadTable(tableName);
			for (const [key, value] of Object.entries(table))
				for (const entry of [value].flat()) {
					if (!entry.properties || (entry.only && !entry.only.includes(other.only))) continue;
					const name = key.split(".").at(-1) ?? key;
					const list = twins.get(name) ?? [];
					twins.set(name, list);
					if (!list.some((t) => t.key === key && t.table === tablePath(tableName)))
						list.push({
							key,
							table: tablePath(tableName),
							properties: { ...entry.properties, ...entry.getters },
						});
				}
		}

	// A key in two of a copy's tables would be written once, with nothing saying which entry won.
	const tableOf = new Map();
	// Every entry that fails is reported, not only the first: a table can have more than one mistake,
	// and each run costs a program.
	const failures: string[] = [];
	const attempt = (run: () => void) => {
		try {
			run();
		} catch (error) {
			if (!(error instanceof EntryError)) throw error;
			failures.push(error.message);
		}
	};
	for (const tableName of tables) {
		// A table this lib shares with another takes effect where the lib has the entry's API.
		lenient = variant?.shared.includes(tableName) ?? false;
		const { default: table, prelude = "" } = await loadTable(tableName);
		for (const key of Object.keys(table))
			attempt(() => {
				if (tableOf.has(key)) fail(key, label, `is in both ${tableOf.get(key)} and ${tablePath(tableName)}`);
				tableOf.set(key, tablePath(tableName));
			});
		// Prelude aliases, like `type BrandedUUID = UUID` for text inside "node:crypto", are written
		// out as their types.
		preludes = new Map();
		for (const statement of parse(prelude).statements)
			if (is.isTypeAliasDeclaration(statement)) {
				const parameters = statement.typeParameters?.map((p) => p.name.text) ?? [];
				const wrap = parameters.length ? (t: string) => `type X<${parameters.join(", ")}> = ${t};` : undefined;
				const text = statement.type.getText().replace(/\s*\n\s*/g, " ");
				const type = qualify("prelude", text, wrap ? { wrap } : {});
				preludes.set(statement.name.text, { parameters, type });
			}
		for (const [key, value] of Object.entries(table))
			attempt(() => {
				const variants = [value].flat().filter((e) => !e.only || e.only.includes(only));
				if (variants.length > 1) fail(key, label, "has more than one entry for this target");
				const [entry] = variants;
				if (!entry) return;
				entryKey = key;
				try {
					if (key === "globalThis" && entry.unknownResults) unknownGlobalResults(key);
					else if (entry.properties || entry.unknownResults)
						brandProperties(key, { ...entry, properties: entry.properties ?? {} });
					else if (entry.constant !== undefined) brandConstant(key, entry);
					else brandSignatures(key, entry);
				} catch (error) {
					if (!(lenient && error instanceof MissingError)) throw error;
				}
			});
	}
	entryKey = undefined;
	if (failures.length) throw new EntryError(failures.join("\n"));
	// The same rule for a type only another copy's tables brand: where this copy declares a global
	// type of that name with the property, --check asserts that it carries the brand here too. A
	// property declared outside the copy (undici's, behind Node's Request) can't be branded, and a
	// brand written with more than brand names is left to the tables' own entries.
	const parity: Parity[] = [];
	const brandNames = exportedNames(brandsFile);
	const globals = new Map(checker.getSymbolsInScope(scope, SymbolFlags.Type).map((s) => [s.name, s]));
	for (const [name, list] of twins) {
		const symbol = globals.get(name);
		if (!symbol || !(symbol.flags & (SymbolFlags.Interface | SymbolFlags.Class))) continue;
		if (declarationsOf(symbol).some((d: Declaration) => d.typeParameters?.length)) continue;
		const declared = checker.getDeclaredTypeOfSymbol(symbol);
		for (const twin of list)
			for (const [property, branded] of Object.entries(twin.properties)) {
				if (settledProperties.get(name)?.has(property)) continue;
				const member = checker.getPropertyOfType(declared, property);
				if (!member || !declarationsOf(member).every(ours)) continue;
				const words = branded.replace(/"[^"]*"/g, "").match(/[A-Za-z_$][\w$]*/g) ?? [];
				if (!words.every((word: string) => brandNames.has(word) || word === "null" || word === "undefined"))
					continue;
				const text = branded.replace(/[A-Za-z_$][\w$]*/g, (word: string) =>
					brandNames.has(word) ? `import("${brandsModule}").${word}` : word,
				);
				parity.push({
					type: name,
					property,
					text,
					message: `${label}: ${name}: ${twin.table} brands ${twin.key}#${property} as ${branded}: brand it here too, or say why not in \`plain\``,
				});
			}
	}

	for (const { home, members } of additions) {
		const source = home.getSourceFile();
		for (const { key, text } of members)
			emitted.push({ key, file: source.fileName, label: `${home.name.text} { `, removed: "", inserted: text });
		const close = home.end - 1;
		if (source.text[close] !== "}") throw new Error(`${home.name.text} doesn't end with }`);
		const lineStart = source.text.lastIndexOf("\n", home.getStart(source)) + 1;
		const indent = source.text.slice(lineStart).match(/^[ \t]*/)[0];
		const inner = `${indent}    `;
		const lines = members.flatMap(({ doc, text }) => [
			...(doc ? doc.split("\n").map((l: string, i) => inner + (i ? ` ${l.trim()}` : l.trim())) : []),
			inner + text,
		]);
		let start = close;
		while (/\s/.test(source.text[start - 1])) start--;
		addEdit(home, { start, end: close, text: `\n${lines.join("\n")}\n${indent}` });
	}

	// The snapshot: under each entry's key and upstream's file, what the entry takes out (-) and puts
	// in (+), a declaration a line, without the comments. Committed, so that a change to a table or to
	// the generator shows in review as what it changes in the copy, which itself isn't committed.
	const snapshotLines: string[] = [];
	const oneLine = (text: string) => withoutComments(text).replace(/\s+/g, " ").trim();
	let heading;
	for (const { key, file, label, removed, inserted } of emitted) {
		const relative = path.relative(from, fs.realpathSync(file));
		const local = (text: string) =>
			target.name === "lib" ? text : withHelpers(text, path.dirname(relative), target.helpers);
		if (heading !== (heading = `@@ ${key} @@ ${relative}`)) snapshotLines.push("", heading);
		if (oneLine(removed)) snapshotLines.push(`-${label}${oneLine(removed)}`);
		for (const line of withoutComments(local(inserted)).split("\n"))
			if (oneLine(line)) snapshotLines.push(`+${label}${oneLine(line)}`);
	}

	const edited = (file: string, text: string) => {
		const relative = path.relative(from, fs.realpathSync(file));
		const sorted = (edits.get(file) ?? []).toSorted((a, b) => b.start - a.start || b.end - a.end);
		sorted.forEach((edit, i) => {
			const after = sorted[i - 1];
			if (after && edit.end > after.start) throw new Error(`overlapping edits in ${relative}`);
			text = text.slice(0, edit.start) + edit.text + text.slice(edit.end);
		});
		return target.name === "lib" ? text : withHelpers(text, path.dirname(relative), target.helpers);
	};
	const pass = { label, checks, parity, probes, originals: upstreamOverloads, config };
	if (target.name === "lib") return { pass, snapshotLines, lib: { edits, edited } };
	// The brands package, which the copy peers on.
	const pkg = brandsManifest();

	// Every upstream file but its package.json and README, and the folders for TypeScript 5.6 and 5.7,
	// which this package doesn't support.
	const skip = new Set(["package.json", "README.md", "ts5.6", "ts5.7"]);
	const files = new Map<string, string>();
	const walk = (dir: string) => {
		for (const dirent of fs.readdirSync(dir, { withFileTypes: true })) {
			const file = path.join(dir, dirent.name);
			if (dir === from && skip.has(dirent.name)) continue;
			if (dirent.isDirectory()) walk(file);
			else files.set(path.relative(from, file), fs.readFileSync(file, "utf8"));
		}
	};
	walk(from);
	if (files.has(target.helpers)) throw new Error(`${target.from} has its own ${target.helpers}`);
	for (const file of edits.keys()) {
		const relative = path.relative(from, fs.realpathSync(file));
		const text = files.get(relative);
		if (text === undefined) throw new Error(`${target.from} has no ${relative} to edit`);
		files.set(relative, edited(file, text));
	}

	const upstream = readJson<PackageJson>(path.join(from, "package.json"));
	const manifest = {
		name: target.packageName,
		description: `@types/node ${upstream.version} with branded property types from ${brandsModule}. Install it as an npm alias of @types/node.`,
		keywords: ["typescript", "types", "branded-types", "node"],
		homepage: `${pkg.homepage.replace(/\/tree\/.*$/, "")}/tree/main/${target.out}#readme`,
		bugs: pkg.bugs,
		repository: { ...pkg.repository, directory: target.out },
		license: upstream.license,
		// No "type": "module", as upstream: its modules' `export =` is CommonJS.
		types: upstream.types,
		dependencies: { ...upstream.dependencies, [brandsModule]: brandsDependency },
		engines: { typescript: typescriptEngine(pkg) },
		// Scoped packages are private by default.
		publishConfig: { access: "public" },
	};
	// The helpers are hand-written, but published with the rest.
	files.set(target.helpers, fs.readFileSync(path.join(root, target.templates, target.helpers), "utf8"));
	// The copy loads whole, so its entry lists every brand any of its files returns, helpers included.
	const types = upstream.types ?? "index.d.ts";
	const returned = new Set([...files.values()].flatMap((text) => [...namedBrands(text, brandList)]));
	const entry = files.get(types);
	if (entry === undefined) throw new Error(`${target.from} has no ${types}`);
	files.set(types, withReturned(entry, returned));
	files.set("package.json", versioned(target.out, manifest, upstream.version, files));
	files.set("README.md", generatedReadme(path.join(target.templates, "README.md")));
	return { pass, snapshotLines, files };
};

// A copy: the @types/node copy from one pass, or the lib packages from a pass for each set of libs.
const generateCopy = async (target: Target): Promise<Copy> => {
	// Every pass runs, so each one's refused entries are reported.
	const generated: Generated[] = [];
	const refused: string[] = [];
	for (const variant of [undefined, ...(target.name === "lib" ? target.also : [])])
		try {
			generated.push(await generatePass(target, variant));
		} catch (error) {
			if (!(error instanceof EntryError)) throw error;
			refused.push(error.message);
		}
	if (refused.length) throw new EntryError(refused.join("\n"));
	// The snapshot of what each entry writes: a change to a table or to the generator shows in
	// review as what it changes in the copy, which itself isn't committed.
	const snapshot = {
		file: `packages-private/tables/emitted/${target.name}.diff`,
		text: `${[
			`# What packages-private/scripts/src/lib/generate.ts writes into ${target.name === "lib" ? `${target.out}/${target.folderPrefix}*` : target.out} for each entry of its tables: under the entry's key`,
			"# and upstream's file, the text it takes out (-) and the text it puts in (+).",
			"# Generated: `pnpm generate` rewrites it, and `pnpm test` fails when it is out of date.",
			...generated.flatMap((g) => g.snapshotLines),
		].join("\n")}\n`,
	};
	const passes = generated.map((g) => g.pass);
	const outFile = path.join(root, target.out);
	const [first] = generated;
	if (target.name !== "lib") {
		if (!first?.files) throw new Error(`${target.name} wrote no files`);
		return { outFile, files: first.files, snapshot, passes };
	}
	// Each lib file is edited by one pass: the ES and DOM files by the first, the worker's by its own.
	const edits = new Map<string, Edit[]>();
	const editedBy = new Map<string, (file: string, text: string) => string>();
	for (const { lib, pass } of generated) {
		if (!lib) continue;
		for (const [file, list] of lib.edits) {
			if (edits.has(file)) throw new Error(`${file} is edited again for ${pass.label}`);
			edits.set(file, list);
			editedBy.set(file, lib.edited);
		}
	}
	const edited = (file: string, text: string) => (editedBy.get(file) ?? ((_: string, t: string) => t))(file, text);
	// The brands package, which the copies peer on.
	const pkg = brandsManifest();
	return { outFile, files: libPackages(target, edits, edited, pkg), snapshot, passes };
};

// The folder TypeScript loads its lib files from.
const libFolder = (program: Program) => {
	const es5 = program.getSourceFileNames().find((f: string) => path.basename(f) === "lib.es5.d.ts");
	if (!es5) throw new Error("the program loaded no lib.es5.d.ts");
	return fs.realpathSync(path.dirname(es5));
};

// The lib packages: with libReplacement on, TypeScript loads lib.es2015.symbol.wellknown.d.ts from
// @typescript/lib-es2015/symbol-wellknown, and lib.dom.d.ts from @typescript/lib-dom, falling back to
// its own file when no package has it. So a package holds only the files a brand edits, under the
// path TypeScript asks for: "<lib>/<rest of the name, joined with ->.d.ts", or "<lib>/index.d.ts".
const libPackageFile = (file: string) => {
	const [prefix, lib, ...rest] = path
		.basename(file)
		.replace(/\.d\.ts$/, "")
		.split(".");
	if (prefix !== "lib" || !lib) throw new Error(`${file} is not a lib file`);
	return { lib, file: `${rest.length ? rest.join("-") : "index"}.d.ts` };
};
const typescriptVersion = () =>
	readJson<PackageJson>(path.join(root, "packages-private/scripts/node_modules/typescript/package.json")).version;
// The TypeScript versions a lib copy serves: lib files change between minors, so one minor's.
const typescriptRange = () => {
	const version = typescriptVersion();
	const [major, minor] = version.split(".").map(Number);
	if (major === undefined || minor === undefined) throw new Error(`TypeScript's version ${version} has no minor`);
	return `>=${version} <${major}.${minor + 1}.0-0`;
};
const libPackages = (
	target: LibTarget,
	edits: Map<string, Edit[]>,
	edited: (file: string, text: string) => string,
	pkg: PackageJson,
) => {
	const version = typescriptVersion();
	const source = fs.readFileSync(path.join(root, target.readme), "utf8");
	// TypeScript's license and notice, which Apache-2.0 asks copies to keep.
	const legal = ["LICENSE", "NOTICE.txt"].map((f): [string, string] => [
		f,
		fs.readFileSync(path.join(root, "packages-private/scripts/node_modules/typescript", f), "utf8"),
	]);
	const files = new Map<string, string>();
	const libs = new Map<string, string[]>();
	for (const file of edits.keys()) {
		const { lib, file: name } = libPackageFile(file);
		// Each lib file loads on its own, so each lists the brands it returns.
		files.set(`${target.folderPrefix}${lib}/${name}`, withReturned(edited(file, fs.readFileSync(file, "utf8"))));
		libs.set(lib, [...(libs.get(lib) ?? []), name]);
	}
	// Every lib package and the bundle release together, at one version (see familyVersion).
	const family: FamilyMember[] = [];
	for (const [lib, names] of [...libs].sort(([a], [b]) => a.localeCompare(b))) {
		if (!source.includes(`\`${target.packagePrefix}${lib}\``))
			throw new EntryError(`${target.name}: ${target.readme} doesn't list ${target.packagePrefix}${lib}`);
		const folder = `${target.folderPrefix}${lib}`;
		const manifest = {
			name: `${target.packagePrefix}${lib}`,
			description: `TypeScript ${version}'s "${lib}" lib files with the brands of ${brandsModule} written in. Install it as an npm alias of @typescript/lib-${lib}.`,
			keywords: ["typescript", "types", "branded-types", "lib"],
			// The packages aren't committed, so the page is their README's source in templates/, and
			// the repository names no folder.
			homepage: `${pkg.homepage.replace(/\/tree\/.*$/, "")}/tree/main/${path.dirname(target.readme)}#readme`,
			bugs: pkg.bugs,
			repository: (({ directory, ...rest }) => rest)(pkg.repository),
			license: "Apache-2.0",
			// No "type": "module", as upstream's @typescript/lib-* packages.
			...(names.includes("index.d.ts") ? { types: "index.d.ts" } : {}),
			dependencies: { [brandsModule]: brandsDependency },
			engines: { typescript: typescriptRange() },
			// Scoped packages are private by default.
			publishConfig: { access: "public" },
		};
		for (const [name, text] of legal) files.set(`${folder}/${name}`, text);
		const published = new Map(
			[...files]
				.filter(([f]) => f.startsWith(`${folder}/`))
				.map(([f, text]) => [f.slice(folder.length + 1), text]),
		);
		family.push({ folder: path.join(target.out, folder), manifest, published });
	}
	const bundle = bundleManifest(target, libs, pkg);
	// The bundle's dependencies name the family's version, which can't be in its own hash.
	family.push({ folder: path.join(target.out, target.bundle.folder), manifest: bundle("\0"), published: new Map() });
	const { version: release, contentHash } = familyVersion(
		family,
		version,
		path.join(target.out, target.bundle.folder),
	);
	for (const { folder, manifest } of family.slice(0, -1))
		files.set(`${path.relative(target.out, folder)}/package.json`, withVersion(manifest, release, contentHash));
	files.set(`${target.bundle.folder}/package.json`, withVersion(bundle(release), release, contentHash));
	// After every package has its version, since each README's install snippet names them all.
	for (const lib of libs.keys()) files.set(`${target.folderPrefix}${lib}/README.md`, generatedReadme(target.readme));
	// release-please writes the family's changelog in the bundle's folder, the only one it releases;
	// each lib package publishes a copy of it.
	const changelog = path.join(root, target.out, target.bundle.folder, "CHANGELOG.md");
	if (fs.existsSync(changelog))
		for (const lib of libs.keys())
			files.set(`${target.folderPrefix}${lib}/CHANGELOG.md`, fs.readFileSync(changelog, "utf8"));
	files.set(`${target.bundle.folder}/README.md`, generatedReadme(target.bundle.readme));
	return files;
};

// The bundle depends on each lib package at the family's version, under the name TypeScript loads it
// by. TypeScript looks for @typescript/lib-* only in the node_modules next to tsconfig.json, so it
// works where the package manager hoists them there.
const bundleManifest = (target: LibTarget, libs: Map<string, string[]>, pkg: PackageJson) => (release: string) => {
	const version = typescriptVersion();
	const dependencies = Object.fromEntries(
		[...libs.keys()]
			.sort()
			.map((lib) => [`@typescript/lib-${lib}`, `npm:${target.packagePrefix}${lib}@${release}`]),
	);
	const { folder, packageName } = target.bundle;
	const manifest = {
		name: packageName,
		description: `Every ${target.packagePrefix}* package of TypeScript ${version}, installed as @typescript/lib-*. Needs a package manager that hoists them, such as npm, or pnpm with publicHoistPattern.`,
		keywords: ["typescript", "types", "branded-types", "lib"],
		homepage: `${pkg.homepage.replace(/\/tree\/.*$/, "")}/tree/main/${target.out}/${folder}#readme`,
		bugs: pkg.bugs,
		repository: { ...pkg.repository, directory: `${target.out}/${folder}` },
		license: pkg.license,
		// No "type": "module", as the lib copies it installs.
		// The lib packages bring the brand types themselves.
		dependencies,
		engines: { typescript: typescriptRange() },
		publishConfig: { access: "public" },
	};
	return manifest;
};

// Each package.json keeps the hash of what it publishes (see packages-private/scripts/src/lib/versions.ts); for the lib
// packages, the bundle's does. A change to what a copy publishes changes its package.json, so the
// commit touches the copy's folder and release-please releases it. The README and CHANGELOG.md stay
// out of the hash: the README's install snippet names every copy's version, and release-please writes
// the changelog with each release.
const unhashed = new Set(["README.md", "CHANGELOG.md"]);
const hashOf = (manifest: Manifest, published: Map<string, string>) => {
	const hash = crypto.createHash("sha256").update(JSON.stringify(manifest));
	for (const [file, text] of [...published]
		.filter(([f]) => !unhashed.has(path.basename(f)))
		.sort(([a], [b]) => (a < b ? -1 : 1)))
		hash.update(`\0${file}\0${text}`);
	return hash.digest("hex");
};
const committedManifest = (folder: string) => {
	const file = path.join(root, folder, "package.json");
	return fs.existsSync(file) ? readJson<Partial<PackageJson>>(file) : undefined;
};
const withVersion = (manifest: Manifest, version: string, contentHash: string) => {
	const { name, ...rest } = manifest;
	return `${JSON.stringify({ name, version, ...rest, contentHash }, null, "\t")}\n`;
};
// The `release-as` each copy's folder needs in release-please-config.json, which syncReleaseConfig
// writes: set when upstream moved to a new minor, absent otherwise.
const releaseAs = new Map<string, string | undefined>();
const versioned = (folder: string, manifest: Manifest, upstream: string, published: Map<string, string>) => {
	const contentHash = hashOf(manifest, published);
	const release = copyRelease({ upstream, committed: committedManifest(folder)?.version });
	releaseAs.set(folder, release.releaseAs);
	return withVersion(manifest, release.version, contentHash);
};
// One version for packages that release together: a change to any of them moves them all, so each
// version of the bundle installs lib packages of that same version. Only the bundle, in the folder
// `reference`, is a release-please package; the generator gives its version to the rest.
const familyVersion = (family: FamilyMember[], upstream: string, reference: string) => {
	const hash = crypto.createHash("sha256");
	for (const { folder, manifest, published } of family) hash.update(`\0${folder}\0${hashOf(manifest, published)}`);
	const contentHash = hash.digest("hex");
	const release = copyRelease({ upstream, committed: committedManifest(reference)?.version });
	releaseAs.set(reference, release.releaseAs);
	return { version: release.version, contentHash };
};

// Writes each copy's `release-as` into release-please-config.json, or takes it out, so a new upstream
// minor starts the copy's next release at `<major>.<minor>.0`. In the release PR, which moves the
// version there, regenerating takes it out again. --verify fails on a stale one.
const releaseConfigFile = path.join(root, "release-please-config.json");
const syncReleaseConfig = () => {
	const text = fs.readFileSync(releaseConfigFile, "utf8");
	const config = JSON.parse(text) as { packages: Record<string, Record<string, unknown> | undefined> };
	for (const [folder, version] of releaseAs) {
		const entry = config.packages[folder];
		if (!entry) {
			console.error(`release-please-config.json has no package ${folder}`);
			return false;
		}
		if (version) entry["release-as"] = version;
		else delete entry["release-as"];
	}
	const next = `${JSON.stringify(config, null, "\t")}\n`;
	if (next === text) return true;
	if (verifying) {
		console.error("release-please-config.json is out of date: run pnpm generate");
		return false;
	}
	fs.writeFileSync(releaseConfigFile, next);
	return true;
};

// The versions of the brands package a copy accepts: a caret range. In 0.x a minor can rename or
// remove a brand the copy names (see the package's README), and ^0.9.4 takes only 0.9.x.
// The copies depend on the brand types, not peer on them: brands are keyed by a string, so a second
// copy of @branded-types/builtins (the project's own, of another version) makes brands that fit. In
// the workspace it links packages-public/builtins, and pnpm publish writes `^<its version>`.
const brandsDependency = "workspace:^";

// The READMEs whose install snippets name the copies by a range: @types/node's major and TypeScript's
// major and minor. Only a new one of those changes them, which each run rewrites, and --verify fails
// on a stale one.
const versionedReadmes = [
	"README.md",
	"packages-public/builtins/README.md",
	"templates/node/README.md",
	"templates/lib/README.md",
	"templates/lib-copies/README.md",
];
const withVersions = (text: string) => {
	const read = (folder: string) => readJson<PackageJson>(path.join(root, folder, "package.json")).version;
	const upstreamNode = targets.flatMap((t) => (t.name === "types-node" ? [t.from] : []))[0];
	if (!upstreamNode) throw new Error("no target copies @types/node");
	const [node] = read(upstreamNode).split(".");
	const [major, minor] = typescriptVersion().split(".");
	return text
		.replaceAll(/(npm:@branded-types\/node@)[\w.-]+/g, `$1${node}`)
		.replaceAll(/(npm:@branded-types\/lib-[a-z0-9]+@)[\w.-]+/g, `$1${major}.${minor}`)
		.replaceAll(/(@branded-types\/lib@)[\w.-]+/g, `$1${major}.${minor}`);
};
// A generated package's README: its hand-written source in templates/, under an HTML comment, which
// GitHub and npm don't show, and with its install snippet at the current versions.
const generatedReadme = (source: string) =>
	withVersions(
		`<!-- Generated by packages-private/scripts/src/lib/generate.ts from ${source}. Do not edit. -->\n\n${fs.readFileSync(path.join(root, source), "utf8")}`,
	);
const syncReadmes = () => {
	let ok = true;
	for (const file of versionedReadmes) {
		const current = fs.readFileSync(path.join(root, file), "utf8");
		const updated = withVersions(current);
		if (current === updated) continue;
		if (verifying) {
			console.error(`${file} names old versions: run pnpm generate`);
			ok = false;
		} else fs.writeFileSync(path.join(root, file), updated);
	}
	return ok;
};

// The tables of API.md and the brand package's README, which packages-private/scripts/src/lib/docs.ts writes from the brand
// types and the brand tables. Each run rewrites them, and --verify fails on a stale one.
const syncDocs = async () => {
	let output;
	try {
		output = await generateDocs({ root, parse });
	} catch (error) {
		if (!(error instanceof DocsError)) throw error;
		console.error(error.message);
		return false;
	}
	let ok = true;
	for (const [file, text] of output) {
		if (fs.readFileSync(path.join(root, file), "utf8") === text) continue;
		if (verifying) {
			console.error(`${file} has a stale table: run pnpm generate`);
			ok = false;
		} else fs.writeFileSync(path.join(root, file), text);
	}
	return ok;
};

// The shim's types and the augment entry, which packages-private/scripts/src/lib/shim.ts writes from the brand types, and the
// shim's package.json, whose version release-please keeps at the brands package's. Each run rewrites
// them, and --verify fails on a stale one.
// The package's folder, which keeps its types in src/.
const shimFolder = path.dirname(path.dirname(shimFile));
const shimTypes = path.relative(shimFolder, shimFile);
const syncShim = async () => {
	let output;
	try {
		output = await generateShim(root);
	} catch (error) {
		if (!(error instanceof ShimError)) throw error;
		console.error(error.message);
		return false;
	}
	const pkg = brandsManifest();
	const committed = committedManifest(shimFolder) ?? {};
	const manifest = {
		name: "@branded-types/shim",
		description: `The brand types of ${brandsModule}, for a published library's API: each is the brand where the program opts in with ${brandsModule}/augment, and the plain type everywhere else.`,
		keywords: ["typescript", "types", "branded-types", "nominal-types"],
		homepage: `${pkg.homepage.replace(/\/tree\/.*$/, "")}/tree/main/${shimFolder}#readme`,
		bugs: pkg.bugs,
		repository: { ...pkg.repository, directory: shimFolder },
		license: pkg.license,
		type: "module",
		types: `./${shimTypes}`,
		exports: { ".": { types: `./${shimTypes}` } },
		files: committed.files ?? [shimTypes, "CHANGELOG.md"],
		// No TypeScript peer: a library's users install it with their own TypeScript, of any version
		// that reads conditional types, and a peer they don't meet would fail their install.
		publishConfig: { access: "public" },
	};
	const published = new Map([[shimTypes, output.get(shimFile) ?? ""]]);
	// release-please releases the shim with the brands package, at the same version (a linked-versions
	// group in release-please-config.json), so its version is the committed one.
	const contentHash = hashOf(manifest, published);
	output.set(
		path.join(shimFolder, "package.json"),
		withVersion(manifest, committed.version ?? pkg.version, contentHash),
	);
	let ok = true;
	for (const [file, text] of output) {
		const current = fs.existsSync(path.join(root, file)) ? fs.readFileSync(path.join(root, file), "utf8") : "";
		if (current === text) continue;
		if (verifying) {
			console.error(`${file} is out of date: run pnpm generate`);
			ok = false;
		} else fs.writeFileSync(path.join(root, file), text);
	}
	return ok;
};

// What an install records of every workspace package: its dependencies in pnpm-lock.yaml, and its
// name and version in node_modules, where `verifyDepsBeforeRun` compares them before each script. Not
// its peers. The lib bundle isn't in the workspace (see pnpm-workspace.yaml), so pnpm records nothing
// of it.
const isLibBundle = (dir: string) => targets.some((t) => t.name === "lib" && dir === t.bundle.folder);
const workspaceManifests = () =>
	JSON.stringify(
		["packages-public", "packages-public-generated"]
			.flatMap((folder) =>
				fs
					.readdirSync(path.join(root, folder))
					.filter((dir) => !isLibBundle(dir))
					.map((dir) => path.join(root, folder, dir, "package.json")),
			)
			.filter((file) => fs.existsSync(file))
			.map((file) => {
				const { name, version, dependencies = {} } = readJson<PackageJson>(file);
				return [file, name, version, dependencies];
			}),
	);
// Installs again when a regenerated copy's version or dependencies changed (a brand bumped it,
// upstream moved undici-types), so the lockfile, node_modules and pnpm's record of the workspace
// follow it. Otherwise `pnpm install --frozen-lockfile` fails on a stale lockfile, and the next
// `pnpm test` on a version that isn't the installed one.
const syncInstall = (before: string) => {
	if (workspaceManifests() === before) return;
	execFileSync("pnpm", ["install", "--no-frozen-lockfile"], {
		cwd: root,
		stdio: "inherit",
		shell: process.platform === "win32",
	});
};

// The files a copy commits: each copy's package.json, so the workspace can install it before the build
// writes the rest, the @types/node copy's README, which GitHub shows, and the bundle's files, which hold
// the version the lib packages share.
const isCommitted = (target: Target, file: string) =>
	target.name === "lib"
		? path.dirname(file) === target.bundle.folder || path.basename(file) === "package.json"
		: ["package.json", "README.md"].includes(file);
// What a copy generates in its folder: all of packages-public-generated/node but the node_modules pnpm links its
// dependencies into and the CHANGELOG.md release-please writes, or every packages-public-generated/lib-* folder.
// Their hand-written files are in templates/.
const isGenerated = (target: Target, name: string) =>
	target.name === "lib" ? name.startsWith(target.folderPrefix) : !["node_modules", "CHANGELOG.md"].includes(name);

// The helpers' module, as text that lands in `folder` (relative to the copy's root) imports it.
const helpersPlaceholder = "\0helpers";
const withHelpers = (text: string, folder: string, helpers: string) => {
	const specifier = path.posix.relative(folder, helpers.replace(/\.d\.ts$/, ".js"));
	return text.replaceAll(
		`import("${helpersPlaceholder}")`,
		`import("${specifier.startsWith(".") ? specifier : `./${specifier}`}")`,
	);
};

// Fails when a committed file differs from the output, and, for the lib packages, when a package
// that loads them doesn't install exactly the packages as @typescript/lib-*: the scripts package, for
// the generator, and each test package that installs one.
const libConsumers = () => [
	"packages-private/scripts",
	...fs
		.readdirSync(path.join(root, "packages-private-test"))
		.map((name) => `packages-private-test/${name}`)
		.filter((dir) => fs.existsSync(path.join(root, dir, "package.json"))),
];
const verifyCopy = (target: Target, { outFile: out, files, snapshot }: Copy) => {
	const errors = [];
	const committedSnapshot = path.join(root, snapshot.file);
	if (!fs.existsSync(committedSnapshot) || fs.readFileSync(committedSnapshot, "utf8") !== snapshot.text)
		errors.push(`${snapshot.file} is out of date: run pnpm generate`);
	const committed = [...files.keys()].filter((f) => isCommitted(target, f));
	for (const file of committed) {
		const current = fs.existsSync(path.join(out, file)) ? fs.readFileSync(path.join(out, file), "utf8") : "";
		if (current !== files.get(file)) errors.push(`${target.out}/${file} is out of date: run pnpm generate`);
	}
	if (target.name === "lib") {
		const folders = new Set<string>(
			[...files.keys()].map((f) => path.dirname(f)).filter((f) => isGenerated(target, f)),
		);
		const libOf = (folder: string) => folder.slice(target.folderPrefix.length);
		for (const dir of libConsumers()) {
			const { devDependencies = {} } = readJson<PackageJson>(path.join(root, dir, "package.json"));
			const names = Object.keys(devDependencies).filter((name) => name.startsWith("@typescript/lib-"));
			if (dir !== "packages-private/scripts" && names.length === 0) continue;
			const spec = (folder: string) => `workspace:${target.packagePrefix}${libOf(folder)}@*`;
			for (const folder of folders)
				if (devDependencies[`@typescript/lib-${libOf(folder)}`] !== spec(folder))
					errors.push(
						`${dir}/package.json must install ${target.out}/${folder} as "@typescript/lib-${libOf(folder)}": "${spec(folder)}"`,
					);
			for (const name of names)
				if (!folders.has(target.folderPrefix + name.slice("@typescript/lib-".length)))
					errors.push(`${dir}/package.json installs ${name}, which has no brands`);
		}
	}
	for (const error of errors) console.error(error);
	return errors.length === 0;
};

const writeCopy = (target: Target, { outFile: out, files, snapshot }: Copy) => {
	fs.mkdirSync(path.dirname(path.join(root, snapshot.file)), { recursive: true });
	fs.writeFileSync(path.join(root, snapshot.file), snapshot.text);
	fs.mkdirSync(out, { recursive: true });
	// A lib copy that's still generated keeps the node_modules pnpm linked its dependencies into, or
	// the next pnpm command finds the install out of date.
	const libFolders = new Set([...files.keys()].map((f) => f.split("/")[0]));
	for (const name of fs.readdirSync(out)) {
		if (!isGenerated(target, name)) continue;
		const dir = path.join(out, name);
		if (target.name === "lib" && libFolders.has(name) && fs.statSync(dir).isDirectory()) {
			for (const entry of fs.readdirSync(dir))
				if (entry !== "node_modules") fs.rmSync(path.join(dir, entry), { recursive: true });
		} else fs.rmSync(dir, { recursive: true });
	}
	for (const [file, text] of files) {
		fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
		fs.writeFileSync(path.join(out, file), text);
	}
};

// Type-checks the copy on its own, and that every branded type narrows the one it replaces.
const checkCopy = (target: Target, copy: Copy) => {
	// The copy's files that a pass's program loaded: each lib file has to load in one of them.
	const loaded = new Set<string>();
	let ok = true;
	for (const pass of copy.passes) if (!checkPass(target, copy, pass, loaded)) ok = false;
	if (target.name === "lib") {
		const unloaded = [...copy.files.keys()]
			.filter((f) => f.endsWith(".d.ts"))
			.filter((f) => !loaded.has(fs.realpathSync(path.join(copy.outFile, f))));
		if (unloaded.length) {
			console.error(
				`TypeScript didn't load ${unloaded.join(", ")}: install each package in packages-private/scripts/package.json and run pnpm install`,
			);
			ok = false;
		}
	}
	return ok;
};
// The type each type parameter is checked with: its constraint, or a type of its own when it has
// none (as `unknown`, it would take whatever a signature puts in its place). A constraint that names
// an earlier parameter (`filter<S extends T>`) names what that one is given, since the parameter
// itself isn't in scope where the arguments are.
const givenTypes = (parameters: { name: string; constraint?: string | undefined }[]) => {
	const given: string[] = [];
	parameters.forEach((p, j) => {
		let type = p.constraint ?? `Some${j}`;
		parameters.slice(0, j).forEach((earlier, k) => {
			type = type.replace(
				new RegExp(`(?<![\\w$.])${earlier.name.replace(/\$/g, "\\$")}(?![\\w$])`, "g"),
				`(${given[k]})`,
			);
		});
		given.push(type);
	});
	return given;
};

const checkPass = (
	target: Target,
	{ outFile: out }: Copy,
	{ label, checks, parity, probes, originals, config }: Pass,
	loaded: Set<string>,
) => {
	const file = path.join(path.dirname(empty), "check.ts");
	const lines = [
		"export {};",
		...checks.flatMap(({ key, name, text, original }, i) => [
			`// ${key}#${name}`,
			`export declare const branded${i}: ${target.name === "lib" ? text : text.replaceAll(`import("${helpersPlaceholder}")`, `import(${JSON.stringify(path.join(out, target.helpers).replace(/\.d\.ts$/, ".js"))})`)};`,
			`export const original${i}: ${original} = branded${i};`,
		]),
	];
	// And that it keeps every property of upstream's type, at any depth: a type written out
	// (`details: { duration_ms: Milliseconds; … }`) that leaves out an optional property of upstream's
	// still narrows it, but code that reads the property would no longer compile. `Missing` is the
	// properties it lacks, as a path, up to a few levels deep.
	lines.push(
		'type Missing<O, B, Depth extends unknown[] = []> = Depth["length"] extends 6 ? never',
		"\t: 0 extends 1 & O ? never",
		"\t: O extends (...args: never[]) => unknown ? never",
		"\t: O extends object",
		"\t\t? | Exclude<keyof O, keyof NonNullable<B>>",
		"\t\t\t| { [K in keyof O & keyof NonNullable<B>]-?: Missing<O[K], NonNullable<B>[K], [...Depth, K]> extends infer M",
		"\t\t\t\t\t? [M] extends [never] ? never : `${K & (string | number)}.${M & (string | number)}`",
		"\t\t\t\t\t: never; }[keyof O & keyof NonNullable<B>]",
		"\t\t: never;",
	);
	const wholeLine = new Map(
		checks.map(({ key, name, original }, i) => [
			lines.push(
				`export const whole${i}: [Missing<${original}, typeof branded${i}>] extends [never] ? true : Missing<${original}, typeof branded${i}> = true;`,
			),
			`${label}: ${key}${key === name ? "" : `#${name}`}: the brand leaves out properties upstream's type has`,
		]),
	);
	// Each on a line of its own, so an error's line says which property it is about.
	const parityLine = new Map(
		parity.map(({ type, property, text, message }, i) => {
			lines.push(`export const parity${i}: ${text} = (null! as ${type})[${JSON.stringify(property)}];`);
			return [lines.length, message];
		}),
	);
	// The copy types no call wider than upstream does. For each branded API, `like` has upstream's
	// overloads, written out again from upstream's own text in the order TypeScript tries them, and
	// `copy` is the API as the copy declares it. Each is called with every list of arguments either
	// side declares: upstream's overloads' parameters and the branded signatures', whole and with one
	// member of each union at a time. Where both take the call, the copy has to give a type that
	// upstream's result includes; the copy may refuse it, as a branded parameter does a plain value. A branded overload goes before upstream's, so one
	// that took a call from a later, more exact overload of upstream's would give that call a wider
	// type. (TypeScript itself tries an overload with a literal parameter first, in `like` as in the
	// copy, which is what keeps `getContext("2d")` exact under a branded `getContext(id: string)`.)
	type OverloadPart = "expected" | "call" | "fits";
	const overloadLine = new Map<
		number,
		{ key: string; corrects: string | undefined; set: string; part: OverloadPart }
	>();
	const isChecked = (probe: Probe): probe is CheckedProbe => probe.skipped === undefined;
	const list = (items: string[]) => (items.length ? `<${items.join(", ")}>` : "");
	lines.push(...Array.from({ length: 8 }, (_, j) => `interface Some${j} { readonly some${j}: true }`));
	const branded = Map.groupBy(probes.filter(isChecked), (probe) => probe.key);
	[...Map.groupBy(originals.filter(isChecked), (probe) => probe.key)].forEach(([key, overloads], i) => {
		const [first] = overloads;
		if (!first) return;
		const ownerDeclared = first.ownerParameters.map(
			(p) => p.name + (p.constraint ? ` extends ${p.constraint}` : ""),
		);
		const ownerGiven = givenTypes(first.ownerParameters);
		lines.push(`// ${key}`);
		lines.push(`interface Copy${i}${list(ownerDeclared)} { f: ${first.upstream}; }`);
		lines.push(`declare const copy${i}: Copy${i}${list(ownerGiven)}["f"];`);
		lines.push(`interface Like${i}${list(ownerDeclared)} {`);
		const newed = first.construct ? "new " : "";
		for (const overload of overloads) lines.push(`\t${first.construct ? "new" : "f"}${overload.member};`);
		lines.push(`}`, `declare const like${i}: Like${i}${list(ownerGiven)};`);
		let n = 0;
		for (const probe of [...overloads, ...(branded.get(key) ?? [])]) {
			const declared = [...ownerDeclared, ...probe.own.map((p) => p.text)];
			const given = givenTypes([...first.ownerParameters, ...probe.own]);
			for (const set of [probe.parameters, ...probe.split]) {
				const id = `${i}_${n++}`;
				const said = { key, corrects: probe.corrects, set: `(${set.join(", ")})` };
				lines.push(`type Set${id}${list(declared)} = [${set.join(", ")}];`);
				lines.push(`declare const set${id}: Set${id}${list(given)};`);
				overloadLine.set(
					lines.push(`const expected${id} = ${newed}like${i}${newed ? "" : ".f"}(...set${id});`),
					{
						...said,
						part: "expected",
					},
				);
				overloadLine.set(lines.push(`const got${id} = ${newed}copy${i}(...set${id});`), {
					...said,
					part: "call",
				});
				overloadLine.set(lines.push(`export const fits${id}: typeof expected${id} = got${id};`), {
					...said,
					part: "fits",
				});
			}
		}
	});
	// The branded signatures name the copy's helper types, which the copy's own files import.
	const helpers =
		target.name === "types-node" &&
		`import(${JSON.stringify(path.join(out, target.helpers).replace(/\.d\.ts$/, ".js"))})`;
	const text = lines.join("\n");
	fs.writeFileSync(file, helpers ? text.replaceAll(`import("${helpersPlaceholder}")`, helpers) : text);
	const options = {
		...config.options,
		noEmit: true,
		declaration: false,
		emitDeclarationOnly: false,
		// The check declares a type parameter for each one an overload's type could name.
		noUnusedLocals: false,
		noUnusedParameters: false,
	};
	delete options.isolatedDeclarations;
	delete options.rootDir;
	delete options.outDir;
	// Loaded the way an install loads it, which undici-types' `/// <reference types="node" />` needs:
	// the workspace installs the copy as its own @types/node, and each lib package as @typescript/lib-*.
	if (target.name === "lib") options.libReplacement = true;
	else {
		// TypeScript brands its paths too, and a string is neither its brand nor this package's.
		options.typeRoots = [path.join(root, "packages-private/scripts/node_modules/@types") as string as TypeRoot];
		options.types = ["node"];
	}
	options.paths = { [brandsModule]: [path.join(root, brandsFile)] };
	const { program } = createProject([file], options);
	for (const file of program.getSourceFileNames()) loaded.add(fs.realpathSync(file));
	const diagnostics = [
		...program.getProgramDiagnostics(),
		...program.getGlobalDiagnostics(),
		...program.getSyntacticDiagnostics(),
		...program.getSemanticDiagnostics(),
	];
	let ok = diagnostics.length === 0;
	if (diagnostics.length) {
		const report = formatDiagnostics(diagnostics, api).trim();
		// An argument list's lines are the check's own: what they say is said below, by the entry.
		const sets = new Map<
			string,
			{ key: string; corrects: string | undefined; set: string; parts: Map<OverloadPart, string> }
		>();
		const rest = [];
		for (const block of report.split(/\n(?=\S)/)) {
			const [, line, message = ""] = block.match(/check\.ts\((\d+),\d+\): error (TS\d+: [^]*)/) ?? [];
			const found = overloadLine.get(Number(line));
			if (!found) {
				rest.push(block);
				continue;
			}
			const id = `${found.key} ${found.set}`;
			const entry = sets.get(id) ?? { ...found, parts: new Map<OverloadPart, string>() };
			sets.set(id, entry);
			if (!entry.parts.has(found.part)) entry.parts.set(found.part, message.replace(/\s*\n\s*/g, " "));
		}
		ok = rest.length === 0;
		if (rest.length) console.error(rest.join("\n"));
		for (const [line, message] of parityLine) if (report.includes(`check.ts(${line},`)) console.error(message);
		for (const [line, message] of wholeLine) if (report.includes(`check.ts(${line},`)) console.error(message);
		for (const { key, corrects, set, parts } of sets.values()) {
			// A call upstream doesn't take is none it could type better. One the copy doesn't take is
			// what a branded parameter is for: the copies are strict, and checkSignatures fails on a
			// signature that takes what upstream doesn't.
			if (parts.has("expected") || parts.has("call")) continue;
			const fits = parts.get("fits");
			// An entry's `corrects` says why its signatures give what upstream's types don't.
			if (fits === undefined || corrects) continue;
			console.error(
				`${label}: ${key}: called with ${set}, the copy gives a type that upstream's doesn't include: ${fits}`,
			);
			ok = false;
		}
	}
	for (const probe of originals) {
		if (probe.skipped === undefined) continue;
		console.error(`${probe.skipped}, so the copy can't be checked against upstream's ${probe.signature}`);
		ok = false;
	}
	return ok;
};

// Type-checks each branded signature against upstream, which the copy's own check can't: there, the
// signature is the declaration. For a signature `<E extends C>(a: A, b?: B): R` of an API upstream
// types as U, it compiles a call of a U with arguments of type [a: A, b?: B], and assigns an R to
// what the call returns, with each type parameter at its constraint.
type ProbePart = "types" | "call" | "returns" | "split call" | "split returns";
const checkSignatures = (target: Target, copy: Copy) =>
	// Every pass, so each one's differences are reported.
	copy.passes.map((pass) => checkPassSignatures(target, pass)).every(Boolean);
const checkPassSignatures = (target: Target, { label, probes, config }: Pass) => {
	const file = path.join(path.dirname(empty), "signatures.ts");
	const lines = [
		"export {};",
		...Array.from({ length: 8 }, (_, j) => `interface Some${j} { readonly some${j}: true }`),
	];
	// What each line is of: a probe's types, its call, a call with one member of each union, or
	// the assignment of what the signature returns.
	const at = new Map<number, { probe: CheckedProbe; part: ProbePart }>();
	const helpers =
		target.name === "types-node" &&
		JSON.stringify(path.join(root, target.templates, target.helpers).replace(/\.d\.ts$/, ".js"));
	const local = (text: string) =>
		helpers ? text.replaceAll(`import("${helpersPlaceholder}")`, `import(${helpers})`) : text;
	const mark = (probe: CheckedProbe, part: ProbePart, line: string) =>
		at.set(lines.push(local(line)), { probe, part });
	const checked = probes.filter((p): p is CheckedProbe => p.skipped === undefined);
	checked.forEach((probe, i) => {
		const { upstream, ownerParameters, own, parameters, split, returns } = probe;
		const list = (items: string[]) => (items.length ? `<${items.join(", ")}>` : "");
		const ownerDeclared = ownerParameters.map(
			(p: Declaration) => p.name + (p.constraint ? ` extends ${p.constraint}` : ""),
		);
		const all = list([...ownerDeclared, ...own.map((p: Declaration) => p.text)]);
		const some = givenTypes([...ownerParameters, ...own]);
		const ownerGiven = some.slice(0, ownerParameters.length);
		const given = list(some);
		// In an interface, where upstream's type can say `this`.
		mark(probe, "types", `interface Upstream${i}${list(ownerDeclared)} { f: ${upstream}; }`);
		mark(probe, "types", `declare const upstream${i}: Upstream${i}${list(ownerGiven)}["f"];`);
		mark(probe, "types", `type Returns${i}${all} = ${returns};`);
		mark(probe, "types", `type Arguments${i}${all} = [${parameters.join(", ")}];`);
		mark(probe, "types", `declare const arguments${i}: Arguments${i}${given};`);
		// A signature that says what `this` is (Function#call) is called as a method of such a value.
		if (probe.self) mark(probe, "types", `declare const self${i}: (${probe.self}) & { f: typeof upstream${i} };`);
		const callee = probe.construct ? `new upstream${i}` : probe.self ? `self${i}.f` : `upstream${i}`;
		mark(probe, "call", `const result${i} = ${callee}(...arguments${i});`);
		mark(probe, "returns", `export const returns${i}: typeof result${i} = null! as Returns${i}${given};`);
		split.forEach((members, j) => {
			mark(probe, "types", `type Arguments${i}_${j}${all} = [${members.join(", ")}];`);
			mark(probe, "types", `declare const arguments${i}_${j}: Arguments${i}_${j}${given};`);
			mark(probe, "split call", `const result${i}_${j} = ${callee}(...arguments${i}_${j});`);
		});
		if (split.length) {
			const results = split.map((_, j) => `typeof result${i}_${j}`).join(" | ");
			mark(probe, "split returns", `export const returns${i}_: ${results} = null! as Returns${i}${given};`);
		}
	});
	fs.writeFileSync(file, lines.join("\n"));
	const options = {
		...config.options,
		noEmit: true,
		declaration: false,
		emitDeclarationOnly: false,
		noUnusedLocals: false,
		noUnusedParameters: false,
		paths: { [brandsModule]: [path.join(root, brandsFile)] },
	};
	delete options.isolatedDeclarations;
	delete options.rootDir;
	delete options.outDir;
	const { program } = createProject([file], options);
	const diagnostics = [
		...program.getProgramDiagnostics(),
		...program.getGlobalDiagnostics(),
		...program.getSyntacticDiagnostics(),
		...program.getSemanticDiagnostics(),
	];
	const report = diagnostics.length ? formatDiagnostics(diagnostics, api) : "";
	// The first error of each part of each probe.
	const errors = new Map(checked.map((probe) => [probe, new Map<ProbePart, string>()]));
	for (const [, line, message = ""] of report.matchAll(/signatures\.ts\((\d+),\d+\): error (TS\d+: .*)/g)) {
		const found = at.get(Number(line));
		const parts = found && errors.get(found.probe);
		if (found && parts && !parts.has(found.part)) parts.set(found.part, message);
	}
	const said = {
		types: "can't be checked against upstream",
		call: "takes arguments upstream doesn't accept",
		returns: "returns a type upstream's result doesn't include",
	};
	// A probe's difference from upstream, if it has one: its types don't compile, upstream takes
	// its arguments neither whole nor member by member, or what it returns isn't what upstream does.
	const difference = (probe: CheckedProbe): { part: keyof typeof said; message: string } | undefined => {
		const found = errors.get(probe) ?? new Map<ProbePart, string>();
		const types = found.get("types");
		if (types !== undefined) return { part: "types", message: types };
		const call = found.get("call");
		if (call !== undefined && (!probe.split.length || found.has("split call")))
			return { part: "call", message: call };
		const returns = found.get(call === undefined ? "returns" : "split returns");
		return returns === undefined ? undefined : { part: "returns", message: returns };
	};
	let ok = true;
	const differing = new Set<string>();
	for (const probe of checked) {
		const found = difference(probe);
		if (!found) continue;
		differing.add(probe.key);
		// An entry's `corrects` says why its signatures differ from upstream's types on purpose.
		if (probe.corrects && found.part !== "types") continue;
		// The check's own names for the signature's types say nothing to a reader.
		const message = found.message.replace(/Type '(Returns|Arguments)\w+'/, "It");
		console.error(`${label}: ${probe.key}: ${probe.signature} ${said[found.part]}: ${message}`);
		ok = false;
	}
	for (const probe of probes) {
		if (probe.skipped === undefined) continue;
		console.error(`${probe.skipped}, so ${probe.signature} can't be checked against upstream`);
		ok = false;
	}
	for (const key of new Set(checked.filter((p) => p.corrects).map((p) => p.key)))
		if (!differing.has(key)) {
			console.error(`${label}: ${key}: \`corrects\` says its signatures differ from upstream, but they don't`);
			ok = false;
		}
	return ok;
};

// Also after an error that isn't a table entry's, which would otherwise leave both behind.
try {
	await main();
} finally {
	api.close();
	fs.rmSync(path.dirname(empty), { recursive: true, force: true });
}

async function main() {
	let ok = true;
	const results: [Target, Copy][] = [];
	const manifests = workspaceManifests();
	for (const target of targets.filter((t) => !selected.length || selected.includes(t.name))) {
		try {
			results.push([target, await generateCopy(target)]);
		} catch (error) {
			if (!(error instanceof EntryError)) throw error;
			console.error(error.message);
			ok = false;
		}
	}
	// After the copies, which set their versions.
	if (!syncReadmes()) ok = false;
	if (!(await syncDocs())) ok = false;
	if (!(await syncShim())) ok = false;
	// After the copies, which say which need a release-as.
	if (!syncReleaseConfig()) ok = false;
	for (const [target, result] of results) {
		// Against upstream, so it needs no copy written, and --verify runs it too.
		if (flags.check && !checkSignatures(target, result)) ok = false;
		// Only the @types/node copy's package.json and README, and the lib bundle's, are committed.
		if (verifying) {
			// A copy that fails stays as it is, so the stale file is still there to compare.
			if (!verifyCopy(target, result)) {
				ok = false;
				continue;
			}
			if (flags.verify) continue;
		}
		writeCopy(target, result);
		console.log(`wrote ${target.name === "lib" ? `${target.out}/${target.folderPrefix}*` : target.out}`);
		if (flags.check && !checkCopy(target, result)) ok = false;
	}
	// After the copies are written, since pnpm reads their package.json files.
	syncInstall(manifests);
	process.exitCode = ok ? 0 : 1;
}
