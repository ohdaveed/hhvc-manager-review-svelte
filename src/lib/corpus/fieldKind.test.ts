import { describe, expect, it } from 'vitest';
import { isLabelField } from './fieldKind.ts';

describe('isLabelField', () => {
	it.each([
		'primaryAgency',
		'sections.how-to-report.button',
		'sections.how-to-report.steps.0.button',
		'sections.how-to-report.cards.1.url',
		'sections.facts.facts.0.label',
		'whatToKnow.thingsToKnow.0.label',
		'partnerAgencies.0.title',
		'partnerAgencies.0.url',
		'contact.phone.0',
		'sections.fees.table.1.2'
	])('%s is a name, link or label', (id) => {
		expect(isLabelField(id)).toBe(true);
	});

	it.each([
		'title',
		'summary',
		'sections.how-to-report.heading',
		'sections.how-to-report.paragraphs.0',
		'sections.how-to-report.bullets.2',
		'sections.how-to-report.steps.0.title',
		'sections.how-to-report.steps.0.text.1',
		'sections.how-to-report.cards.1.title',
		'sections.how-to-report.cards.1.text',
		'sections.facts.facts.0.text',
		'spotlight.paragraphs.0',
		'whatToKnow.thingsToKnow.0.text'
	])('%s is copy a rewrite preset can work on', (id) => {
		expect(isLabelField(id)).toBe(false);
	});
});
