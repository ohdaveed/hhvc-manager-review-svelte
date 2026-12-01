/**
 * The words a page's type is shown as: the mockup's type pill and the review
 * queue's rows, so a reviewer reads the same term in both. The landing page's
 * "Template" column deliberately keeps the corpus type name -- it names the
 * Karl template, a different thing from sf.gov's type pill.
 *
 * The label live sf.gov prints in the type pill, measured 2026-11-22. Agency
 * pages print an empty pill and Campaign, Report, Resource Collection and
 * About us had no live example, so those keep the corpus type name.
 */
const TYPE_LABELS: Record<string, string> = {
	Transaction: 'Service',
	Information: 'Info Page',
	'Step by step': 'Step-by-step'
};

/** The shown label for a corpus `type`, or `undefined` when there is none. */
export function pageTypeLabel(type: string | undefined | null): string | undefined {
	if (!type) return undefined;
	return TYPE_LABELS[type] ?? type;
}
