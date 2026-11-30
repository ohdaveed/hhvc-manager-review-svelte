import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fitFrame, isChanged, pageStore } from '../src/lib/stores/pageData.svelte.js';

describe('Page Data Store', () => {
	it('should initialize with all ported pages', () => {
		expect(pageStore.pages.length).toBeGreaterThan(0);
	});

	it('should allow adding a page', () => {
		const initialCount = pageStore.pages.length;
		pageStore.addPage({ id: 'test-page', title: 'Test Page' });
		expect(pageStore.pages.length).toBe(initialCount + 1);
		expect(pageStore.pages[pageStore.pages.length - 1].id).toBe('test-page');
	});
});

describe('section selection', () => {
	beforeEach(() => {
		pageStore.clearSelection();
		pageStore.clearSectionSelection();
		pageStore.enterPage(undefined);
	});

	it('is a different selection kind -- picking a section clears the field selection', () => {
		pageStore.select('title');
		pageStore.selectSection('what-we-do');
		expect(pageStore.selectedSectionKey).toBe('what-we-do');
		expect(pageStore.selectedFieldIds).toEqual([]);
	});

	it('and picking a field clears the section selection', () => {
		pageStore.selectSection('what-we-do');
		pageStore.select('title');
		expect(pageStore.selectedSectionKey).toBeUndefined();
	});

	it('drops the selection when the page changes', () => {
		pageStore.enterPage('page-a');
		pageStore.selectSection('what-we-do');

		pageStore.enterPage('page-b');

		expect(pageStore.selectedSectionKey).toBeUndefined();
	});
});

describe('fitFrame', () => {
	it('scales a desktop layout down to a pane narrower than 1024px', () => {
		const frame = fitFrame(683);
		expect(frame?.width).toBe(1024);
		expect(frame?.scale).toBeCloseTo(683 / 1024);
	});

	it('sets no frame when the pane already fits a desktop layout', () => {
		expect(fitFrame(1024)).toBeNull();
		expect(fitFrame(1300)).toBeNull();
	});

	it('reflows below half desktop size while the pane is still phone-wide', () => {
		expect(fitFrame(512)).toEqual({ width: 1024, scale: 0.5 });
		expect(fitFrame(511)).toBeNull();
		expect(fitFrame(390)).toBeNull();
	});

	it('zooms a real phone width into a pane narrower than any phone', () => {
		const frame = fitFrame(278);
		expect(frame?.width).toBe(390);
		expect(frame?.scale).toBeCloseTo(278 / 390);
	});

	it('sets no frame before the pane has been measured', () => {
		expect(fitFrame(0)).toBeNull();
	});
});

describe('rails', () => {
	beforeEach(() => {
		localStorage.clear();
		if (pageStore.presenting) pageStore.togglePresent();
	});
	afterEach(() => localStorage.clear());

	// The page and its decision are the work, so the workspace opens on them:
	// the queue collapsed, the review panel open, at every desktop width.
	it('opens with the queue collapsed and the review panel open', () => {
		pageStore.railCollapsed = { queue: false, panel: true };
		pageStore.loadRailState();
		expect(pageStore.railCollapsed).toEqual({ queue: true, panel: false });
		// A default, not a choice: nothing is written until the reviewer toggles.
		expect(localStorage.getItem('hhvc:railCollapsed')).toBeNull();
	});

	it('opening the queue closes the review panel, and the choice is recorded', () => {
		pageStore.railCollapsed = { queue: true, panel: false };
		pageStore.toggleRail('queue');
		expect(pageStore.railCollapsed).toEqual({ queue: false, panel: true });
		expect(JSON.parse(localStorage.getItem('hhvc:railCollapsed') ?? '')).toEqual({
			queue: false,
			panel: true
		});
	});

	it('opening the review panel closes the queue', () => {
		pageStore.railCollapsed = { queue: false, panel: true };
		pageStore.toggleRail('panel');
		expect(pageStore.railCollapsed).toEqual({ queue: true, panel: false });
	});

	// Exclusive is about opening. Closing the open rail leaves both collapsed,
	// for a wide look at the page, and never springs the other one open.
	it('closing a rail leaves the other as it was', () => {
		pageStore.railCollapsed = { queue: true, panel: false };
		pageStore.toggleRail('panel');
		expect(pageStore.railCollapsed).toEqual({ queue: true, panel: true });
	});

	it("keeps the reviewer's recorded choice over the default", () => {
		localStorage.setItem('hhvc:railCollapsed', JSON.stringify({ queue: false, panel: true }));
		pageStore.loadRailState();
		expect(pageStore.railCollapsed).toEqual({ queue: false, panel: true });
	});

	// "Rethink section" does its work in the panel. With the panel collapsed the
	// click selected the section and showed nothing at all.
	it('choosing a section to rethink opens the review panel', () => {
		pageStore.railCollapsed = { queue: false, panel: true };
		pageStore.selectSection('what-to-do');
		expect(pageStore.railCollapsed).toEqual({ queue: true, panel: false });
		pageStore.clearSectionSelection();
	});

	// Saved on a wide window: a layout this window cannot hold loads as the
	// default. (jsdom has no matchMedia, so it counts as narrow.)
	it('loads a saved "both open" as the default on a narrow window', () => {
		localStorage.setItem('hhvc:railCollapsed', JSON.stringify({ queue: false, panel: false }));
		pageStore.railCollapsed = { queue: true, panel: true };
		pageStore.loadRailState();
		expect(pageStore.railCollapsed).toEqual({ queue: true, panel: false });
	});
});

describe('rails on a window wide enough for both', () => {
	beforeEach(() => {
		localStorage.clear();
		if (pageStore.presenting) pageStore.togglePresent();
		vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('min-width: 1600px') }));
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		localStorage.clear();
	});

	// The queue is how a reviewer moves on; on a wide window that no longer
	// costs them the panel where the AI and Karl tools are.
	it('opening the queue keeps the review panel open', () => {
		pageStore.railCollapsed = { queue: true, panel: false };
		pageStore.toggleRail('queue');
		expect(pageStore.railCollapsed).toEqual({ queue: false, panel: false });
	});

	it('keeps a saved "both open"', () => {
		localStorage.setItem('hhvc:railCollapsed', JSON.stringify({ queue: false, panel: false }));
		pageStore.loadRailState();
		expect(pageStore.railCollapsed).toEqual({ queue: false, panel: false });
	});

	it('folds the queue, unsaved, when the window narrows', () => {
		pageStore.railCollapsed = { queue: true, panel: false };
		pageStore.toggleRail('queue');
		vi.stubGlobal('matchMedia', () => ({ matches: false }));
		pageStore.fitRailsToWindow();
		expect(pageStore.railCollapsed).toEqual({ queue: true, panel: false });
		expect(JSON.parse(localStorage.getItem('hhvc:railCollapsed') ?? '')).toEqual({
			queue: false,
			panel: false
		});
	});
});

describe('present', () => {
	beforeEach(() => {
		localStorage.clear();
		if (pageStore.presenting) pageStore.togglePresent();
		if (pageStore.mode === 'walkthrough') pageStore.exitWalkthrough();
		pageStore.railCollapsed = { queue: false, panel: true };
	});

	// Both rails collapsed is what gives Fit a pane wider than the 1024px
	// desktop layout, so the page renders at 100% instead of ~70% at 1440.
	it('collapses both rails, and restores them as they were on the way out', () => {
		pageStore.togglePresent();
		expect(pageStore.presenting).toBe(true);
		expect(pageStore.railCollapsed).toEqual({ queue: true, panel: true });

		pageStore.togglePresent();
		expect(pageStore.presenting).toBe(false);
		expect(pageStore.railCollapsed).toEqual({ queue: false, panel: true });
	});

	it('is not persisted as a rail choice', () => {
		pageStore.togglePresent();
		expect(localStorage.getItem('hhvc:railCollapsed')).toBeNull();
	});

	it('ends when the reviewer opens a rail by hand, keeping that rail open', () => {
		pageStore.togglePresent();
		pageStore.toggleRail('queue');
		expect(pageStore.presenting).toBe(false);
		expect(pageStore.railCollapsed).toEqual({ queue: false, panel: true });
	});

	it('hands over to the walkthrough, which restores the pre-Present rails on exit', () => {
		pageStore.togglePresent();
		pageStore.enterWalkthrough();
		expect(pageStore.presenting).toBe(false);
		expect(pageStore.railCollapsed).toEqual({ queue: true, panel: true });

		pageStore.exitWalkthrough();
		expect(pageStore.railCollapsed).toEqual({ queue: false, panel: true });
	});
});

describe('unsaved changes', () => {
	const A = () => pageStore.pages[0];
	const B = () => pageStore.pages[1];
	let titleA: string;
	let titleB: string;

	beforeEach(() => {
		pageStore.enterPage(undefined);
		pageStore.unsavedChanges = {};
		titleA = A().title;
		titleB = B().title;
		pageStore.enterPage(A().id);
		pageStore.select('title');
	});

	afterEach(() => {
		pageStore.unsavedChanges = {};
		A().title = titleA;
		B().title = titleB;
	});

	it('shows the unsaved change on the page as it is typed and remembers the original', () => {
		expect(pageStore.setChange(A().id, 'title', 'Typed')).toBe(true);
		expect(A().title).toBe('Typed');
		expect(pageStore.getChange(A().id, 'title')).toEqual({
			pageId: A().id,
			fieldId: 'title',
			original: titleA,
			value: 'Typed'
		});
		pageStore.setChange(A().id, 'title', 'Typed more');
		expect(pageStore.getChange(A().id, 'title')?.original).toBe(titleA);
		expect(pageStore.hasUnsavedChange(A().id, 'title')).toBe(true);
	});

	it('is not dirty when typed back to the original', () => {
		pageStore.setChange(A().id, 'title', 'Typed');
		pageStore.setChange(A().id, 'title', titleA);
		expect(pageStore.hasUnsavedChange(A().id, 'title')).toBe(false);
	});

	it('cancel restores the original copy', () => {
		pageStore.setChange(A().id, 'title', 'Typed');
		pageStore.cancelChange(A().id, 'title');
		expect(A().title).toBe(titleA);
		expect(pageStore.getChange(A().id, 'title')).toBeUndefined();
	});

	it('forget keeps the typed copy on the page', () => {
		pageStore.setChange(A().id, 'title', 'Saved copy');
		pageStore.forgetChange(A().id, 'title');
		expect(A().title).toBe('Saved copy');
		expect(pageStore.getChange(A().id, 'title')).toBeUndefined();
	});

	it('writes nothing for a field that does not resolve', () => {
		expect(pageStore.setChange(A().id, 'sections.nope.paragraphs.0', 'x')).toBe(false);
		expect(pageStore.unsavedChanges).toEqual({});
	});

	it('keeps unsaved changes for the same field id on two pages apart', () => {
		pageStore.setChange(A().id, 'title', 'Typed on A');
		pageStore.enterPage(B().id);
		pageStore.select('title');
		pageStore.setChange(B().id, 'title', 'Typed on B');
		expect(pageStore.getChange(A().id, 'title')?.original).toBe(titleA);
		expect(pageStore.getChange(B().id, 'title')?.original).toBe(titleB);
		pageStore.cancelChange(A().id, 'title');
		expect(A().title).toBe(titleA);
		expect(B().title).toBe('Typed on B');
	});

	it.each([
		['clearing the selection', () => pageStore.clearSelection()],
		['replacing the selection', () => pageStore.select('summary')],
		['shift-clicking the field off', () => pageStore.select('title', true)],
		['selecting a section', () => pageStore.selectSection('any')],
		['changing page', () => pageStore.enterPage(B().id)]
	])('keeps unsaved typing on %s', (_label, act) => {
		pageStore.setChange(A().id, 'title', 'Unsaved');
		act();
		expect(A().title).toBe('Unsaved');
		expect(pageStore.hasUnsavedChange(A().id, 'title')).toBe(true);
	});

	it('drops an unsaved change that changes nothing once the selection moves off it', () => {
		pageStore.setChange(A().id, 'title', 'Typed');
		pageStore.setChange(A().id, 'title', titleA);
		pageStore.select('summary');
		expect(pageStore.getChange(A().id, 'title')).toBeUndefined();
		expect(A().title).toBe(titleA);
	});

	it('counts unsaved changes here and on other pages', () => {
		pageStore.setChange(A().id, 'title', 'Unsaved');
		expect(pageStore.unsavedChangesOn(A().id).map((d) => d.fieldId)).toEqual(['title']);
		expect(pageStore.unsavedChangesElsewhere(A().id)).toBe(0);
		expect(pageStore.unsavedChangesElsewhere(B().id)).toBe(1);
	});

	it("stamps each new change with its field's newest edit, once", () => {
		pageStore.setChange(A().id, 'title', 'Typed');
		pageStore.stampChangeBases(() => 'row-1');
		pageStore.stampChangeBases(() => 'row-2');
		expect(pageStore.getChange(A().id, 'title')?.baseEditId).toBe('row-1');
		// Typing on keeps the stamp.
		pageStore.setChange(A().id, 'title', 'Typed more');
		expect(pageStore.getChange(A().id, 'title')?.baseEditId).toBe('row-1');
	});

	it('flags a change only for an edit other than the one it started from', () => {
		pageStore.setChange(A().id, 'title', 'Typed');
		// Unstamped: nothing to compare against, so nothing is claimed.
		pageStore.markSavedElsewhere(A().id, 'title', 'row-9');
		expect(pageStore.getChange(A().id, 'title')?.savedElsewhere).toBeUndefined();

		pageStore.stampChangeBases(() => null);
		pageStore.markSavedElsewhere(A().id, 'title', 'row-9');
		expect(pageStore.getChange(A().id, 'title')?.savedElsewhere).toBe(true);
	});

	it('does not flag the edit the change started from', () => {
		pageStore.setChange(A().id, 'title', 'Typed');
		pageStore.stampChangeBases(() => 'row-1');
		pageStore.markSavedElsewhere(A().id, 'title', 'row-1');
		expect(pageStore.getChange(A().id, 'title')?.savedElsewhere).toBeUndefined();
	});
});

describe('base copy', () => {
	it('is the corpus text, captured before anything is written into the page', () => {
		const page = pageStore.pages[0];
		const before = page.title;
		page.title = 'A saved edit, hydrated';
		expect(pageStore.baseCopyOf(page.id, 'title')).toBe(before);
		page.title = before;
	});

	it('is undefined for a field the page does not have', () => {
		expect(pageStore.baseCopyOf(pageStore.pages[0].id, 'sections.nope.heading')).toBeUndefined();
	});
});

describe('resolving an expired edit', () => {
	const id = () => pageStore.pages[0].id;
	afterEach(() => {
		pageStore.unsavedChanges = {};
	});

	it('re-confirming is an unsaved change worth saving although the text is unchanged', () => {
		const page = pageStore.pages[0];
		expect(pageStore.reconfirmChange(id(), 'title')).toBe(true);
		const change = pageStore.getChange(id(), 'title')!;
		expect(change.value).toBe(page.title);
		expect(isChanged(change)).toBe(true);
		expect(pageStore.unsavedChangeCount()).toBe(1);
	});
});

describe('queue order', () => {
	const reset = () => {
		localStorage.clear();
		pageStore.queueSectionOrder = null;
	};
	beforeEach(reset);
	afterEach(reset);

	it('saves the dragged order on this device, reloads it, and resets it', () => {
		const order = { report: ['report-mold', 'report-rats-or-mice'] };
		pageStore.setQueueSectionOrder(order);
		expect(JSON.parse(localStorage.getItem('hhvc:queueOrder') ?? 'null')).toEqual(order);

		pageStore.queueSectionOrder = null;
		pageStore.loadQueueSectionOrder();
		expect(pageStore.queueSectionOrder).toEqual(order);

		pageStore.resetQueueSectionOrder();
		expect(pageStore.queueSectionOrder).toBeNull();
		expect(localStorage.getItem('hhvc:queueOrder')).toBeNull();
	});

	it('ignores a saved value that is not an order, and drops non-string paths', () => {
		localStorage.setItem('hhvc:queueOrder', '["not-an-order"]');
		pageStore.loadQueueSectionOrder();
		expect(pageStore.queueSectionOrder).toBeNull();

		localStorage.setItem('hhvc:queueOrder', '{"report":["report-mold",7,null]}');
		pageStore.loadQueueSectionOrder();
		expect(pageStore.queueSectionOrder).toEqual({ report: ['report-mold'] });
	});
});
