import { existsSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allPages } from '../src/lib/data/index.js';
import { routableId } from '../src/lib/corpus/pageId.js';
import { RESOURCE_LIBRARY } from '../src/lib/resources/catalog.js';

const routeIds = new Set(allPages.map((p) => routableId(p)));

describe('resource library catalog', () => {
	it('every listed resource exists under static/ as a non-empty file', () => {
		expect(RESOURCE_LIBRARY.length).toBeGreaterThan(0);
		for (const item of RESOURCE_LIBRARY) {
			const diskPath = new URL(`../static${item.filePath}`, import.meta.url);
			expect(existsSync(diskPath), `missing ${item.filePath}`).toBe(true);
			expect(statSync(diskPath).size).toBeGreaterThan(0);
		}
	});

	it('every referenced mockup slug resolves to a corpus page', () => {
		for (const item of RESOURCE_LIBRARY) {
			for (const target of item.usedOn) {
				expect(routeIds.has(target.slug), `unknown slug ${target.slug}`).toBe(true);
			}
		}
	});
});
