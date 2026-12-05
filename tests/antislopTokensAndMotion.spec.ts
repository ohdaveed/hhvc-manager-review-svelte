import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

function contrastRatio(fgHex: string, bgHex: string): number {
	const rel = (hex: string) => {
		const [r, g, b] = [1, 3, 5].map((i) => {
			const c = parseInt(hex.slice(i, i + 2), 16) / 255;
			return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
		});
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	const l1 = rel(fgHex);
	const l2 = rel(bgHex);
	return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe('antislop contrast tokens, cursors, and reduced motion (R-19, R-25, R-39)', () => {
	const appCss = () => fs.readFileSync(path.resolve('src/app.css'), 'utf-8');
	const themeCss = () => fs.readFileSync(path.resolve('src/css/theme.css'), 'utf-8');

	it('sets --destructive and --border to WCAG AA passing values', () => {
		const css = appCss();
		expect(css).toMatch(/--destructive:\s*#b7202e\s*;/i);
		expect(css).toMatch(/--border:\s*oklch\(0\.64\s+0\s+0\)\s*;/);
		expect(contrastRatio('#b7202e', '#ffffff')).toBeGreaterThanOrEqual(4.5);
		expect(contrastRatio('#b7202e', '#f5f5f5')).toBeGreaterThanOrEqual(4.5);
		expect(contrastRatio('#8c8c8c', '#f5f5f5')).toBeGreaterThanOrEqual(3.0);
	});

	it('updates light-mode --status-*-border tokens in theme.css to clear 3:1 on white', () => {
		const css = themeCss();
		expect(css).toMatch(/--status-approved-border:\s*var\(--sfds-color-green-l3\)\s*;/);
		expect(css).toMatch(/--status-edits-border:\s*#a84b00\s*;/);
		expect(css).toMatch(/--status-revise-border:\s*var\(--sfds-color-purple-l3\)\s*;/);
		expect(css).toMatch(/--status-pending-border:\s*var\(--sfds-color-slate-l2\)\s*;/);
	});

	it('defines base-layer pointer/not-allowed cursors and neutralizes disabled Button hover/active', () => {
		const css = appCss();
		expect(css).toContain('cursor: pointer;');
		expect(css).toContain('cursor: not-allowed;');
		expect(css).toMatch(/\[data-slot='button'\]:disabled\s*\{[\s\S]*pointer-events:\s*auto/);
		expect(css).toMatch(/\[data-slot='button'\]:disabled:active\s*\{[\s\S]*transform:\s*none/);

		const siteButton = fs.readFileSync(
			path.resolve('src/lib/components/sfgov/ds/SiteButton.svelte'),
			'utf-8'
		);
		expect(siteButton).toMatch(/\.ds-btn:disabled\s*\{[\s\S]*cursor:\s*not-allowed\s*;/);

		const disabledCursors: [string, RegExp][] = [
			[
				'src/lib/components/sfgov/ds/ChoiceGroup.svelte',
				/\.ds-row\.is-disabled\s*\{[^}]*cursor:\s*not-allowed\s*;/
			],
			[
				'src/lib/components/sfgov/ds/Dropdown.svelte',
				/\.ds-select:disabled\s*\{[^}]*cursor:\s*not-allowed\s*;/
			],
			[
				'src/lib/components/workspace/SiteMapView.svelte',
				/\.link:disabled\s*\{[^}]*cursor:\s*not-allowed\s*;/
			]
		];
		for (const [file, pattern] of disabledCursors) {
			const src = fs.readFileSync(path.resolve(file), 'utf-8');
			expect(src, file).toMatch(pattern);
			expect(src, file).not.toMatch(/cursor:\s*default\s*;/);
		}
	});

	it('honors prefers-reduced-motion and removes animate-pulse from draft dots', () => {
		const layout = fs.readFileSync(path.resolve('src/routes/+layout.svelte'), 'utf-8');
		expect(layout).toContain('prefers-reduced-motion: reduce');
		expect(appCss()).toContain('@media (prefers-reduced-motion: reduce)');

		const landingRows = fs.readFileSync(
			path.resolve('src/lib/components/landing/AllPagesRowList.svelte'),
			'utf-8'
		);
		const queueRows = fs.readFileSync(
			path.resolve('src/lib/components/review/PageRow.svelte'),
			'utf-8'
		);
		expect(landingRows).not.toContain('animate-pulse');
		expect(queueRows).not.toContain('animate-pulse');
	});
});
