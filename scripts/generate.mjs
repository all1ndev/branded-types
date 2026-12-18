// Writes the brand tables in brands/ into copies of upstream's declarations, one per target: the
// @types/node copy in packages/node and the lib copies in packages/lib-*.
//
// For each table entry it finds the original declarations in the target's lib or @types/node and
// rewrites them in place (see generateCopy). It also writes the tables of the brand package's API.md
// and README (see scripts/docs.mjs).
//
// Usage: node scripts/generate.mjs [--check] [--verify | --frozen] [--tables <folder>] [target...]
//   --check    type-check each copy as an install loads it, and each branded signature against
//              upstream
//   --verify   write nothing; fail when a committed file differs from the output (each copy's
//              package.json, the lib packages' READMEs, and the generated tables of the docs)
//   --frozen   the same check, then write each copy that passes it, as `pnpm test` builds: a stale
//              committed file fails instead of being rewritten
//   --tables   a folder to read the tables from instead of brands/, as test/generator.mjs does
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
import { DocsError, generateDocs } from "./docs.mjs";
import { copyVersion, familyReference } from "./versions.mjs";

const root = path.resolve(import.meta.dirname, "..");
// The package name, as the @types/node copy imports the brands.
const brandsModule = "@branded-types/builtins";
const targets = [
	// A copy of @types/node with every node and web brand written in place, published as its own
	// package and installed as an npm alias of @types/node. Built, not committed.
	{
		name: "types-node",
		tables: ["brands/node.mts", "brands/web.mts"],
		// The entries an `only` list gives this name apply.
		only: "node",
		config: "packages/builtins/src/tsconfig.json",
		types: ["node"],
		// Upstream's @types/node, under an alias that names no major: moving to a new one changes
		// only its version in the root package.json.
		from: "node_modules/@types-upstream/node",
		// The copy's hand-written files: its README, and the helper types, which go in the copy's
		// folder, where each copy file imports them by a relative path that resolves however the
		// copy is installed.
		templates: "templates/node",
		helpers: "branded.d.ts",
		out: "packages/node",
		packageName: "@branded-types/node",
	},
	// Copies of TypeScript's lib files with every ES, DOM and web brand written in place, one package
	// per lib that has a brand, installed as npm aliases of @typescript/lib-*. Built, not committed.
	{
		name: "lib",
		tables: ["brands/es2024.mts", "brands/es2025.mts", "brands/esnext.mts", "brands/dom.mts", "brands/web.mts"],
		only: "lib",
		config: "packages/builtins/src/tsconfig.json",
		// Every lib a table brands, and no @types/node; the copy comes from the lib folder of the
		// installed TypeScript.
		lib: ["esnext", "dom"],
		types: [],
		// Each package goes in packages/lib-<lib>, with a copy of this README.
		out: "packages",
		folderPrefix: "lib-",
		packagePrefix: "@branded-types/lib-",
		readme: "templates/lib-copies/README.md",
		// The lib files mark what the runtime makes read-only (@types/node mostly doesn't), so a
		// property brand must land on a `readonly` property or a getter.
		readonlyProperties: true,
		// One package that depends on every lib package under its @typescript/lib-* name, for a package
		// manager that hoists them where TypeScript looks.
		bundle: { folder: "lib", packageName: "@branded-types/lib", readme: "templates/lib/README.md" },
	},
];
const brandsFile = "packages/builtins/src/index.ts";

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
// A table, by its name in a target's list: from brands/, or from the folder --tables names.
const loadTable = (file) =>
	import(path.resolve(flags.tables ?? path.join(root, path.dirname(file)), path.basename(file)));
const unknown = selected.filter((name) => !targets.some((t) => t.name === name));
if (unknown.length) {
	console.error(`unknown target ${unknown.join(", ")}: the targets are ${targets.map((t) => t.name).join(", ")}`);
	process.exit(1);
}
// Both compare the committed files with the output before anything is written.
const verifying = flags.verify || flags.frozen;

class EntryError extends Error {}
// Typed as never returning, so that what follows a call knows what the call ruled out.
/** @type {(key: string, target: string, message: string) => never} */
const fail = (key, target, message) => {
	throw new EntryError(`${target}: ${key}: ${message}`);
};

const api = new API({ cwd: root });
// A program needs a root file to load anything, so one that only wants the lib and @types/node gets
// an empty one. It also serves as the location for looking up globals.
/** @type {string} */
const empty = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "generate-")), "empty.ts");
fs.writeFileSync(empty, "");
const createProject = (rootFiles, options) => {
	const project = api
		.createSnapshot({ createPrograms: [{ rootFiles: [empty, ...rootFiles], compilerOptions: options }] })
		.getProjects()[0];
	const scope = project?.program.getSourceFile(empty);
	if (!project || !scope) throw new Error("TypeScript made no program of the root file");
	return { program: project.program, checker: project.checker, scope };
};
const declarationsOf = (symbol) => symbol.declarations.map((handle) => handle.resolve());

const parse = (text) => api.createSourceFile("x.ts", text).sourceFile;
const print = (node) => api.printer.printNode(node).replace(/\s+/g, " ");
const withoutComments = (text) => text.replace(/\/\*[^]*?\*\/|\/\/[^\n]*/g, "");
// A table's signature, parsed as the declaration of a function `f` with it.
const functionOf = (signature) => {
	const [declaration] = parse(`declare function f${signature};`).statements;
	if (!declaration || !is.isFunctionDeclaration(declaration)) throw new Error(`${signature} is not a signature`);
	return declaration;
};
// What decides whether a signature restates another: its type parameters and parameters.
const parametersKey = (signature) => {
	const decl = functionOf(withoutComments(signature));
	return [...(decl.typeParameters ?? []), ...decl.parameters].map(print).join(", ");
};

const exportedNames = (file) => {
	const source = parse(fs.readFileSync(path.join(root, file), "utf8"));
	const names = new Set();
	for (const statement of source.statements) {
		if (is.isExportDeclaration(statement) && statement.exportClause && is.isNamedExports(statement.exportClause))
			for (const element of statement.exportClause.elements) names.add(element.name.text);
		else {
			// Whatever kind of declaration it is, when it has a name and is exported.
			const { modifiers, name } = /** @type {{ modifiers?: { kind: number }[], name?: { text: string } }} */ (
				statement
			);
			if (name && modifiers?.some((m) => m.kind === SyntaxKind.ExportKeyword)) names.add(name.text);
		}
	}
	return names;
};

const loadConfig = (file) => api.parseConfigFile(path.join(root, file));

// Root identifiers of every type reference in a node, which are the names it needs in scope.
const referencedNames = (node) => {
	const names = [];
	const visit = (n) => {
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
const isLocalTypeParameter = (id) => {
	for (let n = id.parent; n; n = n.parent) {
		if (n.typeParameters?.some((p) => p.name.text === id.text)) return true;
		if (is.isMappedTypeNode(n) && n.typeParameter.name.text === id.text) return true;
		if (is.isConditionalTypeNode(n)) {
			let found = false;
			const visit = (c) => {
				if (is.isInferTypeNode(c) && c.typeParameter.name.text === id.text) found = true;
				else c.forEachChild(visit);
			};
			visit(n.extendsType);
			if (found) return true;
		}
	}
	return false;
};

const isExportEquals = (namespace) =>
	is.isModuleBlock(namespace.parent) &&
	namespace.parent.statements.some(
		(s) =>
			is.isExportAssignment(s) &&
			s.isExportEquals &&
			is.isIdentifier(s.expression) &&
			s.expression.text === namespace.name.text,
	);

// Where a declaration sits: its ambient module ("fs", "node:fs") or "global", and the namespaces
// around it, outermost first.
const placeOf = (node) => {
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
const ambientModule = (checker, name) => {
	const symbol = checker.getAmbientModules().find((m) => m.name === `"${name}"`);
	return symbol && checker.getMergedSymbol(symbol);
};

const isSignature = (node) =>
	is.isFunctionDeclaration(node) ||
	is.isMethodSignatureDeclaration(node) ||
	is.isMethodDeclaration(node) ||
	is.isCallSignatureDeclaration(node);

// A signature's text after its name, with type names swapped and `this: never` added on request.
const signatureText = (decl, { swap = {}, thisNever = false } = {}) => {
	const text = (node) => {
		if (!node) return "";
		const source = node.getSourceFile();
		const start = node.getStart(source);
		const edits = referencedNames(node)
			.filter((id) => Object.hasOwn(swap, id.text) && is.isTypeReferenceNode(id.parent))
			.map((id) => [id.getStart(source) - start, id.end - start, swap[id.text]])
			.sort((a, b) => b[0] - a[0]);
		let result = node.getText(source);
		for (const [from, to, replacement] of edits) result = result.slice(0, from) + replacement + result.slice(to);
		// Upstream's line breaks, collapsed so a signature is one line.
		return result.replace(/\s*\n\s*/g, " ");
	};
	const typeParameters = decl.typeParameters ? `<${decl.typeParameters.map(text).join(", ")}>` : "";
	const parameters = decl.parameters.map(text);
	if (thisNever) parameters.unshift("this: never");
	return `${typeParameters}(${parameters.join(", ")}): ${text(decl.type)}`;
};

const isUndefined = (n) =>
	n.kind === SyntaxKind.UndefinedKeyword ||
	(is.isLiteralTypeNode(n) && n.literal.kind === SyntaxKind.UndefinedKeyword);
// Whether every member of a return type is one of the swapped types or undefined.
const returnsOnly = (type, swap) => {
	const members = is.isUnionTypeNode(type) ? type.types : [type];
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
const locate = ({ checker, scope }, key, target, ours, { type: wantType = false } = {}) => {
	const resolve = (symbol) =>
		symbol && symbol.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
	const pick = (declarations) => (declarations ?? []).filter((d) => ours(d.getSourceFile()));
	const isValue = (symbol) => symbol.flags & (SymbolFlags.Variable | SymbolFlags.Property);
	const isNamespace = (symbol) =>
		ambientModuleSymbols.has(symbol) ||
		(symbol.flags & (SymbolFlags.ValueModule | SymbolFlags.NamespaceModule) && !isValue(symbol));
	const isType = (symbol) => symbol.flags & (SymbolFlags.Interface | SymbolFlags.Class);
	const exportOf = (symbol, name) =>
		resolve(
			ambientModuleSymbols.has(symbol)
				? checker.getExportsOfModule(symbol).find((s) => s.name === name)
				: symbol.getExports().get(name),
		);
	const ambientModuleSymbols = new Set();
	const exportEquals = (module) => {
		for (const decl of declarationsOf(module)) {
			const assignment = decl.body?.statements?.find((s) => is.isExportAssignment(s) && s.isExportEquals);
			if (assignment) return resolve(checker.getSymbolAtLocation(assignment.expression));
		}
	};
	const global = (name, meaning) => checker.getSymbolsInScope(scope, meaning).find((s) => s.name === name);
	// The interface or class a constant or property is declared with.
	const typeOf = (symbol) => {
		const typeNode = declarationsOf(symbol).find((d) => d.type && !isSignature(d))?.type;
		if (!typeNode || !is.isTypeReferenceNode(typeNode))
			fail(key, target, `${symbol.name} has an anonymous type, which a key can't name`);
		const type = resolve(checker.getSymbolAtLocation(typeNode.typeName));
		if (!isType(type)) fail(key, target, `${symbol.name}'s type is not an interface`);
		return type;
	};
	// A member the type declares or inherits, like the global URL's toString from the "url" module's
	// URL class in @types/node. A computed name like "[Symbol.iterator]" is found by its text.
	const memberOf = (type, name) => {
		const declared = checker.getDeclaredTypeOfSymbol(type);
		const member = name.startsWith("[")
			? checker
					.getPropertiesOfType(declared)
					.find((p) => declarationsOf(p).some((d) => d.name?.getText() === name))
			: checker.getPropertyOfType(declared, name);
		return member ?? fail(key, target, `${type.name} has no member named ${name}`);
	};
	// `symbol` is what code calls: the method or function, or for a constant its interface.
	const method = (type, name) => {
		const symbol = memberOf(type, name);
		const declarations = pick(declarationsOf(symbol)).filter(isSignature);
		return { kind: "method", interface: type, name, declarations, symbol };
	};
	const call = (type) => {
		const declarations = pick(declarationsOf(type)).flatMap((d) => d.members.filter(is.isCallSignatureDeclaration));
		return { kind: "call", interface: type, name: type.name, declarations, symbol: type };
	};

	const [path, instanceMember] = key.split("#");
	const asType = wantType || instanceMember !== undefined;
	const segments = path.split(".");
	// Keys start at a module when one has the name; "globalThis." starts at the global instead, for a
	// global like `process` that is also a module.
	const fromGlobal = segments[0] === "globalThis" && segments.length > 1;
	if (fromGlobal) segments.shift();
	const first = segments.shift();
	let current = fromGlobal ? undefined : (ambientModule(checker, first) ?? ambientModule(checker, `node:${first}`));
	if (current) ambientModuleSymbols.add(current);
	else current = global(first, asType ? SymbolFlags.Type | SymbolFlags.Namespace : SymbolFlags.Value);
	if (!current) fail(key, target, `no module or global named ${first}`);

	if (asType) {
		for (const segment of segments) {
			current = exportOf(current, segment);
			if (!current) fail(key, target, `no type named ${path}`);
		}
		if (!isType(current)) fail(key, target, `${path} is not an interface or class`);
		return wantType ? { kind: "type", interface: current } : method(current, instanceMember);
	}
	let owner;
	for (const segment of segments) {
		if (isNamespace(current)) {
			owner = undefined;
			const next = exportOf(current, segment);
			// A module that exports a constant with `export =`, like "path" in @types/node 22 and 24,
			// whose members are its type's.
			const exported = !next && ambientModuleSymbols.has(current) && exportEquals(current);
			if (exported && isValue(exported)) {
				owner = typeOf(exported);
				current = memberOf(owner, segment);
			} else current = next ?? fail(key, target, `no export named ${segment}`);
		} else {
			owner = typeOf(current);
			current = memberOf(owner, segment);
		}
	}
	if (current.flags & SymbolFlags.Function && !owner)
		return {
			kind: "function",
			name: current.name,
			declarations: pick(declarationsOf(current)).filter(isSignature),
			symbol: current,
		};
	if (current.flags & SymbolFlags.Method && owner) return method(owner, current.name);
	// A module that exports an object with `export =`, like "path" in @types/node 22 (a PlatformPath).
	if (current.flags & SymbolFlags.Method) {
		const parent = declarationsOf(current)[0].parent;
		return method(resolve(checker.getSymbolAtLocation(parent.name)), current.name);
	}
	if (isValue(current)) return call(typeOf(current));
	return fail(key, target, "is not a function, method or constant");
};

// Copies a target's @types/node or lib files with every table entry written in place:
// - `constant`: a global constant's declared type is replaced.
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
const generateCopy = async (target) => {
	const loaded = loadConfig(target.config);
	const config = {
		...loaded,
		options: {
			...loaded.options,
			...(target.lib && { lib: target.lib.map((l) => `lib.${l}.d.ts`) }),
			...(target.types && { types: target.types }),
		},
	};
	const project = createProject([], config.options);
	const { checker, scope, program } = project;
	const from = target.from ? fs.realpathSync(path.join(root, target.from)) : libFolder(program);
	const ours = (node) => !path.relative(from, fs.realpathSync(node.getSourceFile().fileName)).startsWith("..");
	const sameNode = (a, b) => a.getSourceFile().fileName === b.getSourceFile().fileName && a.pos === b.pos;
	const globalTypes = new Set(
		checker.getSymbolsInScope(scope, SymbolFlags.Type | SymbolFlags.Namespace).map((s) => s.name),
	);
	// Where a name the tables write comes from: the brands, or the helpers, whose specifier depends on
	// the file it lands in, so it's written as a placeholder until then.
	const modules = new Map();
	for (const name of exportedNames(brandsFile)) modules.set(name, brandsModule);
	if (target.helpers)
		for (const name of exportedNames(path.join(target.templates, target.helpers)))
			modules.set(name, helpersPlaceholder);

	// Table text with each brand and helper qualified by the module that exports it, and a prelude
	// alias replaced by its type. Every other name means what it means where upstream declares the
	// API (`origin`, else `at`); text that lands elsewhere (`at`) names it by its module when it means
	// something else there, as the global TextDecoder's decode names util's TextDecodeOptions.
	let preludes = new Map();
	const resolveSymbol = (symbol) =>
		symbol && symbol.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
	const applyEdits = (text, edits) => {
		for (const [start, end, replacement] of edits.sort((a, b) => b[0] - a[0]))
			text = text.slice(0, start) + replacement + text.slice(end);
		return text;
	};
	// A prelude alias's type with its type arguments in place of its type parameters, as
	// `Unbranded<T>` in an Array method becomes the conditional type on that T.
	const instantiate = ({ parameters, type }, args) => {
		if (!parameters.length) return type;
		const wrap = (t) => `type X<${parameters.join(", ")}> = ${t};`;
		const [before = ""] = wrap("\0").split("\0");
		const source = parse(wrap(type));
		const edits = referencedNames(source)
			.filter(
				(id) => parameters.includes(id.text) && is.isTypeReferenceNode(id.parent) && !id.parent.typeArguments,
			)
			.map((id) => {
				const arg = args[parameters.indexOf(id.text)];
				const start = id.getStart(source) - before.length;
				return [start, id.end - before.length, /^([\w$.]+|"[^"]*")$/.test(arg) ? arg : `(${arg})`];
			});
		return applyEdits(type, edits);
	};
	// Replaces each prelude alias, its type arguments already qualified, by its qualified type.
	const expandPreludes = (key, text, wrap) => {
		const [before = ""] = wrap("\0").split("\0");
		const source = parse(wrap(text));
		const edits = [];
		let covered = 0;
		for (const id of referencedNames(source)) {
			const reference = id.parent;
			if (!preludes.has(id.text) || isLocalTypeParameter(id) || !is.isTypeReferenceNode(reference)) continue;
			if (reference.getStart(source) < covered) continue;
			const alias = preludes.get(id.text);
			const args = (reference.typeArguments ?? []).map((a) => a.getText(source));
			if (args.length !== alias.parameters.length)
				fail(key, target.name, `${id.text} takes ${alias.parameters.length} type arguments`);
			const start = reference.getStart(source) - before.length;
			edits.push([start, reference.end - before.length, `(${instantiate(alias, args)})`]);
			covered = reference.end;
		}
		// An argument can name another alias.
		return edits.length ? expandPreludes(key, applyEdits(text, edits), wrap) : text;
	};
	/**
	 * @param {string} key
	 * @param {string} text
	 * @param {{ at?: any, origin?: any, wrap?: (text: string) => string }} [where]
	 */
	const qualify = (key, text, { at, origin = at, wrap = (t) => `type T = ${t};` } = {}) => {
		const [before = ""] = wrap("\0").split("\0");
		const source = parse(wrap(text));
		const edits = [];
		for (const id of referencedNames(source)) {
			const name = id.text;
			if (isLocalTypeParameter(id)) continue;
			const start = id.getStart(source) - before.length;
			if (modules.has(name)) edits.push([start, start, `import("${modules.get(name)}").`]);
			// Expanded once its arguments are qualified.
			else if (preludes.has(name)) continue;
			else {
				const resolveAt = (node) =>
					node &&
					resolveSymbol(checker.resolveName(name, SymbolFlags.Type | SymbolFlags.Namespace, node, false));
				const meant = resolveAt(origin);
				if (!meant) {
					if (!globalTypes.has(name)) fail(key, target.name, `unknown name ${name}`);
					continue;
				}
				const here = origin === at ? meant : resolveAt(at);
				const declaration = declarationsOf(meant)[0];
				if (here && sameNode(declarationsOf(here)[0], declaration)) continue;
				// Named from outside: by its module, and by the namespaces around it, as `CpuUsage` inside
				// `NodeJS` is `NodeJS.CpuUsage` anywhere else.
				const { block, namespaces } = placeOf(declaration);
				const module = block !== "global" && ambientModule(checker, block);
				const exported =
					module && checker.getExportsOfModule(module).some((e) => e.name === (namespaces[0] ?? name));
				if (block === "global" ? !namespaces.length : !exported)
					fail(key, target.name, `${name} is private to "${block}"`);
				edits.push([start, start, [...(module ? [`import("${block}")`] : []), ...namespaces, ""].join(".")]);
			}
		}
		return expandPreludes(key, applyEdits(text, edits), wrap);
	};

	// Edits per upstream file, and members to add per interface declaration.
	const edits = new Map();
	// What each entry writes, for the snapshot: the text an edit takes out of upstream's file and the
	// text it puts in, after a `label` when the text alone wouldn't say what it is of.
	const emitted = [];
	let entryKey;
	/**
	 * @param {any} node
	 * @param {{ start: number, end: number, text: string, label?: string, record?: boolean }} change
	 */
	const addEdit = (node, { label = "", record = true, ...edit }) => {
		const source = node.getSourceFile();
		(edits.get(source.fileName) ?? edits.set(source.fileName, []).get(source.fileName)).push(edit);
		if (entryKey === undefined || !record) return;
		const removed = source.text.slice(edit.start, edit.end);
		emitted.push({ key: entryKey, file: source.fileName, label, removed, inserted: edit.text });
	};
	const lineIndent = (node) => {
		const text = node.getSourceFile().text;
		const lineStart = text.lastIndexOf("\n", node.getStart(node.getSourceFile())) + 1;
		return text.slice(lineStart).match(/^[ \t]*/)[0];
	};
	const additions = [];
	const checks = [];
	// What --check asks of each branded signature, against upstream: that upstream accepts every call
	// the signature accepts, and that the signature returns a type upstream's result includes. So a
	// signature written from memory can't take an argument upstream doesn't, nor return a brand for
	// what upstream types as something else.
	const probes = [];
	const typeText = (type) =>
		checker.typeToString(type, undefined, TypeFormatFlags.UseFullyQualifiedType | TypeFormatFlags.NoTruncation);
	const addProbe = (key, entry, signature, site, origin) => {
		// The type parameters of the API's type, which upstream's type and the signature both name.
		const owner = site.interface && declarationsOf(site.interface).find((d) => d.typeParameters?.length);
		const names = (owner?.typeParameters ?? []).map((p) => p.name.text);
		const inOwner = (t) => `type X<${names.join(", ")}> = ${t};`;
		const text = (node) => node.getText().replace(/\s*\n\s*/g, " ");
		let ownerParameters, qualified;
		try {
			ownerParameters = (owner?.typeParameters ?? []).map((p) => ({
				name: p.name.text,
				constraint:
					p.constraint && qualify(key, text(p.constraint), { at: scope, origin: owner, wrap: inOwner }),
			}));
			qualified = qualify(key, signature, {
				at: scope,
				origin,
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
		const ownerType = () => typeText(checker.getDeclaredTypeOfSymbol(site.interface));
		const member = site.name.startsWith("[") ? `typeof ${site.name.slice(1, -1)}` : JSON.stringify(site.name);
		const { block, namespaces } = placeOf(origin);
		const upstream = {
			method: () => `(${ownerType()})[${member}]`,
			call: ownerType,
			function: () =>
				`typeof ${[...(block === "global" ? [] : [`import("${block}")`]), ...namespaces, site.name].join(".")}`,
		}[site.kind]();
		// A type predicate is checked as what a call gives: a boolean, or nothing for an assertion.
		if (!declaration.type) return fail(key, target.name, `${signature} returns no type`);
		const returned = text(declaration.type);
		const predicate = returned.match(/^(asserts\s+)?[\w$]+(\s+is\s|$)/);
		// Each parameter as a tuple element, and the members of a parameter that is a union: upstream
		// may take each in an overload of its own, as Temporal.Duration#total takes a unit or options.
		const parameters = declaration.parameters
			.filter((p) => p.name.getText() !== "this")
			.map((p) => {
				if (!p.type) return fail(key, target.name, `${signature} has a parameter without a type`);
				let type = p.type;
				while (is.isParenthesizedTypeNode(type)) type = type.type;
				const members = is.isUnionTypeNode(type) && !p.dotDotDotToken ? type.types.map(text) : [text(p.type)];
				const element = (t) => (p.dotDotDotToken ? `...${t}` : p.questionToken ? `(${t})?` : t);
				return { whole: element(text(p.type)), members: members.map(element) };
			});
		const combinations = parameters.reduce(
			(all, p) => all.flatMap((list) => p.members.map((m) => [...list, m])),
			/** @type {string[][]} */ ([[]]),
		);
		probes.push({
			key,
			signature,
			corrects: entry.corrects,
			upstream,
			// A parameter of the signature hides one of the type with its name.
			ownerParameters: ownerParameters.filter((p) => !own.some((o) => o.name === p.name)),
			own,
			parameters: parameters.map((p) => p.whole),
			// Tried when upstream doesn't take the unions whole.
			split: combinations.length > 1 && combinations.length <= 32 ? combinations : [],
			returns: predicate ? (predicate[1] ? "void" : "boolean") : returned,
		});
	};

	// The properties this copy's tables brand or leave plain with a reason, by the name of their type.
	const settledProperties = new Map();
	const written = new Map();

	const brandProperties = (key, entry) => {
		const site = locate(project, key, target.name, () => true, { type: true });
		const own = declarationsOf(site.interface).filter(
			(d) => (is.isInterfaceDeclaration(d) || is.isClassDeclaration(d)) && ours(d),
		);
		if (!own.length) fail(key, target.name, `${target.from} doesn't declare ${site.interface.name}`);
		const declared = checker.getDeclaredTypeOfSymbol(site.interface);
		const settled = settledProperties.get(site.interface.name) ?? new Set();
		settledProperties.set(site.interface.name, settled);
		for (const name of [...Object.keys(entry.properties), ...Object.keys(entry.plain ?? {})]) settled.add(name);
		// A type another copy declares too (the DOM lib's Blob and node:buffer's) carries the same
		// brands in both, or one's objects stop fitting the other's type. A property left plain here
		// says why in `plain`.
		const elsewhere = new Set();
		for (const twin of twins.get(site.interface.name) ?? [])
			for (const [name, branded] of Object.entries(twin.properties)) {
				if (!checker.getPropertyOfType(declared, name)) continue;
				elsewhere.add(name);
				const here = entry.properties[name];
				if (here === branded || (here === undefined && entry.plain?.[name])) continue;
				fail(
					key,
					target.name,
					here === undefined
						? `${twin.table} brands ${twin.key}#${name} as ${branded}: brand it here too, or say why not in \`plain\``
						: `brands ${name} as ${here}, but ${twin.table} brands ${twin.key}#${name} as ${branded}`,
				);
			}
		for (const name of Object.keys(entry.plain ?? {})) {
			if (name in entry.properties) fail(key, target.name, `${name} is both branded and in \`plain\``);
			if (!elsewhere.has(name)) fail(key, target.name, `\`plain\` lists ${name}, which no other table brands`);
		}
		for (const [name, branded] of Object.entries(entry.properties)) {
			const property =
				checker.getPropertyOfType(declared, name) ??
				fail(key, target.name, `${site.interface.name} has no property named ${name}`);
			const declarations = declarationsOf(property);
			// A getter without a setter is a read-only property; its return type is the one to replace.
			if (
				!declarations.every(
					(d) =>
						is.isPropertySignatureDeclaration(d) ||
						is.isPropertyDeclaration(d) ||
						is.isGetAccessorDeclaration(d),
				) ||
				(declarations.some(is.isGetAccessorDeclaration) &&
					declarations.some((d) => !is.isGetAccessorDeclaration(d)))
			)
				fail(key, target.name, `${name} is not a property or a getter without a setter`);
			if (!declarations.every(ours)) fail(key, target.name, `${name} is declared outside ${target.from}`);
			const isReadonly = (d) =>
				is.isGetAccessorDeclaration(d) || d.modifiers?.some((m) => m.kind === SyntaxKind.ReadonlyKeyword);
			if (target.readonlyProperties && !declarations.every(isReadonly))
				fail(key, target.name, `${name} is writable: brand only read-only properties`);
			const text = qualify(key, branded);
			// Fully qualified, so a type the module keeps to itself (http2's Settings) still resolves.
			const original = checker.typeToString(
				checker.getTypeOfSymbol(property),
				undefined,
				TypeFormatFlags.UseFullyQualifiedType | TypeFormatFlags.NoTruncation,
			);
			checks.push({ key, name, text, original });
			const declaredHere = declarations.filter((d) => own.some((o) => sameNode(o, d.parent)));
			for (const d of declaredHere) {
				if (!d.type) fail(key, target.name, `${name} has no declared type`);
				addEdit(d, { start: d.type.getStart(d.getSourceFile()), end: d.type.end, text, label: `${name}: ` });
			}
			if (declaredHere.length) continue;
			// Inherited: redeclare it in the type's first interface (or class) declaration.
			const home = own.find(is.isInterfaceDeclaration) ?? own[0];
			const [base] = declarations;
			const source = base.getSourceFile();
			const docs = source.text.slice(base.pos, base.getStart(source)).match(/\/\*\*[^]*?\*\//g);
			const readonly =
				is.isGetAccessorDeclaration(base) || base.modifiers?.some((m) => m.kind === SyntaxKind.ReadonlyKeyword)
					? "readonly "
					: "";
			const optional = base.questionToken ? "?" : "";
			let addition = additions.find((a) => sameNode(a.home, home));
			if (!addition) additions.push((addition = { home, members: [] }));
			addition.members.push({ key, doc: docs?.at(-1), text: `${readonly}${name}${optional}: ${text};` });
		}
	};

	// A global constant, like `NaN`: its declared type is replaced.
	const brandConstant = (key, entry) => {
		const symbol = checker.getSymbolsInScope(scope, SymbolFlags.Variable).find((s) => s.name === key);
		if (!symbol) fail(key, target.name, "is not a global constant");
		const declarations = declarationsOf(symbol).filter(is.isVariableDeclaration);
		if (!declarations.length || !declarations.every(ours))
			fail(key, target.name, `is not a variable declared in ${target.from ?? "the lib"}`);
		const text = qualify(key, entry.constant);
		const original = checker.typeToString(
			checker.getTypeOfSymbol(symbol),
			undefined,
			TypeFormatFlags.UseFullyQualifiedType | TypeFormatFlags.NoTruncation,
		);
		checks.push({ key, name: key, text, original });
		for (const d of declarations) {
			if (!d.type) fail(key, target.name, "has no declared type");
			addEdit(d, { start: d.type.getStart(d.getSourceFile()), end: d.type.end, text, label: `${key}: ` });
		}
	};

	const brandSignatures = (key, entry) => {
		const site = locate(project, key, target.name, () => true);
		const originals = site.declarations;
		if (!originals.length) fail(key, target.name, "has no original declaration");
		// A method the key's type inherits, like the global URL's toString from Object or the global
		// TextDecoder's decode from util's, is added to that type's own interface. The DOM
		// lib declares some of these types too, and its plain members must still match their base.
		const inherited =
			site.kind === "method" &&
			!originals.some((d) => declarationsOf(site.interface).some((o) => sameNode(o, d.parent)));
		if (!inherited && !originals.every(ours)) fail(key, target.name, `is declared outside ${target.from}`);
		// Two keys typed by one interface, like statSync and lstatSync with StatSyncFn.
		const where = (d) => `${d.getSourceFile().fileName}:${d.pos}`;
		const id = [...(inherited ? [where(declarationsOf(site.interface)[0])] : []), ...originals.map(where)].join();
		const { comment: _, only: __, ...brands } = entry;
		if (written.has(id)) {
			if (JSON.stringify(written.get(id).brands) !== JSON.stringify(brands))
				fail(key, target.name, `brands ${site.name} differently than ${written.get(id).key}`);
			return;
		}
		written.set(id, { key, brands });
		const at = originals[0];

		if ("returns" in entry) {
			const kept = originals.filter((d) => d.type && returnsOnly(d.type, entry.returns));
			if (!kept.length)
				fail(key, target.name, `no overload returns only ${Object.keys(entry.returns).join(", ")}`);
			const swap = Object.fromEntries(
				Object.entries(entry.returns).map(([name, branded]) => [name, qualify(key, branded, { at })]),
			);
			for (const d of kept) {
				const source = d.getSourceFile();
				// The snapshot has the overload before and after, since a swapped name alone says little.
				const name = d.name?.getText(source) ?? "";
				const [removed, inserted] = [{}, { swap }].map((options) => `${name}${signatureText(d, options)};`);
				emitted.push({ key, file: source.fileName, label: "", removed, inserted });
				for (const node of [...(d.typeParameters ?? []), ...d.parameters, d.type])
					for (const ref of referencedNames(node))
						if (Object.hasOwn(swap, ref.text) && is.isTypeReferenceNode(ref.parent))
							addEdit(d, {
								start: ref.getStart(source),
								end: ref.end,
								text: swap[ref.text],
								record: false,
							});
			}
			return;
		}

		for (const signature of entry.signatures) addProbe(key, entry, signature, site, originals[0]);
		const wrap = (t) => `declare function f${t};`;
		if (inherited) {
			if (!("signatures" in entry)) fail(key, target.name, "inherits the method; list its signatures");
			const own = declarationsOf(site.interface).filter((d) => is.isInterfaceDeclaration(d) && ours(d));
			if (!own.length) fail(key, target.name, `${target.from} doesn't declare ${site.interface.name}`);
			const last = originals.at(-1);
			const listed = [...entry.signatures];
			if (parametersKey(listed.at(-1)) !== parametersKey(signatureText(last)))
				listed.push(signatureText(last, { thisNever: originals.length > 1 }));
			let addition = additions.find((a) => sameNode(a.home, own[0]));
			if (!addition) additions.push((addition = { home: own[0], members: [] }));
			for (const line of listed)
				addition.members.push({
					key,
					text: `${site.name}${qualify(key, line, { at: own[0], origin: originals[0], wrap })};`,
				});
			return;
		}
		const branded = entry.signatures;
		const keyOf = new Map(branded.map((s) => [parametersKey(s), s]));
		const dropped = originals.filter((d) => keyOf.has(parametersKey(signatureText(d))));
		const kept = originals.filter((d) => !dropped.includes(d));
		const lastKey = parametersKey(signatureText(originals.at(-1)));

		// With `inPlace`, a branded overload that replaces an original in another file, like es2020's
		// merged into an interface es5 declares, goes there: it can name a type only that lib declares
		// (LocalesArgument), and a later lib's overloads come first in the merged interface.
		const declareAt = (node, s) => {
			const source = node.getSourceFile();
			const name = site.kind === "call" ? "" : node.name.getText(source);
			const prefix =
				site.kind === "call" ? "" : source.text.slice(node.getStart(source), node.name.getStart(source));
			return `${prefix}${name}${qualify(key, s, { at: node, wrap })};`;
		};
		const elsewhere = new Map(
			dropped
				.filter((d) => entry.inPlace && d.getSourceFile() !== at.getSourceFile())
				.map((d) => [parametersKey(signatureText(d)), d]),
		);
		const declare = (s) => declareAt(at, s);
		const source = at.getSourceFile();
		const indent = lineIndent(at);
		const block = branded
			.filter((s) => !elsewhere.has(parametersKey(s)))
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
			addEdit(d, { start: d.getStart(d.getSourceFile()), end: d.end, text: declareAt(d, keyOf.get(k)) });
		for (const d of dropped)
			if (d !== at && !elsewhere.has(parametersKey(signatureText(d))))
				addEdit(d, { start: d.pos, end: d.end, text: "" });
		// Keep upstream's last signature last, or its branded replacement, unless it was replaced in place.
		if (
			keyOf.has(lastKey) &&
			!elsewhere.has(lastKey) &&
			(kept.length || parametersKey(branded.at(-1)) !== lastKey)
		) {
			const after = kept.at(-1) ?? at;
			addEdit(after, {
				start: after.end,
				end: after.end,
				text: `\n${lineIndent(after)}${declare(keyOf.get(lastKey))}`,
			});
		}
	};

	// The property entries of the tables this copy doesn't read, by the name of the type each brands.
	const twins = new Map();
	for (const other of targets)
		for (const tableFile of other.tables.filter((t) => !target.tables.includes(t))) {
			const { default: table } = await loadTable(tableFile);
			for (const [key, value] of Object.entries(table))
				for (const entry of [value].flat()) {
					if (!("properties" in entry) || (entry.only && !entry.only.includes(other.only))) continue;
					const name = key.split(".").at(-1);
					const list = twins.get(name) ?? twins.set(name, []).get(name);
					if (!list.some((t) => t.key === key && t.table === tableFile))
						list.push({ key, table: tableFile, properties: entry.properties });
				}
		}

	// A key in two of a copy's tables would be written once, with nothing saying which entry won.
	const tableOf = new Map();
	// Every entry that fails is reported, not only the first: a table can have more than one mistake,
	// and each run costs a program.
	const failures = [];
	const attempt = (run) => {
		try {
			run();
		} catch (error) {
			if (!(error instanceof EntryError)) throw error;
			failures.push(error.message);
		}
	};
	for (const tableFile of target.tables) {
		const { default: table, prelude = "" } = await loadTable(tableFile);
		for (const key of Object.keys(table))
			attempt(() => {
				if (tableOf.has(key)) fail(key, target.name, `is in both ${tableOf.get(key)} and ${tableFile}`);
				tableOf.set(key, tableFile);
			});
		// Prelude aliases, like `type BrandedUUID = UUID` for text inside "node:crypto", are written
		// out as their types.
		preludes = new Map();
		for (const statement of parse(prelude).statements)
			if (is.isTypeAliasDeclaration(statement)) {
				const parameters = statement.typeParameters?.map((p) => p.name.text) ?? [];
				const wrap = parameters.length ? (t) => `type X<${parameters.join(", ")}> = ${t};` : undefined;
				const text = statement.type.getText().replace(/\s*\n\s*/g, " ");
				const type = qualify("prelude", text, wrap ? { wrap } : {});
				preludes.set(statement.name.text, { parameters, type });
			}
		for (const [key, value] of Object.entries(table))
			attempt(() => {
				const variants = [value].flat().filter((e) => !e.only || e.only.includes(target.only));
				if (variants.length > 1) fail(key, target.name, "has more than one entry for this target");
				const [entry] = variants;
				if (!entry) return;
				entryKey = key;
				if ("properties" in entry) brandProperties(key, entry);
				else if ("constant" in entry) brandConstant(key, entry);
				else brandSignatures(key, entry);
			});
	}
	entryKey = undefined;
	if (failures.length) throw new EntryError(failures.join("\n"));
	// The same rule for a type only another copy's tables brand: where this copy declares a global
	// type of that name with the property, --check asserts that it carries the brand here too. A
	// property declared outside the copy (undici's, behind Node's Request) can't be branded, and a
	// brand written with more than brand names is left to the tables' own entries.
	const parity = [];
	const brandNames = exportedNames(brandsFile);
	const globals = new Map(checker.getSymbolsInScope(scope, SymbolFlags.Type).map((s) => [s.name, s]));
	for (const [name, list] of twins) {
		const symbol = globals.get(name);
		if (!symbol || !(symbol.flags & (SymbolFlags.Interface | SymbolFlags.Class))) continue;
		if (declarationsOf(symbol).some((d) => d.typeParameters?.length)) continue;
		const declared = checker.getDeclaredTypeOfSymbol(symbol);
		for (const twin of list)
			for (const [property, branded] of Object.entries(twin.properties)) {
				if (settledProperties.get(name)?.has(property)) continue;
				const member = checker.getPropertyOfType(declared, property);
				if (!member || !declarationsOf(member).every(ours)) continue;
				const words = branded.replace(/"[^"]*"/g, "").match(/[A-Za-z_$][\w$]*/g) ?? [];
				if (!words.every((word) => brandNames.has(word) || word === "null" || word === "undefined")) continue;
				const text = branded.replace(/[A-Za-z_$][\w$]*/g, (word) =>
					brandNames.has(word) ? `import("${brandsModule}").${word}` : word,
				);
				parity.push({
					type: name,
					property,
					text,
					message: `${target.name}: ${name}: ${twin.table} brands ${twin.key}#${property} as ${branded}: brand it here too, or say why not in \`plain\``,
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
			...(doc ? doc.split("\n").map((l, i) => inner + (i ? ` ${l.trim()}` : l.trim())) : []),
			inner + text,
		]);
		let start = close;
		while (/\s/.test(source.text[start - 1])) start--;
		addEdit(home, { start, end: close, text: `\n${lines.join("\n")}\n${indent}` });
	}

	// The snapshot: under each entry's key and upstream's file, what the entry takes out (-) and puts
	// in (+), a declaration a line, without the comments. Committed, so that a change to a table or to
	// the generator shows in review as what it changes in the copy, which itself isn't committed.
	const snapshotLines = [
		`# What scripts/generate.mjs writes into ${target.from ? target.out : `${target.out}/${target.folderPrefix}*`} for each entry of its tables: under the entry's key`,
		"# and upstream's file, the text it takes out (-) and the text it puts in (+).",
		"# Generated: `pnpm generate` rewrites it, and `pnpm test` fails when it is out of date.",
	];
	const oneLine = (text) => withoutComments(text).replace(/\s+/g, " ").trim();
	let heading;
	for (const { key, file, label, removed, inserted } of emitted) {
		const relative = path.relative(from, fs.realpathSync(file));
		const local = (text) => (target.helpers ? withHelpers(text, path.dirname(relative), target.helpers) : text);
		if (heading !== (heading = `@@ ${key} @@ ${relative}`)) snapshotLines.push("", heading);
		if (oneLine(removed)) snapshotLines.push(`-${label}${oneLine(removed)}`);
		for (const line of withoutComments(local(inserted)).split("\n"))
			if (oneLine(line)) snapshotLines.push(`+${label}${oneLine(line)}`);
	}
	const snapshot = { file: `brands/emitted/${target.name}.diff`, text: `${snapshotLines.join("\n")}\n` };

	const edited = (file, text) => {
		const relative = path.relative(from, fs.realpathSync(file));
		const sorted = edits.get(file).toSorted((a, b) => b.start - a.start || b.end - a.end);
		sorted.forEach((edit, i) => {
			if (i > 0 && edit.end > sorted[i - 1].start) throw new Error(`overlapping edits in ${relative}`);
			text = text.slice(0, edit.start) + edit.text + text.slice(edit.end);
		});
		return target.helpers ? withHelpers(text, path.dirname(relative), target.helpers) : text;
	};
	// The brands package, which the copy peers on.
	const pkg = JSON.parse(fs.readFileSync(path.join(root, "packages/builtins/package.json"), "utf8"));
	if (!target.from)
		return {
			outFile: path.join(root, target.out),
			files: libPackages(target, edits, edited, pkg),
			checks,
			parity,
			probes,
			snapshot,
			config,
		};

	// Every upstream file but its package.json and README, and the folders for TypeScript 5.6 and 5.7,
	// which this package doesn't support.
	const skip = new Set(["package.json", "README.md", "ts5.6", "ts5.7"]);
	const files = new Map();
	const walk = (dir) => {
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
		files.set(relative, edited(file, files.get(relative)));
	}

	const upstream = JSON.parse(fs.readFileSync(path.join(from, "package.json"), "utf8"));
	const manifest = {
		name: target.packageName,
		description: `@types/node ${upstream.version} with branded property types from ${brandsModule}. Install it as an npm alias of @types/node.`,
		keywords: ["typescript", "types", "branded-types", "node"],
		homepage: `${pkg.homepage.replace(/\/tree\/.*$/, "")}/tree/main/${target.out}#readme`,
		bugs: pkg.bugs,
		repository: { ...pkg.repository, directory: target.out },
		license: upstream.license,
		types: upstream.types,
		dependencies: upstream.dependencies,
		peerDependencies: { [brandsModule]: brandsRange(pkg.version), typescript: pkg.peerDependencies.typescript },
		// Scoped packages are private by default.
		publishConfig: { access: "public" },
	};
	// The helpers are hand-written, but published with the rest.
	files.set(target.helpers, fs.readFileSync(path.join(root, target.templates, target.helpers), "utf8"));
	files.set("package.json", versioned(target.out, manifest, upstream.version, files));
	files.set("README.md", generatedReadme(path.join(target.templates, "README.md")));
	return { outFile: path.join(root, target.out), files, checks, parity, probes, snapshot, config };
};

// The folder TypeScript loads its lib files from.
const libFolder = (program) => {
	const es5 = program.getSourceFileNames().find((f) => path.basename(f) === "lib.es5.d.ts");
	if (!es5) throw new Error("the program loaded no lib.es5.d.ts");
	return fs.realpathSync(path.dirname(es5));
};

// The lib packages: with libReplacement on, TypeScript loads lib.es2015.symbol.wellknown.d.ts from
// @typescript/lib-es2015/symbol-wellknown, and lib.dom.d.ts from @typescript/lib-dom, falling back to
// its own file when no package has it. So a package holds only the files a brand edits, under the
// path TypeScript asks for: "<lib>/<rest of the name, joined with ->.d.ts", or "<lib>/index.d.ts".
const libPackageFile = (file) => {
	const [prefix, lib, ...rest] = path
		.basename(file)
		.replace(/\.d\.ts$/, "")
		.split(".");
	if (prefix !== "lib" || !lib) throw new Error(`${file} is not a lib file`);
	return { lib, file: `${rest.length ? rest.join("-") : "index"}.d.ts` };
};
const typescriptVersion = () =>
	JSON.parse(fs.readFileSync(path.join(root, "node_modules/typescript/package.json"), "utf8")).version;
const libPackages = (target, edits, edited, pkg) => {
	const version = typescriptVersion();
	const [major, minor] = version.split(".").map(Number);
	const source = fs.readFileSync(path.join(root, target.readme), "utf8");
	// TypeScript's license and notice, which Apache-2.0 asks copies to keep.
	const legal = ["LICENSE", "NOTICE.txt"].map((f) => [
		f,
		fs.readFileSync(path.join(root, "node_modules/typescript", f), "utf8"),
	]);
	const files = new Map();
	const libs = new Map();
	for (const file of edits.keys()) {
		const { lib, file: name } = libPackageFile(file);
		files.set(`${target.folderPrefix}${lib}/${name}`, edited(file, fs.readFileSync(file, "utf8")));
		(libs.get(lib) ?? libs.set(lib, []).get(lib)).push(name);
	}
	// Every lib package and the bundle release together, at one version (see familyVersion).
	const family = [];
	for (const [lib, names] of [...libs].sort(([a], [b]) => a.localeCompare(b))) {
		if (!source.includes(`\`${target.packagePrefix}${lib}\``))
			throw new EntryError(`${target.name}: ${target.readme} doesn't list ${target.packagePrefix}${lib}`);
		const folder = `${target.folderPrefix}${lib}`;
		const manifest = {
			name: `${target.packagePrefix}${lib}`,
			description: `TypeScript ${version}'s "${lib}" lib files with the brands of ${brandsModule} written in. Install it as an npm alias of @typescript/lib-${lib}.`,
			keywords: ["typescript", "types", "branded-types", "lib"],
			homepage: `${pkg.homepage.replace(/\/tree\/.*$/, "")}/tree/main/${target.out}/${folder}#readme`,
			bugs: pkg.bugs,
			repository: { ...pkg.repository, directory: `${target.out}/${folder}` },
			license: "Apache-2.0",
			...(names.includes("index.d.ts") ? { types: "index.d.ts" } : {}),
			peerDependencies: {
				[brandsModule]: brandsRange(pkg.version),
				// Lib files change between minors, so each copy serves one.
				typescript: `>=${version} <${major}.${minor + 1}.0-0`,
			},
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
	const { version: release, contentHash } = familyVersion(family, version);
	for (const { folder, manifest } of family.slice(0, -1))
		files.set(`${path.relative(target.out, folder)}/package.json`, withVersion(manifest, release, contentHash));
	files.set(`${target.bundle.folder}/package.json`, withVersion(bundle(release), release, contentHash));
	// After every package has its version, since each README's install snippet names them all.
	for (const lib of libs.keys()) files.set(`${target.folderPrefix}${lib}/README.md`, generatedReadme(target.readme));
	files.set(`${target.bundle.folder}/README.md`, generatedReadme(target.bundle.readme));
	return files;
};

// The bundle depends on each lib package at the family's version, under the name TypeScript loads it
// by. TypeScript looks for @typescript/lib-* only in the node_modules next to tsconfig.json, so it
// works where the package manager hoists them there.
const bundleManifest = (target, libs, pkg) => (release) => {
	const version = typescriptVersion();
	const [major, minor] = version.split(".").map(Number);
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
		dependencies,
		// The lib packages' peers, which a package manager resolves from the project above the bundle.
		peerDependencies: {
			[brandsModule]: brandsRange(pkg.version),
			typescript: `>=${version} <${major}.${minor + 1}.0-0`,
		},
		publishConfig: { access: "public" },
	};
	return manifest;
};

// Each package.json keeps the hash of what its version publishes (see scripts/versions.mjs). The
// README stays out of the hash, since its install snippet names every copy's version. Without main (a
// shallow CI checkout), the committed package.json is the reference: CI only verifies it, or
// regenerates on main.
const onMain = (file) => {
	try {
		const text = execFileSync("git", ["show", `origin/main:${path.relative(root, file)}`], {
			cwd: root,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
		});
		return JSON.parse(text);
	} catch {}
};
const hashOf = (manifest, published) => {
	const hash = crypto.createHash("sha256").update(JSON.stringify(manifest));
	for (const [file, text] of [...published].filter(([f]) => f !== "README.md").sort(([a], [b]) => (a < b ? -1 : 1)))
		hash.update(`\0${file}\0${text}`);
	return hash.digest("hex");
};
const committedManifest = (folder) => {
	const file = path.join(root, folder, "package.json");
	return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : undefined;
};
const withVersion = (manifest, version, contentHash) => {
	const { name, ...rest } = manifest;
	return `${JSON.stringify({ name, version, ...rest, contentHash }, null, "\t")}\n`;
};
const versioned = (folder, manifest, upstream, published) => {
	const contentHash = hashOf(manifest, published);
	const version = copyVersion({
		upstream,
		contentHash,
		committed: committedManifest(folder) ?? {},
		main: () => onMain(path.join(root, folder, "package.json")),
	});
	return withVersion(manifest, version, contentHash);
};
// One version for packages that release together: a change to any of them moves them all, so each
// version of the bundle installs lib packages of that same version.
const familyVersion = (family, upstream) => {
	const hash = crypto.createHash("sha256");
	for (const { folder, manifest, published } of family) hash.update(`\0${folder}\0${hashOf(manifest, published)}`);
	const contentHash = hash.digest("hex");
	const version = copyVersion({
		upstream,
		contentHash,
		committed: familyReference(family.map(({ folder }) => committedManifest(folder))) ?? {},
		main: () => familyReference(family.map(({ folder }) => onMain(path.join(root, folder, "package.json")))),
	});
	return { version, contentHash };
};

// The versions of the brands package a copy accepts. Minors only add brands (see the package's
// README), so in 0.x a copy accepts every later minor, which a caret range wouldn't.
const brandsRange = (version) => {
	const [major] = version.split(".").map(Number);
	return major === 0 ? `>=${version} <1.0.0` : `^${version}`;
};

// The READMEs whose install snippets name the copies by a range: @types/node's major and TypeScript's
// major and minor. Only a new one of those changes them, which each run rewrites, and --verify fails
// on a stale one.
const versionedReadmes = [
	"README.md",
	"packages/builtins/README.md",
	"templates/node/README.md",
	"templates/lib/README.md",
	"templates/lib-copies/README.md",
];
const withVersions = (text) => {
	const read = (folder) => JSON.parse(fs.readFileSync(path.join(root, folder, "package.json"), "utf8")).version;
	const [node] = read(targets.flatMap((t) => (t.name === "types-node" ? [t.from] : []))[0]).split(".");
	const [major, minor] = typescriptVersion().split(".");
	return text
		.replaceAll(/(npm:@branded-types\/node@)[\w.-]+/g, `$1${node}`)
		.replaceAll(/(npm:@branded-types\/lib-[a-z0-9]+@)[\w.-]+/g, `$1${major}.${minor}`)
		.replaceAll(/(@branded-types\/lib@)[\w.-]+/g, `$1${major}.${minor}`);
};
// A generated package's README: its hand-written source in templates/, under an HTML comment, which
// GitHub and npm don't show, and with its install snippet at the current versions.
const generatedReadme = (source) =>
	withVersions(
		`<!-- Generated by scripts/generate.mjs from ${source}. Do not edit. -->\n\n${fs.readFileSync(path.join(root, source), "utf8")}`,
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

// The tables of API.md and the brand package's README, which scripts/docs.mjs writes from the brand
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

// What an install records of every workspace package: its dependencies in pnpm-lock.yaml, and its
// name and version in node_modules, where `verifyDepsBeforeRun` compares them before each script. Not
// its peers. The bundle isn't in the workspace (see pnpm-workspace.yaml).
const bundleFolders = new Set(targets.flatMap((t) => (t.bundle ? [t.bundle.folder] : [])));
const workspaceManifests = () =>
	JSON.stringify(
		fs
			.readdirSync(path.join(root, "packages"))
			.filter((dir) => !bundleFolders.has(dir))
			.map((dir) => path.join(root, "packages", dir, "package.json"))
			.filter((file) => fs.existsSync(file))
			.map((file) => {
				const { name, version, dependencies = {} } = JSON.parse(fs.readFileSync(file, "utf8"));
				return [file, name, version, dependencies];
			}),
	);
// Installs again when a regenerated copy's version or dependencies changed (a brand bumped it,
// upstream moved undici-types), so the lockfile, node_modules and pnpm's record of the workspace
// follow it. Otherwise `pnpm install --frozen-lockfile` fails on a stale lockfile, and the next
// `pnpm test` on a version that isn't the installed one.
const syncInstall = (before) => {
	if (workspaceManifests() === before) return;
	execFileSync("pnpm", ["install", "--no-frozen-lockfile"], {
		cwd: root,
		stdio: "inherit",
		shell: process.platform === "win32",
	});
};

// The files a copy commits, so the workspace can install it and GitHub shows each package's README:
// every package.json and README.
const isCommitted = (target, file) =>
	target.from
		? ["package.json", "README.md"].includes(file)
		: /^(package\.json|README\.md)$/.test(path.basename(file));
// What a copy generates in its folder: all of packages/node but the node_modules pnpm links its
// dependencies into, or every packages/lib-* folder. Their hand-written files are in templates/.
const isGenerated = (target, name) => (target.from ? name !== "node_modules" : name.startsWith(target.folderPrefix));

// The helpers' module, as text that lands in `folder` (relative to the copy's root) imports it.
const helpersPlaceholder = "\0helpers";
const withHelpers = (text, folder, helpers) => {
	const specifier = path.posix.relative(folder, helpers.replace(/\.d\.ts$/, ".js"));
	return text.replaceAll(
		`import("${helpersPlaceholder}")`,
		`import("${specifier.startsWith(".") ? specifier : `./${specifier}`}")`,
	);
};

// Fails when a committed file differs from the output, and, for the lib packages, when a folder has
// no package or the root package.json doesn't install exactly the packages as @typescript/lib-*.
const verifyCopy = (target, { outFile: out, files, snapshot }) => {
	const errors = [];
	const committedSnapshot = path.join(root, snapshot.file);
	if (!fs.existsSync(committedSnapshot) || fs.readFileSync(committedSnapshot, "utf8") !== snapshot.text)
		errors.push(`${snapshot.file} is out of date: run pnpm generate`);
	const committed = [...files.keys()].filter((f) => isCommitted(target, f));
	for (const file of committed) {
		const current = fs.existsSync(path.join(out, file)) ? fs.readFileSync(path.join(out, file), "utf8") : "";
		if (current !== files.get(file)) errors.push(`${target.out}/${file} is out of date: run pnpm generate`);
	}
	if (!target.from) {
		/** @type {Set<string>} */
		const folders = new Set(committed.map((f) => path.dirname(f)).filter((f) => isGenerated(target, f)));
		for (const name of fs.readdirSync(out))
			if (isGenerated(target, name) && !folders.has(name))
				errors.push(`${target.out}/${name} has no brands: remove it and its root devDependency`);
		const { devDependencies } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
		const libOf = (folder) => folder.slice(target.folderPrefix.length);
		for (const folder of folders)
			if (devDependencies[`@typescript/lib-${libOf(folder)}`] !== `workspace:@branded-types/${folder}@*`)
				errors.push(
					`the root package.json must install ${target.out}/${folder} as @typescript/lib-${libOf(folder)}`,
				);
		for (const name of Object.keys(devDependencies))
			if (
				name.startsWith("@typescript/lib-") &&
				!folders.has(target.folderPrefix + name.slice("@typescript/lib-".length))
			)
				errors.push(`the root package.json installs ${name}, which has no brands`);
	}
	for (const error of errors) console.error(error);
	return errors.length === 0;
};

const writeCopy = (target, { outFile: out, files, snapshot }) => {
	fs.mkdirSync(path.dirname(path.join(root, snapshot.file)), { recursive: true });
	fs.writeFileSync(path.join(root, snapshot.file), snapshot.text);
	fs.mkdirSync(out, { recursive: true });
	for (const name of fs.readdirSync(out))
		if (isGenerated(target, name)) fs.rmSync(path.join(out, name), { recursive: true });
	for (const [file, text] of files) {
		fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
		fs.writeFileSync(path.join(out, file), text);
	}
};

// Type-checks the copy on its own, and that every branded type narrows the one it replaces.
const checkCopy = (target, { outFile: out, files, checks, parity, config }) => {
	const file = path.join(path.dirname(empty), "check.mts");
	const lines = [
		"export {};",
		...checks.flatMap(({ key, name, text, original }, i) => [
			`// ${key}#${name}`,
			`export declare const branded${i}: ${target.helpers ? text.replaceAll(`import("${helpersPlaceholder}")`, `import(${JSON.stringify(path.join(out, target.helpers).replace(/\.d\.ts$/, ".js"))})`) : text};`,
			`export const original${i}: ${original} = branded${i};`,
		]),
	];
	// Each on a line of its own, so an error's line says which property it is about.
	const parityLine = new Map(
		parity.map(({ type, property, text, message }, i) => {
			lines.push(`export const parity${i}: ${text} = (null! as ${type})[${JSON.stringify(property)}];`);
			return [lines.length, message];
		}),
	);
	fs.writeFileSync(file, lines.join("\n"));
	const options = { ...config.options, noEmit: true, declaration: false, emitDeclarationOnly: false };
	delete options.isolatedDeclarations;
	delete options.rootDir;
	delete options.outDir;
	// Loaded the way an install loads it, which undici-types' `/// <reference types="node" />` needs:
	// the workspace installs the copy as its own @types/node, and each lib package as @typescript/lib-*.
	if (target.from) {
		options.typeRoots = [path.join(root, "node_modules/@types")];
		options.types = ["node"];
	} else options.libReplacement = true;
	options.paths = { [brandsModule]: [path.join(root, brandsFile)] };
	const { program } = createProject([file], options);
	if (!target.from) {
		const loaded = new Set(program.getSourceFileNames().map((f) => fs.realpathSync(f)));
		const missing = [...files.keys()]
			.filter((f) => f.endsWith(".d.ts"))
			.filter((f) => !loaded.has(fs.realpathSync(path.join(out, f))));
		if (missing.length) {
			console.error(
				`TypeScript didn't load ${missing.join(", ")}: list each package in the root package.json and run pnpm install`,
			);
			return false;
		}
	}
	const diagnostics = [
		...program.getProgramDiagnostics(),
		...program.getGlobalDiagnostics(),
		...program.getSyntacticDiagnostics(),
		...program.getSemanticDiagnostics(),
	];
	if (diagnostics.length) {
		const report = formatDiagnostics(diagnostics, api).trim();
		console.error(report);
		for (const [line, message] of parityLine) if (report.includes(`check.mts(${line},`)) console.error(message);
	}
	return diagnostics.length === 0;
};

// Type-checks each branded signature against upstream, which the copy's own check can't: there, the
// signature is the declaration. For a signature `<E extends C>(a: A, b?: B): R` of an API upstream
// types as U, it compiles a call of a U with arguments of type [a: A, b?: B], and assigns an R to
// what the call returns, with each type parameter at its constraint.
const checkSignatures = (target, { probes, config }) => {
	const file = path.join(path.dirname(empty), "signatures.mts");
	const lines = [
		"export {};",
		...Array.from({ length: 8 }, (_, j) => `interface Some${j} { readonly some${j}: true }`),
	];
	// What each line is of: a probe's types, its call, a call with one member of each union, or
	// the assignment of what the signature returns.
	const at = new Map();
	const helpers =
		target.helpers && JSON.stringify(path.join(root, target.templates, target.helpers).replace(/\.d\.ts$/, ".js"));
	const local = (text) => (helpers ? text.replaceAll(`import("${helpersPlaceholder}")`, `import(${helpers})`) : text);
	const mark = (probe, part, line) => at.set(lines.push(local(line)), { probe, part });
	const checked = probes.filter((p) => !p.skipped);
	checked.forEach((probe, i) => {
		const { upstream, ownerParameters, own, parameters, split, returns } = probe;
		const list = (items) => (items.length ? `<${items.join(", ")}>` : "");
		const ownerDeclared = ownerParameters.map((p) => p.name + (p.constraint ? ` extends ${p.constraint}` : ""));
		const all = list([...ownerDeclared, ...own.map((p) => p.text)]);
		// A type parameter is given its constraint, or a type of its own when it has none: as
		// `unknown`, it would take whatever a signature puts in its place.
		const some = [...ownerParameters, ...own].map((p, j) => p.constraint ?? `Some${j}`);
		const ownerGiven = some.slice(0, ownerParameters.length);
		const given = list(some);
		// In an interface, where upstream's type can say `this`.
		mark(probe, "types", `interface Upstream${i}${list(ownerDeclared)} { f: ${upstream}; }`);
		mark(probe, "types", `declare const upstream${i}: Upstream${i}${list(ownerGiven)}["f"];`);
		mark(probe, "types", `type Returns${i}${all} = ${returns};`);
		mark(probe, "types", `type Arguments${i}${all} = [${parameters.join(", ")}];`);
		mark(probe, "types", `declare const arguments${i}: Arguments${i}${given};`);
		mark(probe, "call", `const result${i} = upstream${i}(...arguments${i});`);
		mark(probe, "returns", `export const returns${i}: typeof result${i} = null! as Returns${i}${given};`);
		split.forEach((members, j) => {
			mark(probe, "types", `type Arguments${i}_${j}${all} = [${members.join(", ")}];`);
			mark(probe, "types", `declare const arguments${i}_${j}: Arguments${i}_${j}${given};`);
			mark(probe, "split call", `const result${i}_${j} = upstream${i}(...arguments${i}_${j});`);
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
	const errors = new Map(checked.map((probe) => [probe, new Map()]));
	for (const [, line, message] of report.matchAll(/signatures\.mts\((\d+),\d+\): error (TS\d+: .*)/g)) {
		const found = at.get(Number(line));
		if (found && !errors.get(found.probe).has(found.part)) errors.get(found.probe).set(found.part, message);
	}
	const said = {
		types: "can't be checked against upstream",
		call: "takes arguments upstream doesn't accept",
		returns: "returns a type upstream's result doesn't include",
	};
	// A probe's difference from upstream, if it has one: its types don't compile, upstream takes
	// its arguments neither whole nor member by member, or what it returns isn't what upstream does.
	const difference = (probe) => {
		const found = errors.get(probe);
		if (found.has("types")) return { part: "types", message: found.get("types") };
		const whole = !found.has("call");
		if (!whole && (!probe.split.length || found.has("split call")))
			return { part: "call", message: found.get("call") };
		const returns = found.get(whole ? "returns" : "split returns");
		return returns && { part: "returns", message: returns };
	};
	let ok = true;
	const differing = new Set();
	for (const probe of checked) {
		const found = difference(probe);
		if (!found) continue;
		differing.add(probe.key);
		// An entry's `corrects` says why its signatures differ from upstream's types on purpose.
		if (probe.corrects && found.part !== "types") continue;
		// The check's own names for the signature's types say nothing to a reader.
		const message = found.message.replace(/Type '(Returns|Arguments)\w+'/, "It");
		console.error(`${target.name}: ${probe.key}: ${probe.signature} ${said[found.part]}: ${message}`);
		ok = false;
	}
	for (const probe of probes.filter((p) => p.skipped)) {
		console.error(`${probe.skipped}, so ${probe.signature} can't be checked against upstream`);
		ok = false;
	}
	for (const key of new Set(probes.filter((p) => p.corrects && !p.skipped).map((p) => p.key)))
		if (!differing.has(key)) {
			console.error(
				`${target.name}: ${key}: \`corrects\` says its signatures differ from upstream, but they don't`,
			);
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
	const results = [];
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
	for (const [target, result] of results) {
		// Against upstream, so it needs no copy written, and --verify runs it too.
		if (flags.check && !checkSignatures(target, result)) ok = false;
		// Only the copies' package.json files and the lib READMEs are committed.
		if (verifying) {
			// A copy that fails stays as it is, so the stale file is still there to compare.
			if (!verifyCopy(target, result)) {
				ok = false;
				continue;
			}
			if (flags.verify) continue;
		}
		writeCopy(target, result);
		console.log(`wrote ${target.from ? target.out : `${target.out}/${target.folderPrefix}*`}`);
		if (flags.check && !checkCopy(target, result)) ok = false;
	}
	// After the copies are written, since pnpm reads their package.json files.
	syncInstall(manifests);
	process.exitCode = ok ? 0 : 1;
}
