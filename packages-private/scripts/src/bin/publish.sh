#!/bin/sh
# Publishes each package whose version isn't on npm yet, and skips the rest, so a rerun is safe.
# Runs in .github/workflows/release.yml after `pnpm test`, which builds the copies. Arguments go to
# `pnpm publish` (`pnpm exec branded-types-publish --dry-run` shows what a run would publish).
set -e
# From the repo's root, wherever it's called from, since pnpm links it into node_modules/.bin.
cd "$(dirname "$0")/../../../.."
err=$(mktemp)
# @branded-types/builtins first: the copies peer on its current version, and the guards depend on it.
# The bundle last, after the lib copies it depends on.
for dir in packages-public/builtins packages-public/guards packages-public/shim packages-public-generated/node packages-public-generated/lib-* packages-public-generated/lib; do
	name=$(node -p "require('./$dir/package.json').name")
	version=$(node -p "require('./$dir/package.json').version")
	# npm view fails with E404 both for a missing version and a missing package; any other failure
	# (the registry is down) stops the run rather than publishing blind.
	if npm view "$name@$version" version >/dev/null 2>"$err"; then
		echo "$name@$version is on npm, skipped"
		continue
	elif ! grep -q E404 "$err"; then
		cat "$err" >&2
		exit 1
	fi
	# A prerelease goes under its first identifier (7.1.1-rc under `rc`), which keeps `latest` on a
	# stable release; npm refuses a prerelease without a tag. While a package has no stable release, it
	# goes under `latest` instead: npm points `latest` at a package's first version and never moves it,
	# so an install without a version would keep getting that one.
	case $version in
	*-*)
		tag=${version#*-}
		tag=${tag%%.*}
		latest=$(npm view "$name" dist-tags.latest 2>/dev/null || true)
		case $latest in
		"" | *-*) tag=latest ;;
		esac
		;;
	*) tag=latest ;;
	esac
	# pnpm writes workspace: ranges as versions (the guards' dependency on @branded-types/builtins),
	# trades the job's OIDC token for a publish token as npm does, and attaches provenance when asked.
	# Its git checks refuse to publish from a branch other than main, a dirty tree, or a main behind
	# origin's; the build writes only ignored files.
	pnpm publish "./$dir" --tag "$tag" --provenance "$@"
done
