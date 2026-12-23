// The copies' version rule (packages-development/scripts/lib/versions.mts), case by case.
import assert from "node:assert/strict";
import { copyVersion } from "../versions.mts";

// A copy whose package.json on main, and on the branch, is `released`.
/**
 * @typedef {import("../versions.mts").Released} Released
 * @param {Released} released @param {string} upstream @param {string} contentHash @param {Released} committed
 */
const after = (released, upstream, contentHash, committed = released) =>
	copyVersion({ upstream, contentHash, committed, main: () => released });
const node = { version: "26.6.13", contentHash: "a" };
const lib = { version: "7.1.2", contentHash: "a" };

// Nothing changed: the version stays.
assert.equal(after(node, "26.6.12", "a"), "26.6.13");
// A brand change, or an upstream patch: one past main.
assert.equal(after(node, "26.6.12", "b"), "26.6.14");
assert.equal(after(node, "26.6.14", "b"), "26.6.14");
// A new minor or major starts at 0, below the old minor's patch.
assert.equal(after(node, "26.7.0", "b"), "26.7.0");
assert.equal(after(node, "27.0.0", "b"), "27.0.0");

// A copy of a prerelease gets a plain version, which a range like 7.1 matches.
assert.equal(after(lib, "7.1.1-rc", "b"), "7.1.3");
assert.equal(after(lib, "7.1.1-rc", "a"), "7.1.2");
assert.equal(after(lib, "7.1.1", "b"), "7.1.3");
assert.equal(after(lib, "7.2.0-beta", "b"), "7.2.0");
assert.equal(after({ version: "7.2.0", contentHash: "a" }, "7.2.0-rc", "b"), "7.2.1");
assert.equal(after({ version: "7.2.1", contentHash: "a" }, "7.2.0", "b"), "7.2.2");

// A branch that regenerates bumps once: a further change, or undoing it, stays one past main.
const bumped = { version: "26.6.14", contentHash: "b" };
assert.equal(after(node, "26.6.12", "b", bumped), "26.6.14");
assert.equal(after(node, "26.6.12", "c", bumped), "26.6.14");
assert.equal(after(node, "26.6.12", "a", bumped), "26.6.13");

// After main bumped the same copy, regenerating a branch moves past main's.
assert.equal(after({ version: "26.6.14", contentHash: "m" }, "26.6.12", "c", bumped), "26.6.15");

// Without main (a shallow checkout), the committed package.json is the reference.
assert.equal(copyVersion({ upstream: "26.6.12", contentHash: "a", committed: node }), "26.6.13");
assert.equal(copyVersion({ upstream: "26.6.12", contentHash: "b", committed: node }), "26.6.14");
// A copy with no package.json yet, or none with a hash, starts its minor or moves past.
assert.equal(copyVersion({ upstream: "26.6.12", contentHash: "a" }), "26.6.0");
assert.equal(after({ version: "7.1.1-rc" }, "7.1.1-rc", "a"), "7.1.2");

assert.throws(() => copyVersion({ upstream: "latest", contentHash: "a" }), /latest is not a version/);

console.log("version checks passed");
