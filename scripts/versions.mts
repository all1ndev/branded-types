// A copy's version, as DefinitelyTyped versions @types packages: the major and minor are upstream's,
// and the patch counts the copy's releases in that minor. It goes up whenever what the copy publishes
// changes (upstream's files, a brand, a dependency range), so a brand ships without waiting for an
// upstream release. A copy of a prerelease (a TypeScript 7.2.0-rc) gets a plain version too: npm ranges
// skip prereleases, and the install snippets name a range (`@7.1`). Its description and peer range
// still name the prerelease.
//
// - upstream: the version of what the copy copies.
// - contentHash: the hash of what the copy publishes now.
// - committed: the copy's package.json as it is, with the contentHash of what its version publishes.
// - main: reads the copy's package.json on main, which merging releases, or returns undefined.
//
// An unchanged copy keeps its committed version. A changed one moves one past its version on main, so
// a branch that regenerates keeps one bump; without main, past the committed one.
// What the rule reads of a copy's package.json.
export type Released = { version?: string | undefined; contentHash?: string | undefined };
export const copyVersion = ({
	upstream,
	contentHash,
	committed = {},
	main = () => undefined,
}: {
	upstream: string;
	contentHash: string;
	committed?: Released;
	main?: () => Released | undefined;
}) => {
	const [, major, minor] = upstream.match(/^(\d+)\.(\d+)\.\d+(-.+)?$/) ?? fail(`${upstream} is not a version`);
	if (committed.version && committed.contentHash === contentHash) return committed.version;
	const base = main() ?? committed;
	const [, baseMajor, baseMinor, patch] = base.version?.match(/^(\d+)\.(\d+)\.(\d+)/) ?? [];
	if (baseMajor !== major || baseMinor !== minor) return `${major}.${minor}.0`;
	if (base.version && base.contentHash === contentHash) return base.version;
	return `${major}.${minor}.${Number(patch) + 1}`;
};

function fail(message: string): never {
	throw new Error(message);
}
