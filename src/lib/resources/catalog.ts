import { routableId } from '$lib/corpus/pageId';
import { pagesByKey } from '$lib/data';

type ResourcePageLink = {
	title: string;
	slug: string;
};

type ResourceDocument = {
	id: string;
	title: string;
	organization: string;
	published: string;
	format: 'PDF';
	pages: number;
	sizeLabel: string;
	filePath: `/resources/${string}`;
	downloadName: string;
	summary: string;
	highlights: string[];
	publisherUrl: string;
	usedOn: ResourcePageLink[];
};

const pageLink = (page: { title: string; slug: string }): ResourcePageLink => ({
	title: page.title,
	slug: routableId(page)
});

/**
 * Curated reference documents available for direct download in `/resources`.
 * Files live under `static/resources/` so reviewers and HHVC staff can inspect
 * the full source documents behind the SF.gov mockups.
 */
export const RESOURCE_LIBRARY: readonly ResourceDocument[] = [
	{
		id: 'neha-indoor-mold-concerns-2025',
		title:
			'Responding to Indoor Mold Concerns: A Resource for Environmental Public Health Professionals',
		organization: 'National Environmental Health Association (NEHA) · Funded by CDC/HHS',
		published: 'October 2025 (© 2026)',
		format: 'PDF',
		pages: 32,
		sizeLabel: '9.9 MB',
		filePath: '/resources/neha-responding-to-indoor-mold-concerns-2025.pdf',
		downloadName: 'NEHA-Responding-to-Indoor-Mold-Concerns-2025.pdf',
		summary:
			'Field guide for environmental public health agencies covering indoor mold assessment, remediation consultation, testing guidance, and public communication.',
		highlights: [
			'24–48 hour drying rule for wet items and discarding wet or contaminated porous materials (carpet, upholstery)',
			'Cleanup PPE (gloves, eye protection, ventilation, N95 where appropriate) and EPA >10 sq ft remediation contractor threshold',
			'U.S. EPA (2026) rationale against routine mold testing — addresses visible mold directly regardless of species'
		],
		publisherUrl: 'https://pubs.neha.org/indoor-mold-concerns',
		usedOn: [pageLink(pagesByKey.reduceMoisture), pageLink(pagesByKey.moldReport)]
	}
];
