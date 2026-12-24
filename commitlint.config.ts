// Conventional Commits for every commit, and for every PR title, which squash-merging makes the commit
// on main: release-please reads their types to pick each package's next version and write its
// CHANGELOG.md (release-please-config.json). `.husky/commit-msg` checks commits, and
// `.github/workflows/pr-title.yml` the PR titles.
export default {
	extends: ["@commitlint/config-conventional"],
	rules: {
		// A published package by its folder's name, or the part of the repo a change is in. A change to a
		// copy's brands is scoped by the copy it lands in (`node`, `lib`), not by `tables`.
		"scope-enum": [
			2,
			"always",
			[
				"builtins",
				"guards",
				"shim",
				"node",
				"lib",
				"tables",
				"scripts",
				"tests",
				"templates",
				"deps",
				"ci",
				"release",
			],
		],
		// Subjects name APIs and brands (`URL#href`, `AbsolutePath`), which the default's case rule refuses.
		"subject-case": [0],
		// PR titles can run longer than a terminal's width, like the history so far.
		"header-max-length": [2, "always", 120],
	},
};
