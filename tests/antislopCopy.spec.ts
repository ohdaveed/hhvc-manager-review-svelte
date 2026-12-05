import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const UI_AND_KARL_FILES = [
	'src/routes/login/+page.svelte',
	'src/lib/components/landing/AllPagesList.svelte',
	'src/lib/components/workspace/DecisionFooter.svelte',
	'src/lib/components/workspace/NoteSection.svelte',
	'src/lib/components/workspace/FieldsPanel.svelte',
	'src/lib/components/WhatToKnow.svelte',
	'src/lib/components/workspace/BlueprintGaps.svelte',
	'src/lib/components/workspace/BlueprintSlotCard.svelte',
	'src/lib/components/workspace/BlueprintView.svelte',
	'src/lib/components/workspace/SiteMapView.svelte',
	'src/lib/karl/handoff.ts',
	'src/lib/karl/placement.ts',
	'src/routes/sfgov-components/+page.svelte',
	'src/routes/sfgov-components/SpecimenChrome.svelte',
	'src/routes/sfgov-components/SpecimenContent.svelte'
];

function stripComments(source: string): string {
	return source
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/\/\*[\s\S]*?\*\//g, '')
		.replace(/^\s*\/\/.*$/gm, '');
}

describe('antislop copy hygiene (R-02, R-15)', () => {
	it('contains no non-comment em dashes across audited UI and Karl files', () => {
		for (const file of UI_AND_KARL_FILES) {
			const raw = fs.readFileSync(path.resolve(file), 'utf-8');
			const stripped = stripComments(raw);
			expect(stripped, file).not.toContain('—');
		}
	});

	it('uses specific SF.gov CTAs instead of "Learn more" in sfgov-components specimen', () => {
		const specimen = fs.readFileSync(
			path.resolve('src/routes/sfgov-components/+page.svelte'),
			'utf-8'
		);
		expect(specimen).not.toContain('Learn more');
		expect(specimen).toContain('View eligibility rules');
	});
});
