// eslint-disable-next-line @typescript-eslint/ban-ts-comment -- untyped legacy port; waived so the staged-file hook can commit edits here (ratchet 4 -> 3)
// @ts-nocheck
/* The Karl transcript builder: turning one reviewed mockup page into a
   field-by-field instruction an editor follows in Karl's own form order.

   Pure. It takes a page object, a review record and the page corpus, and
   returns data — no filesystem, no DOM, no global state — so the Node CLI
   (build_scripts/export-karl-transcript.js) and the browser panel
   (js/karl/karl-transcript-panel.js) share exactly one set of judgements about what
   an editor is told to type. Every such judgement lives here and only here.

   The four outcomes are kept distinct on purpose, because keeping them apart is
   what makes the transcript safe to follow:

     TYPE     — an authored value the editor types.
     CHOOSE   — a page-chooser reference. The editor picks a page and types
                nothing, because the destination page supplies the words.
     UNMAPPED — no documented Karl destination. Emitted loudly, never guessed.
     FLAG     — a value with a known problem to resolve before saving.

   Nothing here writes anywhere. A transcript is an export: it changes what an
   export contains, not what it authorizes, and a human performs every
   keystroke.

   Dual-exported (window.karlTranscript plus module.exports) like
   js/review/review-merge.js and js/standards/plain-language.js.

   Load-order dependency: reads window.karlBlocks, window.cardInheritance and
   window.utils in the browser branch, so js/main.js must list it after
   js/karl/karl-blocks.js, js/core/card-inheritance.js and js/core/utils.js. Under Node it
   require()s all three directly. */

// Resolved the way js/editing/inline-content-edit-data.js resolves its helpers:
// require() under Node, the window namespaces in the browser. Dual-export files
// in this repo take no imports, so this indirection is the idiom rather than a
// workaround — see that file's own note at its foot.
import { panelsFor, matchesSection, KARL_NAV, KARL_FLAGS, PROMOTE_PANEL } from './karl-blocks.js';
import { classifySection } from './card-inheritance.js';
const getByPath = (obj, path) => path.split('.').reduce((acc, part) => acc && acc[part], obj);
/* The decision labels that mean "signed off", spelled out rather than derived
   from DECISIONS. Deriving them would need a flag on the table in js/core/utils.js
   that nothing else reads, and the labels are string literals here for the
   reason tests/decision-vocabulary.test.js exists: most of the queue compares
   them as strings, so a renamed decision has to fail somewhere loud. That test
   pins every file spelling an individual label, this one included. */
const APPROVED_DECISIONS = new Set(['Approved', 'Approved with edits']);

/**
 * Mockup fields with no Karl destination and no intention of gaining one
 * (field map lines 796-809). They are excluded from the unmapped sweep rather
 * than reported, because reporting them would bury a real finding under twelve
 * standing ones on every page.
 *
 * `karl` is the most load-bearing entry: it is the instruction ABOUT the
 * migration, so migrating it would be a category error.
 */
const NOT_MIGRATED_PAGE_FIELDS = new Set([
	'reading',
	'editorNote',
	'editorStatus',
	'proposed',
	'topicTag',
	'primaryCta',
	'type',
	'slug',
	'seoTitle',
	'metaDescription'
]);

/** Section and step fields that carry content an editor has to place somewhere. */
const SECTION_CONTENT_FIELDS = [
	'heading',
	'paragraphs',
	'bullets',
	'after',
	'table',
	'cards',
	'steps',
	'facts',
	'image',
	'button',
	'buttonUrl'
];

const STEP_CONTENT_FIELDS = ['title', 'text', 'bullets', 'button', 'buttonUrl'];

/**
 * The value an editor should type at `path`: the reviewer's edit if there is
 * one, else the authored value from pages/*.js.
 *
 * Overlay precedence is the point of the whole feature — an editor must be
 * typing approved copy, never the draft it superseded.
 *
 * `hasOwnProperty` rather than truthiness, because a reviewer clearing a field
 * to the empty string is a decision and must survive as one. Falling back on
 * falsiness would silently resurrect the copy they deleted, which is the single
 * worst thing this function could do.
 *
 * `edited_title`/`edited_summary` are checked separately because those two live
 * at the top of the review record rather than inside `section_edits` — a split
 * that predates inline editing (see js/editing/inline-content-edit-data.js's header).
 *
 * @param {object} page
 * @param {object|null|undefined} reviewRecord
 * @param {string} path a dotted page path
 * @returns {{value: unknown, overlaid: boolean}}
 */
function resolveValue(page, reviewRecord, path) {
	const edits = reviewRecord && reviewRecord.section_edits;
	if (edits && Object.prototype.hasOwnProperty.call(edits, path)) {
		return { value: edits[path], overlaid: true };
	}
	if (path === 'title' && reviewRecord && reviewRecord.edited_title) {
		return { value: reviewRecord.edited_title, overlaid: true };
	}
	if (path === 'summary' && reviewRecord && reviewRecord.edited_summary) {
		return { value: reviewRecord.edited_summary, overlaid: true };
	}
	// `slug` is the third scalar the review layer edits and the only one it
	// stores under a DIFFERENT name: `#urlInput` persists to `record.url_slug`
	// and deliberately never mutates `page.slug`, so reading the page value here
	// reported the authored slug after a reviewer had changed it. That is worse
	// than a stale display — slug is required on the Promote tab of every Karl
	// type, so the transcript was telling an editor to publish the page at the
	// superseded URL. js/review/ux-improvements-export.js resolves it the same way
	// (`saved.url_slug || page.slug`).
	if (path === 'slug' && reviewRecord && reviewRecord.url_slug) {
		return { value: reviewRecord.url_slug, overlaid: true };
	}
	return { value: getByPath(page, path), overlaid: false };
}

/**
 * The text of one body-copy item, which may be a plain string or the tagged
 * {text, unverified?, unverifiedReason?} object the Unverified pill renders.
 * Only the text reaches Karl; the flag is a review annotation.
 * @param {unknown} item
 * @returns {string}
 */
function itemText(item) {
	if (typeof item === 'string') return item;
	if (item && typeof item === 'object' && typeof item.text === 'string') return item.text;
	return '';
}

/**
 * One rich-text value from a section's paragraphs and bullets.
 *
 * Karl's Text block renders bullets INSIDE its own rich text rather than as a
 * sibling block (field map line 334), so emitting them as two panels would tell
 * an editor to create a block that does not exist. Document order is paragraphs
 * then bullets, matching how js/mockup/page-render.js paints them.
 * @param {Array<string|{text: string}>|undefined} paragraphs
 * @param {Array<string|{text: string}>|undefined} bullets
 * @param {boolean} [ordered] the section's `ordered` flag: the list goes into
 *   Karl's rich text as a numbered list, so the transcript numbers it rather
 *   than handing the builder bullets for a sequence whose order matters.
 * @returns {string}
 */
function foldTextAndBullets(paragraphs, bullets, ordered = false) {
	const prose = (paragraphs || []).map(itemText).filter(Boolean);
	const list = (bullets || []).map(itemText).filter(Boolean);
	const parts = [];
	if (prose.length) parts.push(prose.join('\n\n'));
	if (list.length) {
		parts.push(list.map((item, i) => (ordered ? `${i + 1}. ${item}` : `- ${item}`)).join('\n'));
	}
	return parts.join('\n\n');
}

/**
 * Which of Karl's five link representations a target needs.
 * @param {string} target
 * @param {Record<string, object>} pages
 * @returns {string}
 */
function linkRepresentation(target, pages) {
	if (target === '#') {
		return 'No destination yet';
	}
	if (/^https?:\/\//.test(target)) return 'External link';
	const destination = pages && pages[target];
	if (destination) {
		return `Internal link → “${destination.title}”`;
	}
	return 'Unknown destination';
}

/**
 * The inline `[label](target)` links inside one rich-text value, each with the
 * Karl representation an editor must use to recreate it.
 *
 * Karl has five distinct link representations and an internal link is a
 * CHOOSER, not text — so pasting a markdown link produces a dead literal on the
 * published page. Surfacing the links separately is what stops that, and naming
 * the representation is what makes the instruction followable rather than a
 * warning the editor has to research.
 * @param {string} text
 * @param {Record<string, object>} pages
 * @returns {Array<{label: string, target: string, representation: string}>}
 */
function extractInlineLinks(text, pages) {
	const links = [];
	for (const match of String(text == null ? '' : text).matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
		links.push({
			label: match[1],
			target: match[2],
			representation: linkRepresentation(match[2], pages)
		});
	}
	return links;
}

/** A fresh, empty entry for one panel. */
function newEntry(panel, outcome) {
	return {
		uiLabel: panel.uiLabel,
		rawName: panel.rawName,
		docLine: panel.docLine,
		outcome,
		inferred: false,
		fields: [],
		choices: [],
		links: [],
		notes: [],
		overlaid: false
	};
}

/** Lowercase-hyphenated form of a content type, for a shape identifier. */
function kebab(value) {
	return String(value)
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

/**
 * The stable identifier for a class of unmappable content.
 *
 * Exemptions are matched on this rather than on a page key or a section index:
 * an allowlist of paths would let a NEWLY AUTHORED section inherit an old
 * exemption just by landing at the same index, which is the case the validate
 * ratchet exists to catch. The named shapes are the ones the unresolved
 * register already documents; everything else falls through to a derived name
 * so a new class appears with an identifier of its own rather than joining one.
 * @param {string} type
 * @param {object} section
 * @param {string} field
 * @returns {string}
 */
function unmappedShape(type, section, field) {
	if (field === 'button' || field === 'buttonUrl') return 'section-button-outside-step';
	if (field === 'steps' && type === 'Information') return 'information-steps';
	if (field === 'cards' && type === 'Topic') return 'topic-related';
	if (
		(field === 'paragraphs' || field === 'bullets') &&
		type === 'Agency' &&
		(section.component === 'services' || section.component === 'resources')
	) {
		return 'agency-subsection-paragraphs';
	}
	return `${kebab(type)}-${section.component ? kebab(section.component) : 'no-component'}-${field}`;
}

/**
 * Mark a page path as consumed, and record which panel consumed it.
 *
 * `consumed` answers "did ANY panel take this?", which is all the unmapped
 * sweep needs. `claims` answers "WHICH panel took it?", which is what the Karl
 * outline needs to label a rendered element with its placement. Both are
 * written here and only here, so the two cannot disagree about a path.
 *
 * The FIRST claimant wins. A path claimed by two panels is already a double
 * emission and a defect of its own; recording the first keeps the claim stable
 * rather than letting a later panel overwrite it.
 *
 * Note a claim is about the PATH, not its value: `emitPathPanel` claims every
 * candidate path, including ones that resolve empty. Whether a panel is filled
 * is a property of its transcript entry, not of its claims.
 * @param {object} context
 * @param {string} path
 */
function claim(context, path) {
	context.consumed.add(path);
	if (context.panel && !context.claims.has(path)) context.claims.set(path, context.panel);
}

/**
 * Build the transcript for one page.
 *
 * @param {object} page a page object from pages/*.js
 * @param {object|null|undefined} reviewRecord this browser's saved review record
 * @param {Record<string, object>} pages the corpus, for resolving link targets
 * @param {(section: object) => string} [classify] how a card section's class is
 *   read. The default reads the authored `cardClass` and is right for every
 *   corpus page; `#lib/karl/transcript.ts` passes another only for an AI-drafted
 *   page, whose sections were never given one.
 * @returns {object} the transcript
 */
function buildTranscript(page, reviewRecord, pages, classify = classifySection) {
	const type = page && page.type;
	const panels = panelsFor(type);
	const transcript = {
		pageKey: findPageKey(page, pages),
		type,
		title: (page && page.title) || '',
		slug: resolveValue(page, reviewRecord, 'slug').value || '',
		navPath: KARL_NAV[type] || '',
		decision: (reviewRecord && reviewRecord.decision) || 'Undecided',
		reviewer: (reviewRecord && reviewRecord.reviewer) || '',
		reviewDate: (reviewRecord && reviewRecord.review_date) || '',
		reviewed: Boolean(reviewRecord),
		// **Both approval outcomes count.** `DECISIONS` in js/core/utils.js carries
		// `Approved` and `Approved with edits`, and the queue groups them together
		// in its Approved filter and count. An exact match on the first marked
		// every page reviewed through the second as unapproved, so the transcript
		// headed a fully signed-off page "NOT APPROVED — do not publish" and
		// repeated it on every panel. The edits that outcome refers to are already
		// applied here, by resolveValue() above.
		approved: Boolean(reviewRecord && APPROVED_DECISIONS.has(reviewRecord.decision)),
		entries: [],
		consumed: [],
		claims: {},
		unmapped: [],
		flags: []
	};

	if (!panels.length) {
		// Unreachable from real page data — build_scripts/schema.js's `type` union
		// is what makes it so — but a caller passing a hand-built page still
		// deserves a named failure rather than an empty file that reads like a page
		// with no content.
		transcript.entries.push({
			...newEntry(
				{ uiLabel: 'Unknown content type', rawName: String(type), docLine: 0 },
				'UNMAPPED'
			),
			notes: [`This tool has no list of Karl panels for ${type} pages.`]
		});
		return transcript;
	}

	const sections = Array.isArray(page.sections) ? page.sections : [];
	// Classified ONCE, and passed everywhere it is needed. Re-deriving it inside
	// a matcher would put a second copy of the card-publishing rule in play, and
	// two copies free to disagree is the exact drift js/core/card-inheritance.js
	// exists to prevent.
	const classes = sections.map((section) => (section.cards ? classify(section) : null));
	const consumed = new Set();
	const claims = new Map();
	const context = {
		page,
		reviewRecord,
		pages,
		sections,
		classes,
		consumed,
		claims,
		panel: null,
		transcript,
		type
	};

	for (const panel of panels) {
		// Sub-panels (Transaction's Section title and Section specifics) are fields
		// of the block their parent emits, not panels an editor visits on their
		// own. Emitting them separately would tell an editor to fill a field that
		// only exists inside a block they have already filled.
		if (panel.subPanelOf) continue;
		const sources = Array.isArray(panel.source) ? panel.source : [panel.source];
		context.panel = panel.rawName;
		emitPanelSources(context, panel, sources);
	}

	context.panel = 'promote';
	emitPromoteTab(context);
	// The sweep reads `consumed`; it claims nothing, and must not inherit the
	// last panel's name if it ever does.
	context.panel = null;
	sweepUnconsumed(context);

	transcript.consumed = [...consumed].sort();
	transcript.claims = Object.fromEntries(
		[...claims].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
	);
	return transcript;
}

/** The corpus key for a page object, or '' when it is not in the corpus. */
function findPageKey(page, pages) {
	for (const [key, candidate] of Object.entries(pages || {})) {
		if (candidate === page) return key;
	}
	return '';
}

/**
 * Emit one panel from all of its sources.
 *
 * A panel's section sources are unioned and DEDUPED BY SECTION INDEX before
 * anything is emitted. Several panels legitimately carry two sources that
 * overlap — Information's `related` matches both `component: 'related'` and any
 * `title-only` card section, and a Related panel is usually both — and emitting
 * per source produced two identical "Related [CHOOSE]" blocks telling an editor
 * to add the same three page references twice. The first matching source wins,
 * which is why the documented predicate is listed ahead of the inferred one.
 *
 * Neither existing ratchet could see this: `consumed` is a Set, so a double
 * emission is invisible to the unmapped sweep, and both gates are about
 * UNDER-coverage. tests/data-validation.test.js now asserts the over-coverage
 * half against the real corpus.
 * @param {object} context
 * @param {object} panel
 * @param {object[]} sources
 */
function emitPanelSources(context, panel, sources) {
	const bySectionIndex = new Map();
	let emittedOther = false;
	for (const source of sources) {
		if (!source || source.kind !== 'sections') {
			emitPanel(context, panel, source);
			emittedOther = true;
			continue;
		}
		for (const index of matchedSectionIndexes(context, source)) {
			if (!bySectionIndex.has(index)) bySectionIndex.set(index, source);
		}
	}
	// A required panel fed only by sections, none of which the page has, is as
	// empty as one with no source: say so rather than emit nothing. (Agency's
	// Public records has read from a tagged section since 2026-12-13; an Agency
	// without that section would otherwise lose the flag it used to get.)
	if (!emittedOther && bySectionIndex.size === 0 && panel.required) {
		emitEmptyPanel(context, panel);
		return;
	}
	for (const index of [...bySectionIndex.keys()].sort((a, b) => a - b)) {
		const source = bySectionIndex.get(index);
		const section = context.sections[index];
		if (source.field) emitSectionField(context, panel, source, section, index);
		else emitSection(context, panel, source, section, index);
	}
}

/** Dispatch one non-section panel/source pair to the right emitter. */
function emitPanel(context, panel, source) {
	if (!source || source.kind === 'none') return emitEmptyPanel(context, panel);
	if (source.kind === 'path') return emitPathPanel(context, panel, source);
	if (source.kind === 'default') return emitDefaultPanel(context, panel, source);
}

/**
 * A required panel the form pre-fills, which the mockup supplies no value for
 * on purpose: Agency's Section title 1 and 2 ("Services", "Resources"). The
 * instruction is to keep the pre-fill, so it reads as a value, not a gap --
 * an empty-panel FLAG would tell the editor Karl cannot save without it.
 */
function emitDefaultPanel(context, panel, source) {
	const entry = newEntry(panel, 'TYPE');
	entry.fields.push({ label: panel.uiLabel, value: String(source.value) });
	if (panel.note) entry.notes.push(panel.note);
	context.transcript.entries.push(entry);
}

/**
 * The indexes of the sections one `sections` source selects, in document order.
 * @param {object} context
 * @param {object} source
 * @returns {number[]}
 */
function matchedSectionIndexes(context, source) {
	const matched = context.sections
		.map((section, index) => ({ section, index }))
		.filter(({ section, index }) => matchesSection(source.match, section, context.classes[index]));
	if (typeof source.nth === 'number') {
		return matched[source.nth] ? [matched[source.nth].index] : [];
	}
	return matched.map(({ index }) => index);
}

/**
 * A panel with no mockup source. Emitted only when an editor has to act on it
 * anyway — because Karl requires it, or because the field map records something
 * about it worth knowing (a disabled field, a chooser whose mockup values are
 * the wrong kind of thing). Emitting all of them would run Agency to 25 panels
 * of which 16 say nothing.
 */
function emitEmptyPanel(context, panel) {
	// `yes (radio)` is a requirement inside a block the page need not have (Cost,
	// field map E3) -- the same trap `blocksSave` in `#lib/karl/walkthrough.ts`
	// avoids. Flagging it would send the editor inventing a value.
	if (panel.required && String(panel.requiredDoc ?? '').includes('radio')) {
		const entry = newEntry(panel, 'TYPE');
		entry.notes.push(
			`Optional, and this page leaves it out. If the form has inserted a ${panel.uiLabel} block, remove it: its radio is required only while the block exists.`
		);
		context.transcript.entries.push(entry);
		return;
	}
	if (!panel.required && !panel.note) return;
	const entry = newEntry(panel, panel.required ? 'FLAG' : 'TYPE');
	entry.notes.push(
		panel.note ||
			'Required by Karl, and this tool holds no value for it — supply it by hand before saving.'
	);
	context.transcript.entries.push(entry);
}

/** A panel whose source is a dotted page path. */
function emitPathPanel(context, panel, source) {
	const paths = [source.path, ...(source.altPaths || [])];
	let resolved = null;
	let usedPath = source.path;
	for (const path of paths) {
		const candidate = resolveValue(context.page, context.reviewRecord, path);
		if (candidate.value !== undefined && candidate.value !== null && candidate.value !== '') {
			resolved = candidate;
			usedPath = path;
			break;
		}
		if (!resolved) resolved = candidate;
	}
	paths.forEach((path) => claim(context, path));

	const value = resolved ? resolved.value : undefined;
	if (value === undefined || value === null || value === '') return emitEmptyPanel(context, panel);

	const entry = newEntry(panel, 'TYPE');
	entry.overlaid = Boolean(resolved.overlaid);
	if (panel.note) entry.notes.push(panel.note);

	if (usedPath === 'whatToKnow.cost') {
		// A bare "Free" is the radio, not a description: typing "Free" into the
		// description repeats what the Free radio already publishes.
		if (String(value).trim() === 'Free') {
			entry.fields.push({ label: 'Cost', value: 'Free (radio)' });
			entry.notes.push('Choose the Free radio and leave Cost description empty.');
			context.transcript.entries.push(entry);
			return;
		}
		entry.fields.push({ label: 'Cost description', value: String(value) });
		const length = String(value).length;
		if (length > KARL_FLAGS.costDescriptionMaxChars) {
			// Measured on the OVERLAID value, never the authored one: a reviewer can
			// push a short value over the cap and pull a long one under it, so
			// measuring the original reports the wrong page in both directions.
			entry.outcome = 'FLAG';
			entry.notes.push(
				`Cost description is ${length} characters; Karl caps this field at ${KARL_FLAGS.costDescriptionMaxChars}. Shorten it before typing.`
			);
		}
		entry.notes.push(
			'Choose the Cost radio first (Free, Flat fee, Range, Minimum and up, None) — all five variants end at this same description field.'
		);
		collectLinks(context, entry, String(value));
		context.transcript.entries.push(entry);
		return;
	}

	if (usedPath === 'primaryAgency') {
		// A label, not a reference (U6, narrowed): the editor picks the Agency page
		// this names, so it is a CHOOSE with the label as the search term rather
		// than a value to type.
		entry.outcome = 'CHOOSE';
		entry.choices.push({ label: String(value), pageKey: '', slug: '' });
		context.transcript.entries.push(entry);
		return;
	}

	if (usedPath === 'partnerAgencies') {
		entry.outcome = 'CHOOSE';
		entry.notes.push(
			'A page chooser restricted to Agency pages. These entries name real SF.gov department pages outside this mockup, so search Karl for each by title.'
		);
		for (const card of value) {
			entry.choices.push({ label: card.title, pageKey: '', slug: card.url || '' });
		}
		context.transcript.entries.push(entry);
		return;
	}

	if (usedPath === 'contact') {
		emitContact(context, entry, value);
		return;
	}

	if (usedPath === 'spotlight') {
		emitSpotlightValue(context, entry, value, 'spotlight');
		return;
	}

	if (Array.isArray(value)) {
		// things_to_know: one repeated Title-and-text block per item. An item may
		// carry its own label or be a bare string, and Karl's Title field is plain
		// text with no toolbar even though its sibling Text field is rich.
		value.forEach((item, index) => {
			const label = item && typeof item === 'object' && item.label ? item.label : '';
			const text = itemText(item);
			entry.fields.push({ label: `Block ${index + 1} — Title`, value: label });
			entry.fields.push({ label: `Block ${index + 1} — Text`, value: text });
			collectLinks(context, entry, text);
		});
		context.transcript.entries.push(entry);
		return;
	}

	entry.fields.push({ label: panel.uiLabel, value: String(value) });
	collectLinks(context, entry, String(value));
	context.transcript.entries.push(entry);
}

/** Karl's Contact us block and its four sub-streams. */
function emitContact(context, entry, contact) {
	const push = (label, value) => {
		if (value) entry.fields.push({ label, value });
	};
	push('Address (snippet chooser)', contact.address);
	for (const phone of contact.phone || []) push('Phone number', phone);
	for (const email of contact.email || []) push('Email', email);
	push('Additional info — hours', contact.hours);
	for (const other of contact.other || []) push('Additional info', other);
	for (const social of contact.social || []) push(`Social media — ${social.platform}`, social.url);
	entry.notes.push(
		'Address is a snippet chooser referencing a stored Address record, not inline fields, and Phone number’s first field is labelled "Owner" rather than "Name".'
	);
	if (entry.fields.length) context.transcript.entries.push(entry);
}

/**
 * The fields an editor needs to place one photo: which file to upload, the alt
 * text to type, and the attribution. The attribution is printed for every
 * image, but only a Creative Commons licence makes it a requirement (Karl,
 * "Image guidance": title, creator, source link, licence).
 */
function pushImageFields(context, entry, image, altPath, labelPrefix) {
	const alt = resolveValue(context.page, context.reviewRecord, altPath);
	entry.overlaid = entry.overlaid || alt.overlaid;
	entry.fields.push({
		label: `${labelPrefix} — file`,
		value: `${image.src} (${image.width}×${image.height})`
	});
	entry.fields.push({ label: `${labelPrefix} — alt text`, value: String(alt.value || '') });
	const credit = image.credit || {};
	const attribution = `${credit.title ? `“${credit.title}” by ` : ''}${credit.creator}, ${credit.license} — ${credit.sourceUrl}`;
	const required = /^CC BY/i.test(String(credit.license || ''));
	entry.fields.push({
		label: `${labelPrefix} — attribution${required ? ' (required by the licence)' : ' (not required)'}`,
		value: attribution
	});
}

/** Karl's Spotlight block, wherever it is hosted. */
function emitSpotlightValue(context, entry, spotlight, basePath) {
	if (spotlight.title) entry.fields.push({ label: 'Spotlight title', value: spotlight.title });
	const description = foldTextAndBullets(spotlight.paragraphs, undefined);
	if (description) {
		entry.fields.push({ label: 'Spotlight description', value: description });
		collectLinks(context, entry, description);
	}
	if (spotlight.image) {
		pushImageFields(
			context,
			entry,
			spotlight.image,
			`${basePath}.image.alt`,
			'Spotlight image (chooser, min 1080×350)'
		);
	}
	if (spotlight.button) {
		entry.fields.push({ label: 'Button link — Link text', value: spotlight.button });
		entry.fields.push({
			label: 'Button link — destination',
			value: buttonDestination(context, spotlight, `${basePath}.button`)
		});
		noteButtonLength(entry, spotlight.button);
	}
	entry.notes.push(
		'Image alignment (Side by side / Full width) and Image position (Right / Left) are both required radios with no mockup equivalent — choose them by hand.'
	);
	const cap = KARL_FLAGS.spotlightsAllowed[context.type];
	if (cap) {
		entry.notes.push(
			`${context.type} shows up to ${cap} Spotlight${cap === 1 ? '' : 's'}. That is a rendering and editorial cap, not one the form enforces.`
		);
	}
	claim(context, basePath);
	if (entry.fields.length) context.transcript.entries.push(entry);
}

/**
 * A button's destination, as the editor has to express it. A Button link with
 * none cannot be built -- Karl's Button link is an SF.gov page or an External
 * URL -- so a missing one is flagged at `path`, the button's own.
 */
function buttonDestination(context, holder, path) {
	if (holder.buttonTarget) {
		const destination = context.pages[holder.buttonTarget];
		return `SF.gov page → "${destination ? destination.title : holder.buttonTarget}"`;
	}
	if (holder.buttonUrl) return `External URL → ${holder.buttonUrl}`;
	context.transcript.flags.push({
		path,
		reason: `The button “${holder.button}” has no destination. A Button link must point to an SF.gov page or an External URL, so supply one before saving.`
	});
	return 'None';
}

/**
 * Report a button label over the cap as a violation to fix.
 *
 * Reworded 2026-08-23 with the precedence reversal (O14). This used to tell the
 * reviewer the 25-character rule was "editorial guidance, not a schema limit —
 * the field accepts 255", which under the old precedence was true and is now
 * the opposite of the instruction: the Help Center governs, so 25 is the rule
 * and the form's 255 is a gap in the form. Telling a reviewer the cap is
 * optional while the field map says it is binding is worse than saying nothing.
 */
function noteButtonLength(entry, label) {
	if (label.length > KARL_FLAGS.buttonLabelMaxChars) {
		entry.notes.push(
			`Link text is ${label.length} characters, over the ${KARL_FLAGS.buttonLabelMaxChars}-character limit. Shorten it. The field itself accepts ${KARL_FLAGS.buttonLabelFormAcceptsChars}, so an over-length label saves without error — the form does not enforce this and will not catch it for you.`
		);
	}
}

/** One field of a matched section (Agency's two required section headings). */
function emitSectionField(context, panel, source, section, index) {
	const path = `sections.${index}.${source.field}`;
	const { value, overlaid } = resolveValue(context.page, context.reviewRecord, path);
	claim(context, path);
	if (!value) return emitEmptyPanel(context, panel);
	const entry = newEntry(panel, 'TYPE');
	entry.overlaid = overlaid;
	entry.fields.push({ label: panel.uiLabel, value: String(value) });
	if (panel.note) entry.notes.push(panel.note);
	context.transcript.entries.push(entry);
}

/**
 * One matched section, emitted by its shape and by the source's scope.
 *
 * `source.emit` narrows WHAT of the section this panel takes, which is the
 * generalization of `source.field`. Resource Collection needs it: one mockup
 * section carrying both `paragraphs[]` and `cards[]` maps to TWO Karl panels —
 * `introductory_text` (a Title-and-text block with no chooser at all) and
 * `body` → Resources (a links list). Without a scope, both panels emitted the
 * whole section, so the transcript told an editor to pick pages inside a panel
 * that has no page chooser, and printed the same links twice.
 */
function emitSection(context, panel, source, section, index) {
	const cardClass = context.classes[index];
	const scope = source.emit || 'all';
	const entry = newEntry(panel, 'TYPE');
	entry.inferred = Boolean(source.inferred);
	entry.sectionIndex = index;
	entry.scope = scope;
	if (panel.note) entry.notes.push(panel.note);
	if (entry.inferred) {
		// The Transaction reasoning is about Transaction's Custom Section; on the
		// types not yet in use (Step by step, Location) the field map records the
		// panels and no mockup source at all.
		entry.notes.push(
			context.type === 'Transaction'
				? 'Inferred mapping — the field map documents this panel only for supporting sections. A Transaction page has no general body, and this is its only repeatable Title-and-text panel, so verify the destination before saving.'
				: `Inferred mapping — the field map lists this panel on ${context.type} pages but records no mockup source for it, so verify the destination before saving.`
		);
	}

	const headingPath = `sections.${index}.heading`;
	const heading = resolveValue(context.page, context.reviewRecord, headingPath);
	// Read by the walkthrough drawer, which labels a step by its section: nine
	// rows reading "Information section" give a reviewer nothing to find.
	entry.heading = String(heading.value ?? '');
	claim(context, headingPath);

	if (section.steps) {
		// The section's own heading is NOT typed anywhere: Karl's What to Do panel
		// carries its own fixed label, and `special_cases` overrides the headings of
		// supporting_information and custom_section, not this one. Saying so is the
		// point — an editor who sees the mockup heading and no instruction for it
		// will otherwise go looking for a field that does not exist. Step by step's
		// Steps panel has no heading field either; its blocks are Steps.
		entry.notes.push(
			context.type === 'Step by step'
				? `The mockup heading “${heading.value || ''}” is not typed anywhere — Karl’s Steps panel has no heading field. Each step below becomes one Step block.`
				: `The mockup heading “${heading.value || ''}” is not typed anywhere — Karl’s What to Do panel carries its own label. Each step below becomes one Section block.`
		);
		emitSteps(context, entry, section, index);
		context.transcript.entries.push(entry);
		return;
	}

	if (section.component === 'spotlight') {
		emitSectionSpotlight(context, entry, section, index, heading.value);
		return;
	}

	if (context.type === 'Agency' && panel.rawName === 'quicklinks') {
		emitQuickLinks(context, entry, section, index, heading.value);
		return;
	}

	if (section.facts) {
		entry.fields.push({ label: 'Facts title', value: String(heading.value || '') });
		section.facts.forEach((fact, factIndex) => {
			entry.fields.push({ label: `Fact ${factIndex + 1} — title`, value: fact.label });
			entry.fields.push({ label: `Fact ${factIndex + 1} — text`, value: fact.text });
		});
		claim(context, `sections.${index}.facts`);
		entry.notes.push(
			'Fact items can’t be edited in this review, so these are the authored values rather than reviewed ones.'
		);
		// Top facts is a Facts title and Fact items and nothing else, so prose
		// beside the facts has no field: flagged, not typed.
		for (const field of ['paragraphs', 'bullets']) {
			const path = `sections.${index}.${field}`;
			const { value } = resolveValue(context.page, context.reviewRecord, path);
			claim(context, path);
			if (
				!foldTextAndBullets(field === 'paragraphs' ? value : [], field === 'bullets' ? value : [])
			)
				continue;
			context.transcript.flags.push({
				path,
				reason:
					'Top facts has only a Facts title and Fact items, with no text field. Fold this text into a Fact item, or drop it.'
			});
		}
		if (section.callout)
			emitCallout(context, entry, section.callout, `sections.${index}.callout`, {
				host: 'Top facts',
				field: 'a Fact item'
			});
		context.transcript.entries.push(entry);
		return;
	}

	if (
		scope !== 'prose' &&
		section.cards &&
		(cardClass === 'inherits' || cardClass === 'title-only')
	) {
		// A cards-scoped panel is a Resource section, which does have a Title of
		// its own — unlike a Related panel, which is a bare page list with no
		// fields at all, so the heading is printed only in the scoped case.
		if (scope === 'cards' && heading.value) {
			entry.fields.push({ label: 'Resource section — Title', value: String(heading.value) });
		}
		// Agency's Services and Resources Subsections hold a Title and a links
		// list, nothing else ("Add a subsection Title ... Add an SF.gov page or
		// External link"; field map E1). So the heading is the Subsection's
		// Title, and the intro prose is NOT emitted: left unconsumed, the sweep
		// reports it as U20 rather than this transcript inventing a Text field.
		// Location's Services panel has the same Subsection shape: on the live
		// sf.gov/location--san-francisco-city-hall (2026-11-29) each group of
		// service links sits under its own subsection heading.
		const subsection =
			(context.type === 'Agency' &&
				(panel.rawName === 'services' || panel.rawName === 'resources')) ||
			(context.type === 'Location' && panel.rawName === 'services');
		if (subsection && heading.value) {
			entry.fields.push({ label: 'Subsection — Title', value: String(heading.value) });
		}
		emitCardChoices(context, entry, section, index, cardClass);
		// A Topic's Services and Resources blocks carry a Title of their own (the
		// live sf.gov/topics--healthy-housing-conditions titles each one), unlike
		// a Related panel, so a Topic block keeps its heading.
		const titledBlock = context.type === 'Topic' && panel.rawName === 'content_fields';
		if (scope === 'all' && !subsection)
			emitSectionProse(
				context,
				entry,
				section,
				index,
				titledBlock ? { heading: heading.value } : {}
			);
		context.transcript.entries.push(entry);
		return;
	}

	if (scope !== 'prose' && section.cards && context.type === 'Report') {
		// U15: Report has no page-card block. Each card becomes an inline hyperlink
		// inside the Body rich text, which is the mockup's own fallback note and
		// the only thing the chooser allows.
		entry.fields.push({ label: 'Body — Heading 2', value: String(heading.value || '') });
		emitSectionProse(context, entry, section, index, { headingAlreadyEmitted: true });
		entry.notes.push(
			'Report has no page-card block — each of these becomes a hyperlink inside the Body rich text, and the card’s own description is dropped.'
		);
		for (const card of section.cards) {
			const target = card.target || card.url || '#';
			// A card's URL is nowhere else in the transcript, unlike an inline link's,
			// so an external one is printed (as emitAuthoredCards does).
			const representation =
				!card.target && card.url
					? `External link → ${card.url}`
					: linkRepresentation(target, context.pages);
			entry.links.push({ label: card.title, target, representation });
			// Report cards carry no Entry numbering, so the note names its link.
			if (card.karl) entry.notes.push(`“${card.title}” — ${card.karl}`);
		}
		claim(context, `sections.${index}.cards`);
		context.transcript.entries.push(entry);
		return;
	}

	if (scope !== 'prose' && section.cards && cardClass !== 'authored') {
		// The classifier could not place this section, so what its cards publish is
		// unknown. Guessing TYPE would reintroduce the exact defect
		// js/core/card-inheritance.js exists to prevent — here as an instruction a human
		// executes — and guessing CHOOSE would silently drop authored copy.
		context.transcript.flags.push({
			path: `sections.${index}.cards`,
			reason:
				'It isn’t settled whether these cards publish their own text or the linked page’s. Ask the content team before typing anything from them.'
		});
		claim(context, `sections.${index}.cards`);
	}

	if (SINGLE_RICH_TEXT.has(`${context.type}:${panel.rawName}`)) {
		// One rich-text field and no Title, so the heading has no field of its own.
		if (heading.value)
			entry.notes.push(
				`${panel.uiLabel} is a single rich-text field with no Title, so the mockup heading “${heading.value}” has no field of its own. Type it as the first line of the text, or leave it out.`
			);
		emitSectionProse(context, entry, section, index, {
			headingAlreadyEmitted: true,
			textLabel: panel.uiLabel
		});
	} else if (scope !== 'cards')
		emitSectionProse(context, entry, section, index, { heading: heading.value });
	if (scope !== 'prose' && section.cards && cardClass === 'authored') {
		emitAuthoredCards(context, panel, entry, section, index, scope, heading.value);
		claim(context, `sections.${index}.cards`);
	}
	if (entry.fields.length || entry.links.length) context.transcript.entries.push(entry);
}

/** A URL that names a file, which Karl takes through the Document Picker rather than as a link. */
function isDocumentUrl(url) {
	return /\.(pdf|docx?|xlsx?|pptx?|csv|rtf|odt|ods|txt)(?:[?#]|$)/i.test(String(url || ''));
}

/**
 * Panels that are one rich-text field with no Title, so a section heading has
 * nowhere to go: Step by step's Intro (field map, Step by step: `intro`).
 */
const SINGLE_RICH_TEXT = new Set(['Step by step:intro']);

/**
 * A section's authored cards: each entry's own title and text, where it goes,
 * and the card's Karl note.
 *
 * Where a card goes depends on what it lands in. A Resource Collection's Body
 * is a stream of Documents and Resources blocks, so each entry is an item
 * with a destination of its own: a file URL is uploaded through the Document
 * Picker (ownerHub's fee schedule), and anything else is a link. Everywhere
 * else an authored card folds into Title and text rich text (tenantRights'
 * "Where to get tenant help"), so it is typed as no field of its own: its
 * destination joins the Link-tool list with the rest of that block's links. That list prints only "External link"
 * for an inline link, whose URL is in the text; a card's URL is nowhere else
 * in the transcript, so it is printed here.
 *
 * A cards-scoped block's prose half went to another panel with the heading,
 * so the heading is printed again as this block's own Title, as the
 * `inherits`/`title-only` branch does; without it, two card sections on one
 * page came out as two untitled Body blocks each numbered from Entry 1.
 */
function emitAuthoredCards(context, panel, entry, section, index, scope, heading) {
	const itemised = context.type === 'Resource Collection' && panel.rawName === 'body';
	const isDocument = (card) => itemised && !card.target && isDocumentUrl(card.url);
	const isLink = (card) => Boolean(card.target || card.url) && !isDocument(card);
	if (scope === 'cards' && heading) {
		// Karl keeps documents and links in separate blocks, so a section mixing
		// them (languageGuides' PDFs beside its videos) is two sections under one
		// heading. A section with neither, still placeholders, is a Document one.
		const hasLinks = section.cards.some(isLink);
		const kinds = hasLinks && !section.cards.some(isDocument) ? [] : ['Document'];
		if (hasLinks) kinds.push('Resource');
		for (const kind of kinds) {
			entry.fields.push({ label: `${kind} section — Title`, value: String(heading) });
		}
	}
	section.cards.forEach((card, cardIndex) => {
		const prefix = `Entry ${cardIndex + 1}`;
		const target = card.target || card.url;
		const representation = card.target
			? linkRepresentation(card.target, context.pages)
			: `External link → ${card.url}`;
		if (!itemised) {
			// Title and text is a Title and a rich Text and nothing else, so a card
			// here has no Entry fields: it is a link in the Text, labelled with the
			// card's title, as Report's Body takes its cards.
			if (target) entry.links.push({ label: card.title, target, representation });
			else
				context.transcript.flags.push({
					path: `sections.${index}.cards.${cardIndex}`,
					reason: `“${card.title}” has no destination. It becomes a link in this block’s Text, so it needs a page or a URL to link to.`
				});
			if (card.text)
				entry.notes.push(
					`“${card.title}” — its description has no field of its own: work it into the Text beside the link, or drop it. It reads: “${card.text}”`
				);
			if (card.karl) entry.notes.push(`“${card.title}” — ${card.karl}`);
			return;
		}
		entry.fields.push({ label: `${prefix} — Title`, value: card.title });
		if (card.text) entry.fields.push({ label: `${prefix} — Text`, value: card.text });
		if (isDocument(card)) {
			entry.fields.push({
				label: `${prefix} — Document to upload (Document Picker)`,
				value: String(card.url)
			});
		} else if (target) {
			entry.fields.push({ label: `${prefix} — Link`, value: representation });
		} else {
			// A Body entry IS its file or its link: Karl has no item that is only a
			// title and text, so without either this entry cannot be built.
			context.transcript.flags.push({
				path: `sections.${index}.cards.${cardIndex}`,
				reason: `${prefix} “${card.title}” has no file to upload or link to enter. Every Resource Collection Body entry is an uploaded document or a link, so supply one before building this entry.`
			});
		}
		if (card.karl) entry.notes.push(`${prefix} — ${card.karl}`);
	});
}

/** The most Quick links an Agency page takes (Help Center, "Quick links on an Agency page"). */
const QUICK_LINKS_MAX = 4;

/**
 * An Agency's Quick links: each card is one Quick link, typed as its link
 * (an SF.gov page or an External link) and its own Title and Description.
 * Unlike a Services or Resources Subsection entry, a Quick link does not
 * inherit its words from the page it links to: the Help Center says "Add a
 * title and description for your Quick link. This is what will display on
 * the page." The panel has no heading field, so the section heading is not
 * typed, and it has no text field, so prose beside the links is flagged.
 */
function emitQuickLinks(context, entry, section, index, heading) {
	entry.notes.push(
		`The mockup heading “${heading || ''}” is not typed anywhere — Karl’s Quick links panel has no heading field. Each card below becomes one Quick link.`
	);
	const cards = section.cards || [];
	if (cards.length > QUICK_LINKS_MAX)
		context.transcript.flags.push({
			path: `sections.${index}.cards`,
			reason: `Karl takes up to ${QUICK_LINKS_MAX} Quick links on an Agency page, and this section has ${cards.length}. Drop or move the extra links.`
		});
	cards.forEach((card, cardIndex) => {
		const prefix = `Quick link ${cardIndex + 1}`;
		if (card.target) {
			entry.fields.push({
				label: `${prefix} — Link`,
				value: linkRepresentation(card.target, context.pages)
			});
		} else if (card.url) {
			entry.fields.push({ label: `${prefix} — Link`, value: `External link → ${card.url}` });
		} else {
			context.transcript.flags.push({
				path: `sections.${index}.cards.${cardIndex}`,
				reason: `${prefix} “${card.title}” has no destination. A Quick link is an SF.gov page or an External link, so it needs one.`
			});
		}
		entry.fields.push({ label: `${prefix} — Title`, value: String(card.title ?? '') });
		entry.fields.push({ label: `${prefix} — Description`, value: String(card.text ?? '') });
		if (card.karl) entry.notes.push(`${prefix} — ${card.karl}`);
	});
	claim(context, `sections.${index}.cards`);
	for (const field of ['paragraphs', 'bullets']) {
		const path = `sections.${index}.${field}`;
		const { value } = resolveValue(context.page, context.reviewRecord, path);
		claim(context, path);
		if (!foldTextAndBullets(field === 'paragraphs' ? value : [], field === 'bullets' ? value : []))
			continue;
		context.transcript.flags.push({
			path,
			reason:
				'Quick links has only a link, a Title and a Description for each entry, with no text field. Drop this text, or move it to the About field.'
		});
	}
	context.transcript.entries.push(entry);
}

/** A section that maps to a Spotlight block. */
function emitSectionSpotlight(context, entry, section, index, heading) {
	emitSpotlightValue(
		context,
		entry,
		{
			title: heading,
			paragraphs: section.paragraphs,
			image: section.image,
			button: section.button,
			buttonTarget: section.buttonTarget,
			buttonUrl: section.buttonUrl
		},
		`sections.${index}`
	);
	for (const field of ['paragraphs', 'image', 'button', 'buttonUrl']) {
		if (section[field]) claim(context, `sections.${index}.${field}`);
	}
	if (section.callout)
		emitCallout(context, entry, section.callout, `sections.${index}.callout`, {
			host: 'A Spotlight',
			field: 'the Spotlight description'
		});
}

/** The prose half of a section: heading, paragraphs, bullets, table, callout. */
function emitSectionProse(context, entry, section, index, options) {
	if (!options.headingAlreadyEmitted && options.heading !== undefined) {
		// Report's Body is one rich text field with no Title of its own — a
		// section heading becomes a Heading 2 INSIDE it, which is also what
		// auto-generates the published page's table of contents. Labelling it
		// "Title" would send an editor looking for a field the Body block does not
		// have.
		if (context.type === 'Report') {
			entry.fields.push({ label: 'Body — Heading 2', value: String(options.heading || '') });
			entry.notes.push(
				'Every Body block on this page can go in one Body field: Heading 2 auto-generates the table of contents and Heading 3 appears under "See all sections". Do not use Heading 4, 5 or 6 — they never render.'
			);
		} else {
			entry.fields.push({ label: 'Title', value: String(options.heading || '') });
		}
	}
	const paragraphsPath = `sections.${index}.paragraphs`;
	const bulletsPath = `sections.${index}.bullets`;
	const paragraphs = resolveValue(context.page, context.reviewRecord, paragraphsPath);
	const bullets = resolveValue(context.page, context.reviewRecord, bulletsPath);
	const text = foldTextAndBullets(paragraphs.value, bullets.value, section.ordered === true);
	if (text) {
		entry.fields.push({ label: options.textLabel || 'Text', value: text });
		entry.overlaid = entry.overlaid || paragraphs.overlaid || bullets.overlaid;
		collectLinks(context, entry, text);
		claim(context, paragraphsPath);
		claim(context, bulletsPath);
	}

	// `after`: text below the list or table, in the same rich-text field.
	const afterPath = `sections.${index}.after`;
	const after = resolveValue(context.page, context.reviewRecord, afterPath);
	const afterText = foldTextAndBullets(after.value, []);
	if (afterText) {
		entry.fields.push({
			label: section.table
				? 'Body — Text after the table'
				: `${options.textLabel || 'Text'} (after the list)`,
			value: afterText
		});
		entry.overlaid = entry.overlaid || after.overlaid;
		collectLinks(context, entry, afterText);
		claim(context, afterPath);
	}

	if (section.table) {
		const tablePath = `sections.${index}.table`;
		const table = resolveValue(context.page, context.reviewRecord, tablePath);
		if (context.type === 'Report') {
			entry.table = table.value;
			entry.notes.push(
				'Table block: choose the header option first, then add a column per heading. Use 2 or 3 columns — more forces horizontal scrolling on a phone — and note that text inside a table is not machine translated while the rest of sf.gov is.'
			);
			claim(context, tablePath);
		}
		// On any other type the table is left unconsumed and reported by the sweep:
		// Report is the only Karl content type with a Table block, so there is
		// genuinely nowhere for one to go.
	}

	// Information's stream offers Title and text | Image | Callout, so a section
	// photo becomes its own Image block right after this one. Any other type is
	// left unconsumed for the sweep, the same as a table: `imagePlacement` in
	// $lib/corpus/sectionImage refuses those placements too.
	if (section.image && context.type === 'Information') {
		pushImageFields(
			context,
			entry,
			section.image,
			`sections.${index}.image.alt`,
			'Then add an Image block'
		);
		entry.notes.push(
			'The Image is a separate block in the Information section stream: add it directly after this Title and text block (+ → Image → Choose an image → Upload), then type the alt text. Information images show uncropped and need to be at least 700px wide.'
		);
		claim(context, `sections.${index}.image`);
	}

	if (section.callout)
		emitCallout(
			context,
			entry,
			section.callout,
			`sections.${index}.callout`,
			CALLOUT_FOLD[`${context.type}:${entry.rawName}`]
		);
}

/**
 * Hosts with no callout field, and the field of theirs a callout folds into.
 * Campaign's Additional content is an Accordion section: "Title, Accordion
 * sidebar, Accordion item" (field map, Campaign), with no Callout block.
 */
const CALLOUT_FOLD = {
	'Campaign:additional_content': {
		host: 'A Campaign Accordion section',
		field: 'the Accordion sidebar'
	}
};

/**
 * A Callout block, and the title problem every one of them has.
 *
 * `foldInto` names the field to fold the callout into when its host has no
 * callout field at all (a Spotlight anywhere; a Campaign Accordion section).
 * Then nothing is typed: the callout is flagged, so it counts, rather than
 * printed under a label the editor would look for and not find.
 */
function emitCallout(context, entry, callout, basePath, foldInto) {
	const textPath = `${basePath}.text`;
	const text = resolveValue(context.page, context.reviewRecord, textPath);
	if (foldInto) {
		const titlePath = `${basePath}.title`;
		const title = resolveValue(context.page, context.reviewRecord, titlePath);
		if (text.value || title.value) {
			context.transcript.flags.push({
				path: text.value ? textPath : titlePath,
				reason: `${foldInto.host} has no callout field. Fold this callout into ${foldInto.field}, or drop it.`
			});
		}
		claim(context, textPath);
		claim(context, titlePath);
		return;
	}
	if (text.value) {
		// U18: Report's `content` chooser offers Body and Table and nothing else —
		// opened in the live form on 2026-08-15, against a component matrix that
		// claims Callout: Yes. There is no Callout block to put this in, so it
		// folds into the Body rich text, and the transcript says which rather than
		// labelling it as a block that does not exist.
		const isReport = context.type === 'Report';
		entry.fields.push({
			label: isReport
				? 'Body — fold in as a bolded lead-in (Report has no Callout block)'
				: 'Callout (rich text, no title field)',
			value: String(text.value)
		});
		if (isReport) {
			context.transcript.flags.push({
				path: textPath,
				reason:
					'Report’s content chooser offers Body and Table only, so this callout has no block of its own. Fold it into the Body rich text as a bolded lead-in.'
			});
		}
		collectLinks(context, entry, String(text.value));
		claim(context, textPath);
	}
	const titlePath = `${basePath}.title`;
	const title = resolveValue(context.page, context.reviewRecord, titlePath);
	if (title.value && title.value !== false) {
		// U2. Folding it into the rich text as a bolded lead-in is a content
		// judgement, and this tool does not make those — it reports the problem and
		// leaves the decision with the person who owns the copy.
		context.transcript.flags.push({
			path: titlePath,
			reason: `Callout title "${title.value}" has no Karl field — every Karl Callout is a single rich text field with no title. Fold it into the rich text as a bolded lead-in, or get a field added.`
		});
		claim(context, titlePath);
	}
}

/** A section's cards, where the cards are pickers rather than authored copy. */
function emitCardChoices(context, entry, section, index, cardClass) {
	entry.outcome = 'CHOOSE';
	// Campaign's Related is link shape 4: every entry is an SF.gov page or an
	// External URL plus a required "Link text" (field map, Campaign:
	// `related_links`, "Page" and "Link text" per entry). It still has no
	// description, but it is not a bare page list, so each entry gets its text.
	const linkText = context.type === 'Campaign' && entry.rawName === 'related_links';
	entry.notes.push(
		linkText
			? 'Each entry is an SF.gov page or an External URL with a Link text, which Karl requires. Choose the page (or enter the URL) and type its Link text. The block has no description field.'
			: cardClass === 'inherits'
				? 'This block publishes the destination page’s title and its summary. Choose the page and type no description — anything typed here cannot appear.'
				: 'This block publishes the destination page’s title and a link, and nothing else. Choose the page and type no description.'
	);
	section.cards.forEach((card, cardIndex) => {
		if (linkText) {
			entry.fields.push({ label: `Entry ${cardIndex + 1} — Link text`, value: card.title });
			if (!card.target)
				entry.fields.push({
					label: `Entry ${cardIndex + 1} — External URL`,
					value: card.url || ''
				});
		}
		if (card.target) {
			const destination = context.pages[card.target];
			entry.choices.push({
				label: destination ? destination.title : card.target,
				pageKey: card.target,
				slug: destination ? destination.slug : ''
			});
			return;
		}
		// An external entry has no destination page to inherit from, so it carries
		// its own authored text — settled by the 332-page departments--* census. In
		// a title-only block the opposite holds: that component renders no
		// description for ANY entry, so a description here is dead.
		entry.outcome = entry.choices.length ? entry.outcome : 'TYPE';
		if (!linkText) {
			entry.fields.push({ label: `External link ${cardIndex + 1} — Title`, value: card.title });
			entry.fields.push({ label: `External link ${cardIndex + 1} — URL`, value: card.url || '' });
		}
		if (cardClass === 'inherits' && card.text && !linkText) {
			entry.fields.push({
				label: `External link ${cardIndex + 1} — Description`,
				value: card.text
			});
		} else if (card.text) {
			context.transcript.flags.push({
				path: `sections.${index}.cards.${cardIndex}.text`,
				reason: `This entry carries a description, but the block it sits in renders no description for any entry. Typing it publishes nothing — delete it from the mockup rather than pasting it.`
			});
		}
	});
	claim(context, `sections.${index}.cards`);
}

/** A section's steps, as Karl what_to_do Section blocks. */
function emitSteps(context, entry, section, index) {
	// Step by step's steps are Step blocks, not Transaction's what_to_do
	// Sections: "Each step has: Title*, Cost, Time the step takes, Step
	// description, Optional: Link to a transaction" (Karl help: Steps), and
	// "Each step can link to one or no transaction" (How a Step by step page
	// works). Using Transaction's labels there sent an editor looking for
	// "Section specifics" on a form that has none.
	const stepByStep = context.type === 'Step by step';
	const label = (n, field) =>
		stepByStep
			? {
					title: `Step ${n} — Title`,
					text: `Step ${n} — Step description`,
					linkText: `Step ${n} — Transaction link (choose the Transaction page)`,
					destination: `Step ${n} — Transaction link → page`
				}[field]
			: {
					title: `Section ${n} — Section title`,
					text: `Section ${n} — Section specifics → Text`,
					linkText: `Section ${n} — Section specifics → Button link → Link text`,
					destination: `Section ${n} — Button link → destination`
				}[field];
	section.steps.forEach((step, stepIndex) => {
		const base = `sections.${index}.steps.${stepIndex}`;
		const title = resolveValue(context.page, context.reviewRecord, `${base}.title`);
		entry.fields.push({
			label: label(stepIndex + 1, 'title'),
			value: String(title.value || '')
		});
		claim(context, `${base}.title`);

		const text = resolveValue(context.page, context.reviewRecord, `${base}.text`);
		const bullets = resolveValue(context.page, context.reviewRecord, `${base}.bullets`);
		const folded = foldTextAndBullets(text.value, bullets.value);
		if (folded) {
			entry.fields.push({
				label: label(stepIndex + 1, 'text'),
				value: folded
			});
			collectLinks(context, entry, folded);
			entry.overlaid = entry.overlaid || text.overlaid || bullets.overlaid;
		}
		claim(context, `${base}.text`);
		claim(context, `${base}.bullets`);

		if (step.button) {
			entry.fields.push({
				label: label(stepIndex + 1, 'linkText'),
				value: step.button
			});
			entry.fields.push({
				label: label(stepIndex + 1, 'destination'),
				value: buttonDestination(context, step, `${base}.button`)
			});
			noteButtonLength(entry, step.button);
			claim(context, `${base}.button`);
			claim(context, `${base}.buttonUrl`);
		}

		// `after`: a second Text block below the Button link, e.g. "Other ways to
		// report" on the report pages. Karl's Section specifics stream takes blocks
		// in any order, so it is a sibling Text block after the button.
		const after = resolveValue(context.page, context.reviewRecord, `${base}.after`);
		const afterText = foldTextAndBullets(after.value, []);
		if (afterText) {
			entry.fields.push({
				label: stepByStep
					? `Step ${stepIndex + 1} — Step description (after the link)`
					: `Section ${stepIndex + 1} — Section specifics → Text (after the Button link)`,
				value: afterText
			});
			collectLinks(context, entry, afterText);
			entry.overlaid = entry.overlaid || after.overlaid;
		}
		claim(context, `${base}.after`);

		if (step.callout) emitCallout(context, entry, step.callout, `${base}.callout`);
	});
	claim(context, `sections.${index}.steps`);
	entry.notes.push(
		stepByStep
			? 'Each step is one Step block: its Title, then its Step description (text and bullets together). A step can link to one Transaction page or none, chosen with the page chooser rather than typed.'
			: 'A step with text, a button and a callout becomes one Section block whose Section specifics holds a Text, a Button link and a Callout as siblings — not fields on the step.'
	);
}

/** Pull inline links out of an emitted value and record them on the entry. */
function collectLinks(context, entry, text) {
	for (const link of extractInlineLinks(text, context.pages)) entry.links.push(link);
}

/** The Promote tab, identical on all eight types. */
function emitPromoteTab(context) {
	const entry = newEntry(
		{ uiLabel: PROMOTE_PANEL.uiLabel, rawName: 'promote', docLine: PROMOTE_PANEL.docLine },
		'TYPE'
	);
	for (const field of PROMOTE_PANEL.fields) {
		const { value } = resolveValue(context.page, context.reviewRecord, field.path);
		claim(context, field.path);
		if (value)
			entry.fields.push({ label: `${field.label} (\`${field.rawName}\`)`, value: String(value) });
	}
	entry.notes.push(
		'The slug is required and lives on the Promote tab, so a page cannot be saved from the Content tab alone.'
	);
	if (entry.fields.length) context.transcript.entries.push(entry);
}

/**
 * Everything on the page that carries content and reached no panel.
 *
 * This is the half that makes the transcript honest: without it, content with
 * no Karl destination simply does not appear, and an absence reads as "there
 * was nothing there" rather than as "there is nowhere for this to go".
 */
function sweepUnconsumed(context) {
	const { page, consumed, transcript, type } = context;
	for (const [field, value] of Object.entries(page)) {
		if (field === 'sections' || NOT_MIGRATED_PAGE_FIELDS.has(field)) continue;
		if (value === undefined || value === null || value === '') continue;
		if (consumed.has(field)) continue;
		if (field === 'whatToKnow' || field === 'contact' || field === 'spotlight') {
			// Consumed as a whole when their panel exists; the panel adds the bare
			// key. A sub-key left over is not addressable as its own Karl field, so
			// reporting the container is the honest granularity.
			if ([...consumed].some((path) => path === field || path.startsWith(`${field}.`))) continue;
		}
		transcript.unmapped.push({
			path: field,
			shape: `${kebab(type)}-page-${kebab(field)}`,
			reason: `No ${type} panel documented in the field map accepts this content.`
		});
	}

	context.sections.forEach((section, index) => {
		const missing = SECTION_CONTENT_FIELDS.filter(
			(field) => section[field] && !consumed.has(`sections.${index}.${field}`)
		);
		// A heading rides along with whatever else in its section is unmapped: the
		// finding is the section, and reporting its title as a second finding
		// inflates the count without naming anything new. It is reported on its own
		// only when it really is the one thing with nowhere to go.
		const fields = missing.length > 1 ? missing.filter((field) => field !== 'heading') : missing;
		for (const field of fields) {
			transcript.unmapped.push({
				path: `sections.${index}.${field}`,
				shape: unmappedShape(type, section, field),
				reason: unmappedReason(type, section, field)
			});
		}
		// Same reasoning one level down: if the steps container itself has no home,
		// every field of every step is the same finding. Reporting them separately
		// turned one Information page into eleven findings and buried the one that
		// names the actual problem.
		if (missing.includes('steps')) return;
		for (const [stepIndex, step] of (section.steps || []).entries()) {
			for (const field of STEP_CONTENT_FIELDS) {
				if (!step[field]) continue;
				const path = `sections.${index}.steps.${stepIndex}.${field}`;
				if (consumed.has(path)) continue;
				transcript.unmapped.push({
					path,
					shape: `${kebab(type)}-step-${field}`,
					reason: `This step content has no Karl block on ${type} pages.`
				});
			}
		}
	});
}

/** Why one unconsumed field has no home, in the words the register uses. */
function unmappedReason(type, section, field) {
	if (field === 'button' || field === 'buttonUrl') {
		return 'A button outside any step has no place in Karl: a Transaction’s only button sits inside a What to do section, and a Report’s only inside the Spotlight.';
	}
	if (field === 'steps' && type === 'Information') {
		return 'Steps on an Information page have no place in Karl: Information has no What to do container. Karl’s Step by step type fits the steps but has no Cost and no Things to know, so retyping the page would drop its What to know entirely.';
	}
	if (field === 'cards' && type === 'Topic') {
		return 'A Topic page has no Related field. Either this panel moves into the page’s content as a Resources block, or the page drops it.';
	}
	if (field === 'table') {
		return 'Report is the only Karl content type with a Table block, so a table on this type has nowhere to go.';
	}
	if (
		(field === 'paragraphs' || field === 'bullets') &&
		type === 'Agency' &&
		(section.component === 'services' || section.component === 'resources')
	) {
		return 'An Agency Services or Resources subsection carries a single optional Title and a list of links. There is no description field, so this prose has nowhere to go.';
	}
	return `This part of the section has no panel on ${type} pages.`;
}

/**
 * Render a transcript as the markdown an editor reads.
 *
 * The decision goes at the TOP and on every panel, because approval in this
 * tool is per PAGE and not per field: there is no field-level approval to
 * report, so a not-approved page has to be marked throughout rather than
 * exported as though it were signed off.
 * @param {object} transcript
 * @returns {string}
 */
function renderTranscriptMarkdown(transcript) {
	const lines = [];
	const caveat = transcript.approved ? '' : ' — page not approved';
	lines.push(`# ${transcript.title} — Karl transcript`);
	lines.push('');
	lines.push(`**Karl path:** ${transcript.navPath}`);
	if (transcript.reviewed) {
		const who = [transcript.reviewer, transcript.reviewDate].filter(Boolean).join(', ');
		lines.push(`**Decision:** ${transcript.decision}${who ? ` (${who})` : ''}`);
	} else {
		lines.push('**Decision:** no review recorded');
	}
	lines.push(
		`**Page key:** \`${transcript.pageKey}\` · **Slug:** \`${transcript.slug}\` · **Type:** ${transcript.type}`
	);
	lines.push('');
	if (!transcript.approved) {
		lines.push(
			'**NOT APPROVED — do not publish from this transcript.** Approval in this tool is per page, not per field, so nothing below is signed off.'
		);
		lines.push('');
	}
	lines.push(
		'> Every keystroke below is yours to make. This file is an export, not an approval, and nothing here has been written to Karl.'
	);
	lines.push('');

	for (const entry of transcript.entries) {
		lines.push(`### ${entry.uiLabel} — \`${entry.rawName}\` [${entry.outcome}]${caveat}`);
		lines.push('');
		if (entry.inferred) {
			lines.push('⚠ Inferred mapping — verify the destination before saving.');
			lines.push('');
		}
		for (const note of entry.notes) {
			lines.push(`_${note}_`);
			lines.push('');
		}
		for (const field of entry.fields) {
			lines.push(`**${field.label}:**`);
			lines.push('');
			lines.push(field.value === '' ? '_(empty)_' : field.value);
			lines.push('');
		}
		entry.choices.forEach((choice, index) => {
			lines.push(
				`${index + 1}. Choose page: "${choice.label}"${choice.pageKey ? ` (\`${choice.pageKey}\`${choice.slug ? ` → /${choice.slug}` : ''})` : ''}`
			);
		});
		if (entry.choices.length) lines.push('');
		if (entry.table) {
			// The separator row is not decoration: without it every row renders as a
			// header, and the whole point of printing a table here is that an editor
			// can see which cell goes in which column.
			entry.table.forEach((row, rowIndex) => {
				lines.push(`| ${row.join(' | ')} |`);
				if (rowIndex === 0) lines.push(`| ${row.map(() => '---').join(' | ')} |`);
			});
			lines.push('');
		}
		if (entry.links.length) {
			lines.push('**Links in this text — recreate each with the Link tool, do not paste them:**');
			lines.push('');
			for (const link of entry.links) {
				lines.push(`- "${link.label}" → ${link.representation}`);
			}
			lines.push('');
		}
	}

	if (transcript.flags.length) {
		lines.push(`## Flags — resolve before saving${caveat}`);
		lines.push('');
		for (const flag of transcript.flags) {
			lines.push(`- \`${flag.path}\` — ${flag.reason}`);
		}
		lines.push('');
	}

	if (transcript.unmapped.length) {
		lines.push('## Unmapped — no documented Karl destination');
		lines.push('');
		lines.push('Nothing below has a field to be typed into.');
		lines.push('');
		for (const finding of transcript.unmapped) {
			lines.push(`- \`${finding.path}\` — ${finding.reason}`);
		}
		lines.push('');
	}

	return lines.join('\n');
}

export { buildTranscript, renderTranscriptMarkdown };
