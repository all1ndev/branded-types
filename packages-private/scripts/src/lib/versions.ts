// A copy's version, as DefinitelyTyped versions @types packages: the major and minor are upstream's,
// and the patch counts the copy's releases in that minor. release-please (release-please-config.json)
// owns the version: it bumps the patch (`always-bump-patch`) for each release, which a feat or fix
// commit that changes what the copy publishes starts. The copy's package.json keeps a contentHash of
// what it publishes, so such a change always touches the copy's folder, which is how release-please
// tells which packages a commit releases.
//
// What this decides is the start of a minor: when upstream moves to a new major or minor, the copy's
// next release is `<major>.<minor>.0`, which the generator writes into release-please-config.json as
// the package's `release-as`, and removes again once the version is in that minor. A copy of a
// prerelease (a TypeScript 7.2.0-rc) gets a plain version too: npm ranges skip prereleases, and the
// install snippets name a range (`@7.1`). Its description and peer range still name the prerelease.
//
// - upstream: the version of what the copy copies.
// - committed: the copy's version in its package.json, if it has one.
//
// Returns the version to keep in package.json (the committed one, or the new minor's first for a copy
// with none) and the `release-as` to configure, if any.
export const copyRelease = ({ upstream, committed }: { upstream: string; committed?: string | undefined }) => {
	const [, major, minor] = upstream.match(/^(\d+)\.(\d+)\.\d+(-.+)?$/) ?? fail(`${upstream} is not a version`);
	const start = `${major}.${minor}.0`;
	if (!committed) return { version: start, releaseAs: undefined };
	const [, committedMajor, committedMinor] =
		committed.match(/^(\d+)\.(\d+)\.\d+/) ?? fail(`${committed} is not a version`);
	const releaseAs = committedMajor === major && committedMinor === minor ? undefined : start;
	return { version: committed, releaseAs };
};

function fail(message: string): never {
	throw new Error(message);
}
