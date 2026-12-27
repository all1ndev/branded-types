// Installs @branded-types/lib the way a user does, with npm and with pnpm, and checks that TypeScript
// loads every lib copy from it, emitting declarations that name the brands it infers. The bundle's dependencies point at the copies on npm, so each is packed
// here and the bundle's dependencies are rewritten to the tarballs, under the same names. Runs after
// the build, which writes the copies.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../../../../..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "install-"));
/** @param {string} command @param {string[]} args @param {string} cwd */
const run = (command, args, cwd) =>
	execFileSync(command, args, { cwd, encoding: "utf8", shell: process.platform === "win32" });
/** @param {string} dir */
const pack = (dir) => {
	// --ignore-scripts: no package installs or packs with a script of its own.
	const [{ filename }] = /** @type {[{ filename: string }]} */ (
		JSON.parse(run("npm", ["pack", dir, "--json", "--ignore-scripts", "--pack-destination", tmp], root))
	);
	return path.join(tmp, filename);
};

try {
	const bundle = /** @type {{ version: string; dependencies: Record<string, string> }} */ (
		JSON.parse(fs.readFileSync(path.join(root, "packages-public-generated/lib/package.json"), "utf8"))
	);
	const builtins = pack("./packages-public/builtins");
	const copies = Object.entries(bundle.dependencies).map(([name, spec]) => {
		const packageName = spec.match(/^npm:(.+)@[^@]+$/)?.[1];
		if (!packageName) throw new Error(`${name}: ${spec} is not an npm: alias`);
		const folder = `packages-public-generated/${packageName.slice("@branded-types/".length)}`;
		const { version } = /** @type {{ version: string }} */ (
			JSON.parse(fs.readFileSync(path.join(root, folder, "package.json"), "utf8"))
		);
		// The lib copies and the bundle release in lockstep, so each names the bundle's own version.
		if (!spec.endsWith(`@${version}`)) throw new Error(`${spec} doesn't name ${folder}'s version ${version}`);
		if (version !== bundle.version)
			throw new Error(`${folder} is at ${version}, not the bundle's version ${bundle.version}`);
		// The copy depends on the brand types as `workspace:^`, which pnpm publish writes as a range of
		// the registry's: here, the tarball packed above.
		const copyDir = path.join(tmp, "copies", path.basename(folder));
		fs.cpSync(path.join(root, folder), copyDir, { recursive: true });
		const manifest = /** @type {{ dependencies?: Record<string, string> }} */ (
			JSON.parse(fs.readFileSync(path.join(copyDir, "package.json"), "utf8"))
		);
		if (manifest.dependencies?.["@branded-types/builtins"] !== "workspace:^")
			throw new Error(`${folder} doesn't depend on @branded-types/builtins as workspace:^`);
		manifest.dependencies["@branded-types/builtins"] = `file:${builtins}`;
		fs.writeFileSync(path.join(copyDir, "package.json"), JSON.stringify(manifest));
		return { name, folder, tarball: pack(copyDir) };
	});
	const bundleDir = path.join(tmp, "bundle");
	fs.cpSync(path.join(root, "packages-public-generated/lib"), bundleDir, { recursive: true });
	fs.writeFileSync(
		path.join(bundleDir, "package.json"),
		JSON.stringify({
			...bundle,
			dependencies: Object.fromEntries(copies.map(({ name, tarball }) => [name, `file:${tarball}`])),
		}),
	);
	const bundleTarball = pack(bundleDir);

	const checked = [];
	for (const manager of ["npm", "pnpm"]) {
		const project = path.join(tmp, manager);
		fs.mkdirSync(project);
		fs.writeFileSync(path.join(project, "package.json"), JSON.stringify({ name: "project", private: true }));
		// A page's project and a worker's: the DOM lib and the worker lib can't load together, and
		// between them they load every copy.
		const configs = { "tsconfig.json": "dom", "tsconfig.worker.json": "webworker" };
		for (const [file, lib] of Object.entries(configs))
			fs.writeFileSync(
				path.join(project, file),
				JSON.stringify({
					compilerOptions: {
						lib: ["esnext", lib],
						types: [],
						libReplacement: true,
						strict: true,
						declaration: true,
						emitDeclarationOnly: true,
						outDir: "out",
					},
					files: ["index.ts"],
				}),
			);
		fs.writeFileSync(
			path.join(project, "index.ts"),
			[
				`import type { AbsoluteUrl, EpochMilliseconds } from "@branded-types/builtins";`,
				`Date.now() satisfies EpochMilliseconds;`,
				`new URL("https://example.com").toString() satisfies AbsoluteUrl;`,
				`export const now = Date.now();`,
				`export const timeZone = new Intl.DateTimeFormat().resolvedOptions().timeZone;`,
			].join("\n"),
		);
		// Peers aren't installed: TypeScript is the repo's, and nothing may come from the registry.
		if (manager === "npm")
			run("npm", ["i", "-D", "--legacy-peer-deps", "--no-audit", "--no-fund", builtins, bundleTarball], project);
		else {
			// The README's setting, which pnpm needs to put the lib packages where TypeScript looks.
			fs.writeFileSync(
				path.join(project, "pnpm-workspace.yaml"),
				'publicHoistPattern:\n  - "@typescript/lib-*"\nautoInstallPeers: false\nstrictPeerDependencies: false\n',
			);
			run("pnpm", ["add", "-D", builtins, bundleTarball], project);
		}
		const loaded = new Set(
			Object.keys(configs).flatMap((file) =>
				run(
					process.execPath,
					[
						path.join(root, "packages-private/scripts/node_modules/typescript/bin/tsc"),
						"-p",
						file,
						"--listFiles",
					],
					project,
				)
					.split("\n")
					.filter(Boolean)
					.map((f) => fs.realpathSync(path.resolve(project, f))),
			),
		);
		for (const { name, folder } of copies) {
			const installed = path.join(project, "node_modules", name);
			if (!fs.existsSync(installed)) throw new Error(`${manager}: ${name} isn't in the project's node_modules`);
			const files = fs
				.readdirSync(path.join(root, folder))
				.filter((f) => f.endsWith(".d.ts"))
				.map((f) => fs.realpathSync(path.join(installed, f)));
			const missing = files.filter((f) => !loaded.has(f));
			if (missing.length) throw new Error(`${manager}: TypeScript didn't load ${missing.join(", ")}`);
		}
		checked.push(manager);
	}
	console.log(`@branded-types/lib installs with ${checked.join(" and ")}`);
} finally {
	fs.rmSync(tmp, { recursive: true, force: true });
}
