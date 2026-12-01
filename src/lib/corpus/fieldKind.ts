/**
 * Whether an edit target is a name, link or label rather than copy.
 *
 * The Fields panel's "Plain language" and "Shorten" presets ask for running
 * copy at a reading level, and on "Healthy Housing and Vector Control" or a
 * URL they ask for nonsense (audit, 2026-12-01). These are the targets they
 * are hidden on: agency names, URLs, button text, short labels, contact
 * details and table cells. Headings and titles are not on the list:
 * shortening a heading is a real request.
 *
 * Read from the field id's shape (see `extractFields` and the mockup's
 * `fieldId`s), because a resolved field carries no kind of its own.
 */
const LABEL_LEAVES = new Set(['url', 'button', 'label']);
const LABEL_ROOTS = new Set(['primaryAgency', 'partnerAgencies', 'contact']);

export function isLabelField(fieldId: string): boolean {
	const parts = fieldId.split('.');
	if (LABEL_ROOTS.has(parts[0])) return true;
	if (parts.includes('table')) return true;
	return LABEL_LEAVES.has(parts[parts.length - 1]);
}
