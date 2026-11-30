#!/usr/bin/env bash
# PostToolUse, two triggers:
#
#   Edit|Write|MultiEdit on supabase/migrations/*.sql
#       Remind that the merge is the apply. The Supabase GitHub App applies
#       pending migrations to production on the merge commit, and nothing in
#       .github/ shows it. No audit runs here: an edited file is not yet in the
#       database, so auditing now would report on the schema before it.
#
#   Bash `supabase migration up` or `supabase db reset` (local, not --linked)
#       The migration is now in the local stack, so audit it. The hosted
#       projects' default privileges grant EXECUTE on every new function to
#       anon and authenticated; audit:privileges is what notices.
set -euo pipefail

input=$(cat)
tool=$(jq -r '.tool_name // empty' <<<"$input")

emit_context() {
	jq -n --arg ctx "$1" '{
    hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: $ctx }
  }'
}

if [ "$tool" != "Bash" ]; then
	f=$(jq -r '.tool_input.file_path // empty' <<<"$input")
	case "$f" in
	*/supabase/migrations/*.sql) ;;
	*) exit 0 ;;
	esac
	emit_context "Migration edited: $f. Merging to main applies it to PRODUCTION (Supabase GitHub App, kiynekyzqxneepjipqhg) with no command run. Apply it locally (\`supabase migration up\`) — this hook then runs \`bun run audit:privileges --local\` — and check what is pending against production before merging."
	exit 0
fi

cmd=$(jq -r '.tool_input.command // empty' <<<"$input")
echo "$cmd" | grep -qE '\bsupabase\s+(migration\s+up|db\s+reset)\b' || exit 0
echo "$cmd" | grep -qE -- '--linked|--db-url' && exit 0

# Local stack down: nothing to audit, and no reason to block on it.
timeout 2 bash -c '</dev/tcp/127.0.0.1/54322' 2>/dev/null || exit 0

export PATH="$HOME/.bun/bin:$HOME/.local/bin:$PATH"
cd "${CLAUDE_PROJECT_DIR:-$PWD}"

if out=$(bun run --silent audit:privileges --local 2>&1); then
	emit_context "audit:privileges --local after \`$cmd\`:
$out"
	exit 0
fi

{
	echo "audit:privileges --local failed after \`$cmd\`:"
	echo "$out" | tail -n 25
	echo "Revoke EXECUTE from anon and authenticated (or move the function out of public) before merging."
} >&2
exit 2
