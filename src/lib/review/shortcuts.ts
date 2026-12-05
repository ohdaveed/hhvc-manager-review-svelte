/**
 * Single-key workspace shortcuts (Shift+A/R/B/U decisions, `]` next undecided, `\` queue, `E` AI edit, `K` Karl, `O` overlay).
 * Decisions require Shift and an active footer, ignore typing/modifier keys, and obey `shortcutsOn` (WCAG 2.1.4).
 */
import type { ReviewStatus } from '#lib/review/statusLabels.ts';

export const DECISION_KEYS: Readonly<Record<string, ReviewStatus>> = {
	a: 'approved',
	r: 'revise',
	b: 'blocked',
	u: 'needs-review'
};

export const NEXT_UNDECIDED_KEY = ']';
export const QUEUE_KEY = '\\';

const TYPING =
	'input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="textbox"], [role="combobox"]';

/**
 * Whether a keydown is a bare key press meant for the workspace, not for
 * something the reviewer is typing into or a browser command.
 */
export function isPlainKey(event: KeyboardEvent): boolean {
	if (event.defaultPrevented || event.repeat) return false;
	if (event.ctrlKey || event.metaKey || event.altKey) return false;
	const target = event.target;
	return !(target instanceof Element && target.closest(TYPING));
}

/**
 * The decision a key press asks for: Shift plus one of `DECISION_KEYS`, on a
 * press `isPlainKey` accepts. A bare letter asks for nothing.
 */
export function decisionFor(event: KeyboardEvent): ReviewStatus | undefined {
	if (!event.shiftKey || !isPlainKey(event)) return undefined;
	return DECISION_KEYS[event.key.toLowerCase()];
}
