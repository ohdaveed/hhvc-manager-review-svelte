/**
 * Helpers for the Karl rebuild walkthrough drawer.
 */
import type { WalkthroughStep } from '$lib/karl/walkthrough';

/**
 * Split a value label like `Then add an Image block — alt text` into the
 * group it belongs to and its own name, so three image values read as one
 * "Then add an Image block" heading over File / Alt text / Attribution
 * rather than the same prefix three times. Display only: the copy state
 * and the accessible name keep the full label.
 */
export function labelParts(label: string): { group: string; name: string } {
	const at = label.indexOf(' — ');
	if (at < 0) return { group: '', name: label };
	const name = label.slice(at + 3);
	return { group: label.slice(0, at), name: name.charAt(0).toUpperCase() + name.slice(1) };
}

/**
 * A row's badge when there is nothing to paste, so an editor can see which
 * steps those are without opening each one. Named by what the step asks
 * for: a chooser and a gap are not blanks, and calling them "Empty" would
 * invite skipping a field Karl will not save without.
 */
export function badgeFor(step: WalkthroughStep): { text: string; tone: string } | null {
	if (step.values.length > 0) return null;
	if (step.outcome === 'CHOOSE') return { text: 'Choose', tone: 'choose' };
	if (step.outcome === 'FLAG')
		return step.severity === 'blocking'
			? { text: 'Blocking', tone: 'blocking' }
			: { text: 'Decide', tone: 'advisory' };
	return { text: 'Empty', tone: 'empty' };
}

/**
 * Write plain, unstyled text to the clipboard; returns false when permission-gated
 * or unavailable over plain http so the drawer stays alive mid-rebuild.
 */
export async function copyPlainText(value: string): Promise<boolean> {
	try {
		await navigator.clipboard.writeText(value);
		return true;
	} catch {
		return false;
	}
}
