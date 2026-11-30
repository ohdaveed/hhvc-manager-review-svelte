#!/usr/bin/env bash
# SessionStart: say which Supabase target local development points at.
#
# Pointed at the hosted project, the dev sign-in is rejected and every
# `TO authenticated` read returns nothing -- while the mockups still render
# from the static corpus, so the app looks fine. env:status is the only thing
# that says so, and it prints targets by URL and project ref, never a key.
set -uo pipefail

export PATH="$HOME/.bun/bin:$HOME/.local/bin:$PATH"
cd "${CLAUDE_PROJECT_DIR:-$PWD}" || exit 0
command -v bun >/dev/null 2>&1 || exit 0

out=$(timeout 10 bun scripts/env-target.ts status 2>&1) || true
[ -n "$out" ] && printf 'Supabase target (bun run env:status):\n%s\n' "$out"
exit 0
