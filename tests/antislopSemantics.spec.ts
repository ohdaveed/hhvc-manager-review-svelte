import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('antislop mobile viewport, tap targets, headings, and labels (R-03, R-39)', () => {
	it('uses dvh instead of vh on route shells', () => {
		for (const file of [
			'src/routes/review/+layout.svelte',
			'src/routes/+layout.svelte',
			'src/routes/+page.svelte',
			'src/routes/login/+page.svelte'
		]) {
			const src = fs.readFileSync(path.resolve(file), 'utf-8');
			expect(src, file).not.toMatch(/\b(?:min-)?h-screen\b/);
			expect(src, file).toMatch(/\b(?:min-)?h-dvh\b/);
		}
	});

	it('gives touch/mobile interactive controls >= 44px height (min-h-11 / max-lg:min-h-11)', () => {
		const files = [
			'src/lib/components/landing/AllPagesFilters.svelte',
			'src/lib/components/landing/ProgressSummary.svelte',
			'src/lib/components/landing/AllPagesRowList.svelte',
			'src/lib/components/workspace/AnalysisPanel.svelte',
			'src/lib/components/workspace/KarlPanel.svelte',
			'src/lib/components/workspace/FieldAssistantSection.svelte',
			'src/lib/components/workspace/FieldSuggestions.svelte',
			'src/lib/components/workspace/SelectedFieldsList.svelte',
			'src/lib/components/workspace/OtherUnsavedChanges.svelte'
		];
		for (const file of files) {
			const src = fs.readFileSync(path.resolve(file), 'utf-8');
			expect(src, file).toMatch(/\b(?:max-lg:)?min-h-11\b|\bh-11\b/);
		}
	});

	it('renders an h1 on root error page and removes sr-only from form labels', () => {
		const rootErr = fs.readFileSync(path.resolve('src/routes/+error.svelte'), 'utf-8');
		expect(rootErr).toContain('<h1');

		for (const [file, labelFor] of [
			['src/lib/components/landing/AllPagesFilters.svelte', 'page-search'],
			['src/lib/components/landing/AllPagesFilters.svelte', 'page-template'],
			['src/lib/components/workspace/QueuePinnedHeader.svelte', 'queue-filter'],
			['src/lib/components/workspace/BlueprintHeader.svelte', 'bp-page'],
			['src/lib/components/workspace/NoteSection.svelte', 'notes']
		]) {
			const src = fs.readFileSync(path.resolve(file), 'utf-8');
			const labelMatch = src.match(new RegExp(`<label[^>]*for="${labelFor}"[^>]*>`));
			expect(labelMatch, `${file} label for ${labelFor}`).toBeTruthy();
			expect(labelMatch![0], `${file} visible label for ${labelFor}`).not.toContain('sr-only');
		}
	});
});
