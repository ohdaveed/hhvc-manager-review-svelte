import { describe, expect, it } from 'vitest';
import { routableId } from '#lib/corpus/pageId.ts';
import { allPages } from '#lib/data/index.ts';
import { PAGE_GROUPS, groupPaths, movePageInSections, type QueueSectionOrder } from './groups';

// Every assertion compares lists of ids rather than counts, so a failure names
// the page that needs a home instead of reporting "expected 39 to be 38".
const corpusIds = allPages.map((page) => routableId(page));
const groupedIds: string[] = PAGE_GROUPS.flatMap((group) => [...group.pages]);

const duplicates = (ids: readonly string[]) => [
	...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))
];

describe('PAGE_GROUPS', () => {
	it('places every corpus page in a group', () => {
		const missing = corpusIds.filter((id) => !groupedIds.includes(id));
		expect(missing).toEqual([]);
	});

	it('places no page in more than one group, or twice in one', () => {
		expect(duplicates(groupedIds)).toEqual([]);
	});

	it('names no id that is not in the corpus', () => {
		const unknown = groupedIds.filter((id) => !corpusIds.includes(id));
		expect(unknown).toEqual([]);
	});

	it('lists exactly the corpus, so the group counts sum to its length', () => {
		// The corpus ids must themselves be distinct, or a sum that matches could
		// hide one page listed twice standing in for another that is missing.
		expect(duplicates(corpusIds)).toEqual([]);
		expect([...groupedIds].sort()).toEqual([...corpusIds].sort());
		expect(groupedIds.length).toBe(allPages.length);
	});

	it('gives each group a unique id', () => {
		expect(duplicates(PAGE_GROUPS.map((group) => group.id))).toEqual([]);
	});
});

describe('groupPaths', () => {
	it('lists pages under the landing headings, in landing order, whatever order they arrive in', () => {
		const sections = groupPaths([...corpusIds].reverse());
		expect(sections.map((s) => s.heading)).toEqual(PAGE_GROUPS.map((g) => g.heading));
		expect(sections.flatMap((s) => s.paths)).toEqual(groupedIds);
	});

	it('leaves out pages it was not given', () => {
		const sections = groupPaths(['report-mold', 'rat-free-blocks']);
		expect(sections.flatMap((s) => s.paths)).toEqual(['report-mold', 'rat-free-blocks']);
		expect(sections.find((s) => s.id === 'records')?.paths).toEqual([]);
	});

	it('lists an unclaimed page under Other pages and a draft under AI-drafted pages, last', () => {
		const sections = groupPaths(['draft:abc', 'not-a-themed-page', 'report-mold']);
		expect(sections.slice(-2)).toEqual([
			{ id: 'ungrouped', heading: 'Other pages', paths: ['not-a-themed-page'] },
			{ id: 'drafts', heading: 'AI-drafted pages', paths: ['draft:abc'] }
		]);
	});
});

describe('groupPaths with a saved order', () => {
	const report = groupedIds.slice(0, 3); // the first three "Report a problem" pages

	it('is the default order when no order is saved', () => {
		expect(groupPaths(corpusIds, null)).toEqual(groupPaths(corpusIds));
		expect(groupPaths(corpusIds, {})).toEqual(groupPaths(corpusIds));
	});

	it('orders a section the way the reviewer left it', () => {
		const saved = { report: [report[2], report[0], report[1]] };
		const section = groupPaths(report, saved).find((s) => s.id === 'report');
		expect(section?.paths).toEqual([report[2], report[0], report[1]]);
	});

	it('keeps a page moved to another section there', () => {
		const sections = groupPaths([...report, 'rat-free-blocks'], {
			report: [report[1], report[2]],
			about: [report[0]]
		});
		expect(sections.find((s) => s.id === 'report')?.paths).toEqual([report[1], report[2]]);
		expect(sections.find((s) => s.id === 'about')?.paths).toEqual([report[0]]);
		expect(sections.find((s) => s.id === 'prevention')?.paths).toEqual(['rat-free-blocks']);
	});

	it('lists a page the saved order does not name in its default section, after the saved ones', () => {
		// A page added to the corpus or the review after the order was saved.
		const section = groupPaths(report, { report: [report[2]] }).find((s) => s.id === 'report');
		expect(section?.paths).toEqual([report[2], report[0], report[1]]);
	});

	it('skips saved paths that are not in the list, and never lists a page twice', () => {
		const sections = groupPaths([report[0]], {
			report: ['retired-page', report[0]],
			about: [report[0]]
		});
		expect(sections.flatMap((s) => s.paths)).toEqual([report[0]]);
	});

	it('ignores a saved section id that is not a section', () => {
		const sections = groupPaths(report, { 'not-a-section': [report[0]] });
		expect(sections.map((s) => s.id)).not.toContain('not-a-section');
		expect(sections.flatMap((s) => s.paths)).toEqual(report);
	});
});

describe('movePageInSections', () => {
	const sections = [
		{ id: 'report', heading: 'Report a problem', paths: ['a', 'b', 'c'] },
		{ id: 'about', heading: 'About HHVC', paths: ['d'] }
	];
	const orderOf = (saved: QueueSectionOrder | null, id: string) => saved?.[id];

	it('moves a page before or after another in its section', () => {
		const before = movePageInSections(sections, {
			path: 'c',
			targetSectionId: 'report',
			targetPath: 'a',
			dropPosition: 'before'
		});
		expect(orderOf(before, 'report')).toEqual(['c', 'a', 'b']);
		const after = movePageInSections(sections, {
			path: 'a',
			targetSectionId: 'report',
			targetPath: 'b',
			dropPosition: 'after'
		});
		expect(orderOf(after, 'report')).toEqual(['b', 'a', 'c']);
	});

	it('moves a page into another section, onto a row or onto the section itself', () => {
		const onRow = movePageInSections(sections, {
			path: 'b',
			targetSectionId: 'about',
			targetPath: 'd',
			dropPosition: 'before'
		});
		expect(orderOf(onRow, 'report')).toEqual(['a', 'c']);
		expect(orderOf(onRow, 'about')).toEqual(['b', 'd']);
		const onSection = movePageInSections(sections, { path: 'b', targetSectionId: 'about' });
		expect(orderOf(onSection, 'about')).toEqual(['d', 'b']);
	});

	it('returns null for a drop that changes nothing', () => {
		expect(
			movePageInSections(sections, { path: 'a', targetSectionId: 'report', targetPath: 'a' })
		).toBeNull();
		expect(
			movePageInSections(sections, {
				path: 'a',
				targetSectionId: 'report',
				targetPath: 'b',
				dropPosition: 'before'
			})
		).toBeNull();
		expect(movePageInSections(sections, { path: 'zz', targetSectionId: 'about' })).toBeNull();
		expect(
			movePageInSections(sections, { path: 'a', targetSectionId: 'not-a-section' })
		).toBeNull();
	});
});
