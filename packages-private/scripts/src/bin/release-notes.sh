#!/bin/sh
# Creates a GitHub release for each package family whose current version has none yet, and skips the
# rest, so a rerun is safe. Runs in .github/workflows/release.yml after packages-private/scripts/src/bin/publish.sh. One release
# each for @branded-types/builtins, @branded-types/guards, @branded-types/shim, @branded-types/node, and the lib copies with @branded-types/lib,
# which share one version. GitHub writes the notes from the pull requests merged since the family's
# previous release, sorted by label as .github/release.yml says.
set -e
# From the repo's root, wherever it's called from, since pnpm links it into node_modules/.bin.
cd "$(dirname "$0")/../../../.."
latest=--latest
for dir in packages-public/builtins packages-public/guards packages-public/shim packages-public-generated/node packages-public-generated/lib; do
	name=$(node -p "require('./$dir/package.json').name")
	version=$(node -p "require('./$dir/package.json').version")
	tag="${dir##*/}@$version"
	if gh release view "$tag" >/dev/null 2>&1; then
		echo "$tag has a release, skipped"
		latest=--latest=false
		continue
	fi
	# The family's newest release before this one, for where the notes start. Without one, the notes
	# would list every pull request ever merged.
	previous=$(gh release list --limit 1000 --json tagName --jq "[.[].tagName | select(startswith(\"${dir##*/}@\"))][0] // empty")
	set -- --title "$name $version" --target "${GITHUB_SHA:-main}" "$latest"
	case $version in *-*) set -- "$@" --prerelease ;; esac
	if [ -n "$previous" ]; then
		gh release create "$tag" "$@" --generate-notes --notes-start-tag "$previous"
	else
		gh release create "$tag" "$@" --notes "The first release with notes: [npm](https://www.npmjs.com/package/$name/v/$version)."
	fi
	# Only @branded-types/builtins is the repository's latest release.
	latest=--latest=false
done
