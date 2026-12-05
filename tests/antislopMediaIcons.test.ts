import fs from 'node:fs';
import path from 'node:path';
import { render } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import PageHeader from '../src/lib/components/sfgov/ds/PageHeader.svelte';
import SiteFooter from '../src/lib/components/sfgov/ds/SiteFooter.svelte';
import Spotlight from '../src/lib/components/sfgov/ds/Spotlight.svelte';

describe('antislop media dimensions and AI icons (R-04, R-40)', () => {
	it('adds intrinsic dimensions and hero fetchpriority="high" to sfgov/ds images', () => {
		const header = render(PageHeader, {
			title: 'Test',
			image: '/sfgov/hero.jpg',
			imageAlt: ''
		});
		const heroImg = header.container.querySelector('img.ds-hero')!;
		expect(heroImg.getAttribute('width')).toBe('1440');
		expect(heroImg.getAttribute('height')).toBe('400');
		expect(heroImg.getAttribute('fetchpriority')).toBe('high');

		const body = createRawSnippet(() => ({ render: () => '<span>Body</span>' }));
		const spot = render(Spotlight, {
			title: 'Spot',
			image: '/sfgov/spot.jpg',
			children: body
		});
		const spotImg = spot.container.querySelector('img.ds-img')!;
		expect(spotImg.getAttribute('width')).toBe('420');
		expect(spotImg.getAttribute('height')).toBe('315');

		const footer = render(SiteFooter, {
			social: [{ label: 'X', href: '#', icon: '/sfgov/icons/x.svg' }]
		});
		const socialImg = footer.container.querySelector('img.ds-social-icon')!;
		expect(socialImg.getAttribute('width')).toBe('24');
		expect(socialImg.getAttribute('height')).toBe('24');
	});

	it('replaces Sparkles and decorative star glyphs with PencilLine and plain text', () => {
		for (const file of [
			'src/lib/components/workspace/ReviewToolbar.svelte',
			'src/lib/components/workspace/FieldsPanel.svelte',
			'src/lib/components/workspace/BlueprintHeader.svelte'
		]) {
			const src = fs.readFileSync(path.resolve(file), 'utf-8');
			expect(src, file).not.toContain('Sparkles');
			expect(src, file).toContain('PencilLine');
		}
		const css = fs.readFileSync(path.resolve('src/app.css'), 'utf-8');
		expect(css).not.toContain('✦');
		expect(css).toContain("content: 'Edit with AI' / ''");
	});
});
