/**
 * Single-key shortcuts for the review workspace.
 *
 * | Key     | Does                                 | Where it is handled |
 * | ------- | ------------------------------------ | ------------------- |
 * | Shift+A | Approved                             | `DecisionFooter`    |
 * | Shift+R | Needs revision                       | `DecisionFooter`    |
 * | Shift+B | Blocked                              | `DecisionFooter`    |
 * | Shift+U | Undecided                            | `DecisionFooter`    |
 * | ]       | Next undecided page                  | `DecisionFooter`    |
 * | \       | Open or close the page queue         | review layout       |
 * | E       | Edit with AI (Fix > Fields)          | review layout       |
 * | K       | Build in Karl, and back to Review    | review layout       |
 * | O       | The Karl overlay on the mockup       | review layout       |
 *
 * Ctrl/Cmd+K opens the command palette. It needs a modifier, so it is not a
 * single-key shortcut, dictation cannot type it, and it stays on with the
 * switch below off.
 *
 * A decision is the one thing this tool exists to record, so a key that makes
 * one is deliberately narrow:
 *
 * - It works only while the decision control is ON SCREEN (the panel handles
 *   it, and checks it is visible), so the reviewer always sees the control
 *   change and its "Saved" receipt. A key that recorded a decision from a tab
 *   where nothing showed it would be a way to approve a page by accident.
 * - It needs Shift. A bare A, R or B used to decide, and a single stray key
 *   -- focus on an edit target while showing a page to the manager -- recorded
 *   "Blocked" (critique, 2026-12-01). The other keys stay bare: none of them
 *   writes anything.
 * - It never fires while typing: not in a text field, a select or an editable
 *   region, and not with Ctrl, Alt or Cmd held, which belong to the browser.
 * - The panel also refuses it while presenting and while the page has unsaved
 *   changes, the two states in which its buttons are off too.
 * - It can be turned off (`pageStore.shortcutsOn`). WCAG 2.1.4 requires that of
 *   any shortcut made of a single character, because speech input types
 *   characters: a dictated word would otherwise run as a string of commands.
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
