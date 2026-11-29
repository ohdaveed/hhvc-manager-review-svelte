import { describe, expect, it } from 'vitest';
import { pagesByKey } from '$lib/data/index';
import { extractCopy } from './fields';
import {
	copyAsRecorded,
	isInFlight,
	latestBy,
	latestByField,
	latestEdits,
	latestEditsOn,
	overlayEdits,
	overlayOn,
	liveRowFor,
	pageFieldKey
} from './overlay';

describe('latestByField', () => {
	it('keeps the newest row per field by created_at, not by row order', () => {
		const latest = latestByField([
			{ field_id: 'title', new_content: 'second', created_at: '2026-08-02' },
			{ field_id: 'title', new_content: 'first', created_at: '2026-08-01' },
			{ field_id: 'summary', new_content: 'S', created_at: '2026-08-01' }
		]);
		expect(latest.get('title')?.new_content).toBe('second');
		expect(latest.get('summary')?.new_content).toBe('S');
	});

	it('drops rows whose content is not a string', () => {
		const rows = [{ field_id: 'title', new_content: null as unknown as string }];
		expect(latestByField(rows).size).toBe(0);
	});
});

describe('latestBy', () => {
	it('drops rows the key function maps to undefined', () => {
		const rows = [
			{ k: 'a', new_content: 'x' },
			{ k: undefined, new_content: 'y' }
		];
		expect([...latestBy(rows, (r) => r.k).keys()]).toEqual(['a']);
	});
});

describe('copyAsRecorded', () => {
	const rats = (pagesByKey as Record<string, object>).rodentsReport;
	const anyField = (page: object, suffix: string) =>
		Object.keys(extractCopy(page as never)).find((k) => k.endsWith(suffix))!;

	it('applies the newest saved edit per field to a raw corpus page', () => {
		const heading = anyField(rats, '.heading');
		const recorded = copyAsRecorded(rats, [
			{ field_id: 'title', new_content: 'old', created_at: '2026-01-01' },
			{ field_id: 'title', new_content: 'Report rats and mice', created_at: '2026-01-02' },
			{ field_id: heading, new_content: 'New heading', created_at: '2026-01-01' }
		]);
		const copy = extractCopy(recorded as never);
		expect(copy.title).toBe('Report rats and mice');
		expect(copy[heading]).toBe('New heading');
	});

	it('leaves the page it was given untouched', () => {
		const before = JSON.stringify(rats);
		copyAsRecorded(rats, [{ field_id: 'title', new_content: 'changed' }]);
		expect(JSON.stringify(rats)).toBe(before);
	});

	it('leaves an orphaned edit off rather than inventing a field', () => {
		const recorded = copyAsRecorded(rats, [
			{ field_id: 'sections.no-such-section.paragraphs.0', new_content: 'x' }
		]);
		expect(extractCopy(recorded as never)).toEqual(extractCopy(rats as never));
	});
});

describe('latestEdits', () => {
	const live = [
		{ id: 'row-1', path: 'page-a' },
		{ id: 'row-2', path: 'page-b' }
	];
	const row = (page_id: string, field_id: string, new_content: string, created_at: string) => ({
		page_id,
		field_id,
		new_content,
		created_at
	});
	const rows = [
		row('row-1', 'title', 'A, newer', '2026-11-26T02:00:00Z'),
		row('row-1', 'title', 'A, older', '2026-11-26T01:00:00Z'),
		row('row-2', 'title', 'B', '2026-11-26T01:00:00Z'),
		row('row-9', 'title', 'No live row', '2026-11-26T03:00:00Z')
	];

	it('keys by page and field, so one field id on two pages is two fields', () => {
		const latest = latestEdits(live, rows);
		expect([...latest.keys()].sort()).toEqual(
			[pageFieldKey('page-a', 'title'), pageFieldKey('page-b', 'title')].sort()
		);
		expect(latest.get(pageFieldKey('page-a', 'title'))?.new_content).toBe('A, newer');
	});

	it('answers for one page by field id', () => {
		const onB = latestEditsOn('page-b', live, rows);
		expect([...onB.keys()]).toEqual(['title']);
		expect(onB.get('title')?.new_content).toBe('B');
		expect(latestEditsOn('page-c', live, rows).size).toBe(0);
	});
});

describe('liveRowFor', () => {
	it('matches the page id against the row path', () => {
		const live = [{ id: 'row-1', path: 'page-a' }];
		expect(liveRowFor(live, 'page-a')).toBe(live[0]);
		expect(liveRowFor(live, 'row-1')).toBeUndefined();
		expect(liveRowFor(live, undefined)).toBeUndefined();
	});
});

describe('isInFlight', () => {
	it('is true only for an optimistic row', () => {
		expect(isInFlight({ id: 'temp-1795' })).toBe(true);
		expect(isInFlight({ id: '0f3c' })).toBe(false);
		expect(isInFlight({})).toBe(false);
	});
});

describe('overlayEdits', () => {
	const live = [{ id: 'row-1', path: 'page-a' }];
	const row = (id: string, field_id: string, new_content: string, created_at: string) => ({
		id,
		page_id: 'row-1',
		field_id,
		new_content,
		created_at
	});

	it('keeps the confirmed edit under a row in flight: that is still what the database says', () => {
		const rows = [
			row('e1', 'title', 'Confirmed', '2026-11-26T01:00:00Z'),
			row('temp-1', 'title', 'In flight', '2026-11-26T02:00:00Z'),
			row('e2', 'summary', 'Confirmed summary', '2026-11-26T01:00:00Z')
		];
		expect(overlayEdits(live, rows).get(pageFieldKey('page-a', 'title'))?.id).toBe('e1');
		expect(overlayOn('page-a', live, rows).get('title')?.new_content).toBe('Confirmed');
		expect([...overlayOn('page-a', live, rows).keys()].sort()).toEqual(['summary', 'title']);
	});

	it('has nothing for a field whose only edit is in flight', () => {
		const rows = [row('temp-1', 'title', 'In flight', '2026-11-26T02:00:00Z')];
		expect(overlayEdits(live, rows).size).toBe(0);
		expect(latestEdits(live, rows).size).toBe(1);
	});

	it('folds several confirmed rows under a row in flight to the newest confirmed one', () => {
		const rows = [
			row('e1', 'title', 'First', '2026-11-26T01:00:00Z'),
			row('e2', 'title', 'Second', '2026-11-26T02:00:00Z'),
			row('temp-1', 'title', 'In flight', '2026-11-26T03:00:00Z')
		];
		expect(overlayOn('page-a', live, rows).get('title')?.id).toBe('e2');
	});

	it('keeps a confirmed edit that is newer than a row in flight', () => {
		const rows = [
			row('temp-1', 'title', 'In flight', '2026-11-26T01:00:00Z'),
			row('e1', 'title', 'Confirmed later', '2026-11-26T02:00:00Z')
		];
		expect(overlayOn('page-a', live, rows).get('title')?.new_content).toBe('Confirmed later');
	});
});
