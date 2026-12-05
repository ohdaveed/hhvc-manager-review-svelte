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

	it('gives secondary workspace actions and blueprint controls >= 44px touch height at <= 1024px', () => {
		const karlPanel = fs.readFileSync(
			path.resolve('src/lib/components/workspace/KarlPanel.svelte'),
			'utf-8'
		);
		expect(karlPanel).toMatch(
			/<button(?:(?!<button)[\s\S])*?max-lg:min-h-11(?:(?!<button)[\s\S])*?d\.fieldId/
		);

		const yourChanges = fs.readFileSync(
			path.resolve('src/lib/components/workspace/YourChanges.svelte'),
			'utf-8'
		);
		expect(yourChanges).toMatch(
			/<button(?:(?!<button)[\s\S])*?min-h-11(?:(?!<button)[\s\S])*?entry\.fieldId/
		);

		const decisionFooter = fs.readFileSync(
			path.resolve('src/lib/components/workspace/DecisionFooter.svelte'),
			'utf-8'
		);
		expect(decisionFooter).toMatch(
			/<Button(?:(?!<Button)[\s\S])*?max-lg:min-h-11(?:(?!<Button)[\s\S])*?onclick=\{addToReview\}/
		);
		expect(decisionFooter).toMatch(
			/<button(?:(?!<button)[\s\S])*?max-lg:min-h-11(?:(?!<button)[\s\S])*?onclick=\{onShowKarl\}/
		);
		expect(decisionFooter).toMatch(
			/<button(?:(?!<button)[\s\S])*?max-lg:min-h-11(?:(?!<button)[\s\S])*?data-testid="decision-undo"/
		);

		const noteSection = fs.readFileSync(
			path.resolve('src/lib/components/workspace/NoteSection.svelte'),
			'utf-8'
		);
		expect(noteSection).toMatch(
			/<button(?:(?!<button)[\s\S])*?max-lg:min-h-11(?:(?!<button)[\s\S])*?onclick=\{retryNotes\}/
		);

		const reviewQueue = fs.readFileSync(
			path.resolve('src/lib/components/workspace/ReviewQueue.svelte'),
			'utf-8'
		);
		expect(reviewQueue).toMatch(
			/<Button(?:(?!<Button)[\s\S])*?max-lg:min-h-11(?:(?!<Button)[\s\S])*?onclick=\{retry\}/
		);

		const blueprintSlotCss = fs.readFileSync(
			path.resolve('src/lib/components/workspace/blueprint-slot.css'),
			'utf-8'
		);
		expect(blueprintSlotCss).toMatch(
			/@media\s*\(max-width:\s*1024px\)\s*\{[\s\S]*?\.bp-show\s*\{[^}]*min-height:\s*44px\s*;/
		);

		const blueprintViewCss = fs.readFileSync(
			path.resolve('src/lib/components/workspace/blueprint-view.css'),
			'utf-8'
		);
		expect(blueprintViewCss).toMatch(
			/@media\s*\(max-width:\s*1024px\)\s*\{[\s\S]*?\.bp-url-copy\s*\{[^}]*min-height:\s*44px\s*;/
		);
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
