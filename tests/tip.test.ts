import { afterAll, beforeAll, describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import TipHarness from './TipHarness.svelte';

// jsdom has no ResizeObserver, and bits-ui's floating layer constructs one to
// place an open tip. Nothing here measures layout, so an inert one will do.
beforeAll(() => {
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		}
	);
});
afterAll(() => {
	vi.unstubAllGlobals();
});

/**
 * `Tip` replaced the toolbar's native `title` attributes, which never showed
 * on keyboard focus. These pin what the swap is for: the tip opens on focus
 * and describes its trigger, the trigger keeps its own name and click
 * handler, and no `title` is left behind to show a second tooltip.
 */
describe('Tip', () => {
	const setup = () => {
		const onclick = vi.fn();
		render(TipHarness, { text: 'Hide the Karl overlay (O)', onclick });
		return { onclick, trigger: screen.getByRole('button', { name: 'Karl overlay' }) };
	};

	it('opens on keyboard focus and describes the trigger', async () => {
		const { trigger } = setup();
		expect(trigger.hasAttribute('title')).toBe(false);

		await fireEvent.focus(trigger);
		const tip = await screen.findByRole('tooltip');

		expect(tip.textContent).toContain('Hide the Karl overlay (O)');
		expect(trigger.getAttribute('aria-describedby')).toBe(tip.id);
		// The tip describes; it does not rename the control.
		expect(trigger.getAttribute('aria-label')).toBe('Karl overlay');
	});

	it("keeps the trigger's own click handler", async () => {
		const { trigger, onclick } = setup();
		await fireEvent.click(trigger);
		expect(onclick).toHaveBeenCalledTimes(1);
	});
});
