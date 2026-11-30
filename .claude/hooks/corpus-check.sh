#!/usr/bin/env bash
# PostToolUse (Edit|Write|MultiEdit): after a change under src/lib/data/, check
# corpus.lock still matches the corpus. CI runs the same check (pr.yml), but
# only after a push; this reports it while the edit is still in hand.
#
# A mismatch during a run of edits is expected -- the message says to lock
# once the content work is done, not after every keystroke.
set -euo pipefail

f=$(jq -r '.tool_input.file_path // empty')
case "$f" in
*/src/lib/data/*) ;;
*) exit 0 ;;
esac

export PATH="$HOME/.bun/bin:$HOME/.local/bin:$PATH"
cd "${CLAUDE_PROJECT_DIR:-$PWD}"

if out=$(bun run --silent corpus:check 2>&1); then
	exit 0
fi

{
	echo "corpus:check failed after editing $f:"
	echo "$out" | tail -n 15
	echo "When the content edits are finished, run \`bun run corpus:lock\` and commit corpus.lock with them."
} >&2
exit 2
