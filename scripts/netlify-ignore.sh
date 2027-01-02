#!/usr/bin/env bash
# Decides whether a change touches anything the Netlify build reads.
#
#   bash ./scripts/netlify-ignore.sh              netlify.toml's build.ignore
#   bash scripts/netlify-ignore.sh <from> <to>    exit 0 when from..to changes
#                                                 nothing the build reads
#
# Why: on a credit-based plan every successful PRODUCTION deploy costs 15
# credits, while deploy previews and branch deploys cost none. Most merges to
# main change only tests, docs, plans or tooling, and each one still published
# a byte-identical site.
#
# Netlify's contract is inverted from the usual one: exit 0 SKIPS the build,
# exit 1 builds. Every uncertain case here exits 1, so a mistake costs a deploy
# rather than a missed release:
#   - any context but production (previews are free, and reviewers use them)
#   - no CACHED_COMMIT_REF, or the same commit rebuilt on purpose
#   - git diff failing (a shallow clone without the cached commit, say)
#
# The list names what the build does NOT read, rather than what it does, so a
# new top-level path builds until someone decides otherwise. scripts/verify.sh
# uses the same list, so `verify:live` accepts a published commit that differs
# from main only here.
set -uo pipefail

NON_BUILD=(
	tests .claude .agents .github .vscode docs supabase scripts
	.impeccable .design-sync
	lefthook.yml commitlint.config.js _typos.toml knip.jsonc eslint.config.js
	prettier.config.js .prettierignore playwright.config.ts
	svelte-doctor.config.json skills-lock.json .mcp.json
	docker-compose.yml Dockerfile .dockerignore doppler-template.yaml
	.env.example corpus.lock .gitattributes .gitignore
)

# CLAUDE.md is agent guidance at any depth. Other Markdown under src/ still
# builds: the AI prompts bundle some of it.
pathspecs=(. ':(exclude,glob)*.md' ':(exclude,glob)**/CLAUDE.md')
for p in "${NON_BUILD[@]}"; do
	pathspecs+=(":(exclude)$p")
done

# Exit 0 when nothing outside NON_BUILD changed between the two commits.
build_inputs_unchanged() {
	git diff --quiet "$1" "$2" -- "${pathspecs[@]}"
}

if [ $# -eq 2 ]; then
	build_inputs_unchanged "$1" "$2"
	exit
fi

[ "${CONTEXT:-}" = production ] || exit 1
[ -n "${CACHED_COMMIT_REF:-}" ] && [ -n "${COMMIT_REF:-}" ] || exit 1
[ "$CACHED_COMMIT_REF" != "$COMMIT_REF" ] || exit 1

if build_inputs_unchanged "$CACHED_COMMIT_REF" "$COMMIT_REF"; then
	echo "Skipping production build: ${CACHED_COMMIT_REF:0:7}..${COMMIT_REF:0:7} changes only paths the build does not read."
	exit 0
fi
exit 1
