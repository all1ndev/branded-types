// The copies' version rule (packages-private/scripts/src/lib/versions.ts), case by case.
import assert from "node:assert/strict";
import { copyRelease } from "../versions.ts";

// Within upstream's minor: release-please's version stays, with nothing to force.
assert.deepEqual(copyRelease({ upstream: "26.6.12", committed: "26.6.13" }), {
	version: "26.6.13",
	releaseAs: undefined,
});
assert.deepEqual(copyRelease({ upstream: "26.6.14", committed: "26.6.2" }), {
	version: "26.6.2",
	releaseAs: undefined,
});

// A new minor or major starts at 0, below the old minor's patch, through release-as.
assert.deepEqual(copyRelease({ upstream: "26.7.0", committed: "26.6.30" }), {
	version: "26.6.30",
	releaseAs: "26.7.0",
});
assert.deepEqual(copyRelease({ upstream: "27.0.1", committed: "26.6.30" }), {
	version: "26.6.30",
	releaseAs: "27.0.0",
});
// Once released, the release-as goes again.
assert.deepEqual(copyRelease({ upstream: "26.7.0", committed: "26.7.0" }), { version: "26.7.0", releaseAs: undefined });

// A copy of a prerelease gets a plain version, which a range like 7.1 matches.
assert.deepEqual(copyRelease({ upstream: "7.1.1-rc", committed: "7.1.3" }), { version: "7.1.3", releaseAs: undefined });
assert.deepEqual(copyRelease({ upstream: "7.2.0-beta", committed: "7.1.24" }), {
	version: "7.1.24",
	releaseAs: "7.2.0",
});

// A copy with no package.json yet starts its minor.
assert.deepEqual(copyRelease({ upstream: "26.6.12" }), { version: "26.6.0", releaseAs: undefined });

assert.throws(() => copyRelease({ upstream: "latest" }), /latest is not a version/);
assert.throws(() => copyRelease({ upstream: "26.6.12", committed: "next" }), /next is not a version/);

console.log("version checks passed");
