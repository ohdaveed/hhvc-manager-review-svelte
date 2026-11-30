#!/usr/bin/env bash
# PreToolUse (Bash): ask before a command that changes the hosted project or
# the published site. Every one of these reaches production from a laptop:
#
#   supabase db push / link / migration repair / db reset --linked
#       db push targets whatever `supabase link` set last -- there is no
#       per-command project flag -- and production is the only hosted project.
#   netlify deploy --prod
#       uploads a deploy with no commit_ref, superseding the commit-linked one.
#   netlify api lockDeploy / unlockDeploy / restoreSiteDeploy
#       changes which deploy visitors are served.
#   corpus:import
#       writes a corpus version to whatever SUPABASE_DB_URL names.
#
# The global guard-destructive.sh covers git and rm; it has no rule for these.
set -euo pipefail

cmd=$(jq -r '.tool_input.command // empty')
[ -z "$cmd" ] && exit 0

PATTERN='\bsupabase\s+(db\s+push|link\b|migration\s+repair|db\s+reset\b[^;&|]*--linked)|\bnetlify\s+deploy\b[^;&|]*--prod|\bnetlify\s+api\s+(lockDeploy|unlockDeploy|restoreSiteDeploy)\b|\b(bun|npm)\s+run\s+corpus:import\b|scripts/corpus-import\.ts'

echo "$cmd" | grep -qE "$PATTERN" || exit 0

reason="Reaches production (hosted Supabase or the published Netlify site) — confirm: $cmd"

if echo "$cmd" | grep -qE '\bsupabase\s'; then
	ref_file="${CLAUDE_PROJECT_DIR:-$PWD}/supabase/.temp/project-ref"
	if [ -f "$ref_file" ]; then
		reason="$reason (currently linked project: $(cat "$ref_file"))"
	else
		reason="$reason (no project linked in this checkout)"
	fi
fi

jq -n --arg reason "$reason" '{
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: "ask",
    permissionDecisionReason: $reason
  }
}'
