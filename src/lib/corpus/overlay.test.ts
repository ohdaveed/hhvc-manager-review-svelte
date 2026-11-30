import { describe, expect, it } from 'vitest';
import { pagesByKey } from '#lib/data/index.ts';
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
	/** A row as PostgREST returns one: a timestamptz with only the digits it needs. */
	const saved = (id: string, text: string, created_at?: string) => ({
		id,
		field_id: 'title',
		new_content: text,
		...(created_at === undefined ? {} : { created_at })
	});
	const newest = (rows: ReturnType<typeof saved>[]) =>
		latestBy(rows, (r) => r.field_id).get('title')?.new_content;
	const bothOrders = (rows: ReturnType<typeof saved>[]) => [
		newest(rows),
		newest([...rows].reverse())
	];

	it('orders by the instant, not by the text: a whole second is before its own half second', () => {
		const rows = [
			saved('a', 'on the second', '2026-11-27T10:00:00+00:00'),
			saved('b', 'half a second later', '2026-11-27T10:00:00.5+00:00')
		];
		// `localeCompare`, which the fold used, sorts '+' after '.': the older row won.
		expect(
			'2026-11-27T10:00:00+00:00'.localeCompare('2026-11-27T10:00:00.5+00:00')
		).toBeGreaterThan(0);
		expect(bothOrders(rows)).toEqual(['half a second later', 'half a second later']);
	});

	it('compares instants across offsets and across the Z form', () => {
		const rows = [
			saved('a', 'later, written in another offset', '2026-11-27T03:00:01-08:00'),
			saved('b', 'earlier', '2026-11-27T11:00:00Z')
		];
		expect(bothOrders(rows)).toEqual([
			'later, written in another offset',
			'later, written in another offset'
		]);
	});

	it('keeps microseconds apart, which a Date alone would merge', () => {
		const rows = [
			saved('z', 'first', '2026-11-27T10:00:00.123456+00:00'),
			saved('a', 'a microsecond later', '2026-11-27T10:00:00.123457+00:00')
		];
		expect(bothOrders(rows)).toEqual(['a microsecond later', 'a microsecond later']);
	});

	it('breaks a tie on the instant by the greater id, as the latest_edits view does', () => {
		// `ORDER BY page_id, field_id, created_at DESC, id DESC` keeps the first row.
		const rows = [
			saved('00000000-0000-4000-8000-00000000000a', 'lower id', '2026-11-27T10:00:00+00:00'),
			saved(
				'00000000-0000-4000-8000-00000000000b',
				'greater id',
				'2026-11-27T10:00:00.000000+00:00'
			)
		];
		expect(bothOrders(rows)).toEqual(['greater id', 'greater id']);
	});

	describe('the forms Postgres and its drivers print a timestamptz in', () => {
		const canonical = '2026-11-28T10:00:00.5+00:00';
		// One microsecond either side of it, in the canonical form.
		const justBefore = saved('0', 'just before', '2026-11-28T10:00:00.499999+00:00');
		const justAfter = saved('0', 'just after', '2026-11-28T10:00:00.500001+00:00');

		it.each([
			['a short offset', '2026-11-28T10:00:00.5+00'],
			['an offset with no colon', '2026-11-28T10:00:00.5+0000'],
			['Z', '2026-11-28T10:00:00.5Z'],
			['a space for the T', '2026-11-28 10:00:00.5+00:00'],
			['a space and a short offset, as psql prints it', '2026-11-28 10:00:00.5+00'],
			['no offset at all, which is UTC and never local time', '2026-11-28T10:00:00.5'],
			['a space and no offset', '2026-11-28 10:00:00.5'],
			['trailing zeros', '2026-11-28T10:00:00.500000+00:00'],
			['another offset, short', '2026-11-28T02:00:00.5-08'],
			['another offset, with minutes', '2026-11-28T15:30:00.5+05:30']
		])('%s is the same instant as the canonical form', (_name, text) => {
			const row = saved('1', 'the row', text);
			// Between the two neighbours, whichever order they arrive in...
			expect(bothOrders([justBefore, row])).toEqual(['the row', 'the row']);
			expect(bothOrders([justAfter, row])).toEqual(['just after', 'just after']);
			// ...and level with the canonical form: only the id separates them.
			expect(bothOrders([saved('2', 'canonical, greater id', canonical), row])).toEqual([
				'canonical, greater id',
				'canonical, greater id'
			]);
			expect(bothOrders([saved('0', 'canonical, lower id', canonical), row])).toEqual([
				'the row',
				'the row'
			]);
		});

		it('still treats text that is not a timestamp as older than every real row', () => {
			const rows = [
				saved('z', 'not a timestamp', 'last Tuesday'),
				saved('a', 'the oldest real row', '2000-01-01 00:00:00+00')
			];
			expect(bothOrders(rows)).toEqual(['the oldest real row', 'the oldest real row']);
		});
	});

	it('treats a row with no created_at as older than every row that has one', () => {
		const rows = [
			saved('z', 'no timestamp'),
			saved('a', 'the oldest real row', '2000-01-01T00:00:00+00:00')
		];
		expect(bothOrders(rows)).toEqual(['the oldest real row', 'the oldest real row']);
	});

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
