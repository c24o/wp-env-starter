#!/usr/bin/env bash
#
# Runs PHPCS on every plugin and theme (plugins/*, themes/*):
#   - with its own ruleset when it has one (like the .phpcs.xml.dist that
#     `wp scaffold plugin-tests` creates), run from its folder;
#   - otherwise with the root phpcs.xml.dist.
#
#   bin/phpcs-all.sh [phpcs options]          check
#   bin/phpcs-all.sh --fix [phpcbf options]   fix what can be fixed automatically
#
# Checks every package, even after a failure, and fails at the end if any failed.
# Usually run through `npm run lint:php` / `npm run format:php`.

set -u

root="$(cd "$(dirname "$0")/.." && pwd)"

tool=phpcs
if [ "${1:-}" = "--fix" ]; then
	tool=phpcbf
	shift
fi
bin="$root/vendor/bin/$tool"

failed=()

for dir in "$root"/plugins/*/ "$root"/themes/*/; do
	[ -d "$dir" ] || continue
	name="${dir#"$root"/}"
	name="${name%/}"

	ruleset=""
	for file in .phpcs.xml phpcs.xml .phpcs.xml.dist phpcs.xml.dist; do
		if [ -f "$dir$file" ]; then
			ruleset="$file"
			break
		fi
	done

	if [ -n "$ruleset" ]; then
		echo "> $name: $tool with $name/$ruleset"
		(cd "$dir" && "$bin" "$@")
	else
		echo "> $name: $tool with phpcs.xml.dist"
		(cd "$root" && "$bin" "$@" "$name")
	fi
	status=$?

	# phpcs: 0 = no problems. phpcbf: 0 = nothing to fix, 1 = fixed everything.
	if { [ "$tool" = phpcs ] && [ "$status" -ne 0 ]; } || [ "$status" -gt 1 ]; then
		failed+=("$name")
	fi
done

# The project's shared PHP test code, with the root ruleset.
if [ -d "$root/tests/phpunit" ]; then
	echo "> tests/phpunit: $tool with phpcs.xml.dist"
	(cd "$root" && "$bin" "$@" tests/phpunit)
	status=$?
	if { [ "$tool" = phpcs ] && [ "$status" -ne 0 ]; } || [ "$status" -gt 1 ]; then
		failed+=("tests/phpunit")
	fi
fi

if [ ${#failed[@]} -gt 0 ]; then
	echo "$tool found problems in: ${failed[*]}" >&2
	exit 1
fi
