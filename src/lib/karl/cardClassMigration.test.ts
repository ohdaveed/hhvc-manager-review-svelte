/**
 * A decided card class does not silently change.
 *
 * `classifySection` used to run regexes over each section's Karl mapping. When
 * the class became an authored field (2026-11-28),
 * `__fixtures__/cardClassOracle.json` recorded what those regexes returned for
 * every section of every corpus page, keyed by page key and then by the
 * section's field key. That proved the migration changed nothing; what it
 * guards from here on is narrower.
 *
 * For each section the fixture recorded with a decided class -- `authored`,
 * `title-only` or `inherits` -- that still exists and still has cards, the
 * authored `cardClass` must be that class. A card class decides which Karl
 * panel a section's cards land in and whose words publish, so a change to one
 * should be made on purpose.
 *
 * **Changing one on purpose is allowed.** Edit the section's `cardClass`, edit
 * its entry in the fixture to match, and expect the transcript snapshot to move
 * with it.
 *
 * Everything else passes without touching the fixture: a new page, a new
 * section, a section that was renamed or removed, and a section the fixture
 * recorded as `unknown` being given a class.
 */
import { describe, expect, it } from 'vitest';
import { deriveFieldKey } from '#lib/corpus/fieldKey.ts';
import { pagesByKey } from '#lib/data/index.ts';
import { classifySection } from '#lib/legacy-core/card-inheritance.js';
import oracle from './__fixtures__/cardClassOracle.json';

type Section = { cards?: unknown; cardClass?: unknown };
type Row = { page: string; key: string; section: Section };

const recorded = oracle as Record<string, Record<string, string>>;

const rows: Row[] = Object.entries(pagesByKey as Record<string, { sections?: Section[] }>).flatMap(
	([page, mod]) =>
		(mod.sections ?? []).map((section, index) => ({
			page,
			key: deriveFieldKey(section as never, index),
			section
		}))
);

const decided = rows
	.filter((row) => row.section.cards)
	.map((row) => ({ ...row, was: recorded[row.page]?.[row.key] }))
	.filter((row) => row.was !== undefined && row.was !== 'unknown');

describe('card class', () => {
	it('still guards something', () => {
		expect(decided.length).toBeGreaterThan(0);
	});

	it.each(decided)('$page / $key is still $was', ({ section, was }) => {
		expect(classifySection(section)).toBe(was);
	});

	// Nothing reads a card class off a section with no cards, so one written
	// there would be a claim about cards the section does not have.
	it('is carried only by sections that have cards', () => {
		for (const { page, key, section } of rows) {
			if (!section.cards) expect('cardClass' in section, `${page}/${key}`).toBe(false);
		}
	});
});
