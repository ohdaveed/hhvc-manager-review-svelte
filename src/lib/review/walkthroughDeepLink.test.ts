/**
 * The walkthrough's deep link, as a state machine: the URL opens the view
 * once, only when the page exists and the layout has armed it, and the URL is
 * corrected only after the router is ready.
 */
import { describe, it, expect } from 'vitest';
import {
	arm,
	initialDeepLink,
	navigated,
	opened,
	shouldOpen,
	urlIsStale,
	type DeepLinkState
} from './walkthroughDeepLink';

/** Drives the machine the way the layout's effect does, counting the opens. */
function driver() {
	let state = initialDeepLink();
	let opens = 0;
	const settle = (pageExists: boolean) => {
		if (!shouldOpen(state, pageExists)) return;
		state = opened(state);
		opens++;
	};
	return {
		arm: () => (state = arm(state)),
		navigate: (wants: boolean) => (state = navigated(state, wants)),
		settle,
		get opens() {
			return opens;
		},
		get state() {
			return state;
		}
	};
}

describe('URL -> view', () => {
	it('waits for the page, then opens exactly once', () => {
		const link = driver();
		link.arm();
		link.navigate(true);
		// A draft route renders before its draft has loaded.
		link.settle(false);
		link.settle(false);
		expect(link.opens).toBe(0);

		link.settle(true);
		expect(link.opens).toBe(1);
		// The effect re-runs on every later change; the request is spent.
		link.settle(true);
		link.settle(true);
		expect(link.opens).toBe(1);
	});

	it('does nothing when the URL does not ask', () => {
		const link = driver();
		link.arm();
		link.navigate(false);
		link.settle(true);
		expect(link.opens).toBe(0);
	});

	it('opens again for a later navigation that asks again', () => {
		const link = driver();
		link.arm();
		link.navigate(true);
		link.settle(true);
		link.navigate(false);
		link.settle(true);
		link.navigate(true);
		link.settle(true);
		expect(link.opens).toBe(2);
	});

	it('drops a pending request when the reviewer navigates on without the parameter', () => {
		const link = driver();
		link.arm();
		link.navigate(true);
		link.settle(false);
		link.navigate(false);
		link.settle(true);
		expect(link.opens).toBe(0);
	});

	it('does not open before the layout has armed it, whichever comes first', () => {
		// The navigation arrives before the rail state is read ...
		const early = driver();
		early.navigate(true);
		early.settle(true);
		expect(early.opens).toBe(0);
		early.arm();
		early.settle(true);
		expect(early.opens).toBe(1);

		// ... and after it. Either order ends in one open, after arming.
		const late = driver();
		late.arm();
		late.settle(true);
		expect(late.opens).toBe(0);
		late.navigate(true);
		late.settle(true);
		expect(late.opens).toBe(1);
	});
});

describe('view -> URL', () => {
	const ready: DeepLinkState = navigated(initialDeepLink(), false);

	it('never corrects the URL before the router is ready', () => {
		const before = arm(initialDeepLink());
		expect(urlIsStale(before, true, false)).toBe(false);
		expect(urlIsStale(before, false, true)).toBe(false);
	});

	it('is ready from the first navigation, armed or not', () => {
		expect(initialDeepLink().routerReady).toBe(false);
		expect(ready.routerReady).toBe(true);
	});

	it('adds the parameter on entering and strips it on leaving', () => {
		expect(urlIsStale(ready, true, false)).toBe(true);
		expect(urlIsStale(ready, false, true)).toBe(true);
	});

	it('leaves a URL that already agrees with the view alone', () => {
		expect(urlIsStale(ready, true, true)).toBe(false);
		expect(urlIsStale(ready, false, false)).toBe(false);
	});

	it('stays ready across later navigations', () => {
		expect(navigated(navigated(ready, true), false).routerReady).toBe(true);
	});
});
