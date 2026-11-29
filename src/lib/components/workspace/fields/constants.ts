import type { ReadinessBadge } from '$lib/karl/readinessRows';

export const BADGE_CLASSES: Record<ReadinessBadge, string> = {
	populated: 'bg-sfds-green-l1 text-sfds-green',
	'ai-drafted': 'bg-sfds-blue-l1 text-sfds-action',
	mapped: 'bg-sfds-blue-l1 text-sfds-slate-l3',
	'needs-fix': 'bg-sfds-amber-l1 text-sfds-amber',
	unconfirmed: 'bg-muted text-sfds-slate-l3',
	unmapped: 'bg-muted text-sfds-slate-l3'
};

/**
 * The BACKEND's caps, not the proxy's.
 *
 * `build_scripts/ai/schemas.js` in HHVC_manager_review_current_tool_package
 * declares `fieldText: z.string().min(1).max(8000)` and
 * `instruction: z.string().max(2000).optional()`. This file previously read
 * 20,000 -- the proxy's own limit -- so anything between the two was waved
 * through to a 400 that `requestGeneration` flattens to a bare `API Error`.
 * Checked here so the reviewer gets a number instead.
 */
export const MAX_FIELD_TEXT_CHARS = 8_000;
export const MAX_INSTRUCTION_CHARS = 2_000;

export const PRESETS = [
	{
		label: 'Plain language',
		instruction:
			'Rewrite this text into simple plain language at a 6th-grade reading level. Keep every fact and every link.'
	},
	{
		label: 'Shorten',
		instruction:
			'Tighten this text. Remove filler and repetition without dropping any fact, instruction or link.'
	}
];
