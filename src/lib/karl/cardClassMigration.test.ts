/**
 * Proof that moving the card class from inferred to authored changed nothing.
 *
 * `classifySection` used to run regexes over each section's Karl mapping.
 * `__fixtures__/cardClassOracle.json` is what those regexes returned for every
 * section of every corpus page on the day they were removed (2026-11-28),
 * keyed by page key and then by the section's field key. It cannot be
 * regenerated -- the regexes are gone from the corpus path -- and it should not
 * be edited to make this pass: a section whose card class is being changed on
 * purpose is a change to where its cards land in Karl, and belongs in the
 * transcript snapshot's diff as well as here.
 *
 * Only a section WITH cards carries a card class. The regexes also returned a
 * class for 104 of the 165 sections that have none, because a prose section's note
 * says "Title and text block" too, but nothing ever read it: the transcript
 * classified `section.cards ? … : null`, and the sitemap used the class once
 * per card. Those entries are in the fixture for the record and are asserted
 * here to carry no field.
 */
import { describe, expect, it } from 'vitest';
import { deriveFieldKey } from '$lib/corpus/fieldKey';
import { pagesByKey } from '$lib/data/index';
import { classifySection } from '$lib/legacy-core/card-inheritance.js';
import { CARD_CLASSES } from './cardClass';
import oracle from './__fixtures__/cardClassOracle.json';

type Section = { cards?: unknown; cardClass?: unknown };
type Row = { page: string; key: string; section: Section; regexResult: string | undefined };

const recorded = oracle as Record<string, Record<string, string>>;

const rows: Row[] = Object.entries(pagesByKey as Record<string, { sections?: Section[] }>).flatMap(
	([page, mod]) =>
		(mod.sections ?? []).map((section, index) => {
			const key = deriveFieldKey(section as never, index);
			return { page, key, section, regexResult: recorded[page]?.[key] };
		})
);

const carded = rows.filter((row) => row.section.cards);
const cardless = rows.filter((row) => !row.section.cards);

describe('card class: authored value against the retired regex result', () => {
	it('covers exactly the sections the fixture recorded', () => {
		expect(Object.keys(pagesByKey).sort()).toEqual(Object.keys(recorded).sort());
		for (const [page, mod] of Object.entries(
			pagesByKey as Record<string, { sections?: Section[] }>
		)) {
			const keys = (mod.sections ?? []).map((s, i) => deriveFieldKey(s as never, i));
			expect(keys.sort(), page).toEqual(Object.keys(recorded[page]).sort());
		}
		expect(carded).toHaveLength(63);
		expect(cardless).toHaveLength(165);
	});

	it.each(carded)('$page / $key classifies as the regexes did', ({ section, regexResult }) => {
		expect(regexResult).toBeDefined();
		expect(classifySection(section)).toBe(regexResult);
	});

	it('writes the class only where it is decided: an undecided section omits the field', () => {
		for (const { page, key, section, regexResult } of carded) {
			if (regexResult === 'unknown') {
				expect('cardClass' in section, `${page}/${key}`).toBe(false);
			} else {
				expect(CARD_CLASSES, `${page}/${key}`).toContain(section.cardClass);
			}
		}
	});

	it('keeps the class off every section that has no cards', () => {
		for (const { page, key, section } of cardless) {
			expect('cardClass' in section, `${page}/${key}`).toBe(false);
		}
	});

	it('still has the 14 undecided card sections the regexes left', () => {
		expect(carded.filter((row) => classifySection(row.section) === 'unknown')).toHaveLength(14);
	});
});
