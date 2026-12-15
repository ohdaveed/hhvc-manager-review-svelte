# Antislop Audit 001 Implementation Plan

**Status:** complete. All 16 findings were fixed in #379 (`1b9922c`); boxes ticked 2026-12-15.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Resolve all 16 findings from `anti-slop/audit-001-2026-12-04.md` on branch `fix/antislop-audit-001` while keeping all repo ratchets, unit tests, and Playwright e2e gates green.

**Architecture:** Five cohesive TDD-gated vertical slices on one feature branch: (1) copy hygiene, (2) contrast tokens, base-layer cursors, and reduced motion, (3) mobile viewport units, 44px touch targets, error `<h1>` headings, and visible form labels, (4) `sfgov/ds` image dimensions and `PencilLine` AI icon replacement, and (5) `DESIGN.md` dials and overrides, focused comment cleanup, Prettier ratchet tightening, full verification, and the Mode 2 follow-up report.

**Tech Stack:** SvelteKit 3, Svelte 5 runes, Tailwind CSS v4, shadcn-svelte, Lucide Svelte, Vitest (Node + jsdom projects), Playwright + axe-core, Bun.

**Spec:** `docs/superpowers/specs/2026-12-04-antislop-audit-001-design.md`

## Global Constraints

- Dual-palette Layer Boundary Rule and Site-Skin Exception (`DESIGN.md`): never leak `sfds-*` into mockups or `site-*` into workspace chrome.
- Never edit `src/lib/data/` or vendored shadcn primitives in `src/lib/components/ui/`.
- `tests/panelHeight.e2e.ts` desktop budgets (`<= 56px` panel header, `<= 136px` decision footer, `>= 540px` tabpanel body at `1280x800`) must stay green.
- `tests/focusContrast.e2e.ts`, `tests/theme.test.ts` (no dark mode, `@custom-variant dark` preserved, `sfds.css` before `theme.css`), `tests/sfgov-components.e2e.ts`, `tests/accessibility.e2e.ts`, and `tests/accessibilitySignedIn.e2e.ts` must stay green.
- Ratchets (`check:ratchet`, `lint:ratchet`, `format:ratchet`) fail in both directions; Prettier-format only touched files; never touch `PLAN.md`.
- Vitest project split (`vite.config.ts`): `tests/**/*.spec.ts` run in Node; `tests/**/*.test.ts` run in jsdom.
- Zero em dashes (`—`) in user-facing UI copy or new documentation prose.

## Review Focus

1. **Desktop panel height budget regression (`1280x800`):** Adding visible `<label>` elements and 44px touch targets could push `#reviewWorkspace header` past `56px` or `#reviewPanel footer` past `136px`. Pinned by `tests/panelHeight.e2e.ts` and Task 3's narrow-viewport scoping (`max-lg:min-h-11` + `NoteSection` label inside `<details>`).
2. **Mockup `h1` cascade on `/review` error pages:** `src/routes/review/+error.svelte` renders inside `#mockPage.mock-page`, where unlayered `.mock-page h1` sets `2rem`/`2.875rem`. Pinned by Task 3's `!` override (`text-base! leading-snug! font-semibold! m-0!`) and `tests/reviewError.test.ts`.
3. **Disabled shadcn `<Button>` hover/active artifacts:** Enabling `pointer-events: auto` on `[data-slot='button']:disabled` for `cursor: not-allowed` exposes `active:translate-y-px` and variant `hover:` styles unless explicitly neutralized. Pinned by Task 2's CSS contract test in `tests/antislopTokensAndMotion.spec.ts`.
4. **Reduced motion bypassed on SPA navigation or live draft rows:** `document.startViewTransition` in `src/routes/+layout.svelte` or `animate-pulse` on draft dots could animate when `prefers-reduced-motion: reduce` is set. Pinned by Task 2's unit tests in `tests/antislopTokensAndMotion.spec.ts`.
5. **Prettier ratchet drift after editing `src/css/sfds.css`:** Formatting `src/css/sfds.css` reduces unformatted tracked files from 38 to 37 and fails `format:ratchet` unless `BASELINE` in `scripts/prettier-ratchet.ts` is lowered to `37`. Pinned by Task 5's `bun run format:ratchet` verification step.

---

### Task 1: Copy Hygiene (Findings #1, #2, #14)

**Files:**

- Create: `tests/antislopCopy.spec.ts`
- Modify: `src/routes/login/+page.svelte:184,222,257,276,286`
- Modify: `src/lib/components/landing/AllPagesList.svelte:232-236`
- Modify: `src/lib/components/workspace/DecisionFooter.svelte:377`
- Modify: `src/lib/components/workspace/NoteSection.svelte:181`
- Modify: `src/lib/components/workspace/FieldsPanel.svelte:246`
- Modify: `src/lib/components/WhatToKnow.svelte:62`
- Modify: `src/lib/components/workspace/BlueprintGaps.svelte:68,94`
- Modify: `src/lib/components/workspace/BlueprintSlotCard.svelte:68`
- Modify: `src/lib/components/workspace/BlueprintView.svelte:465`
- Modify: `src/lib/components/workspace/SiteMapView.svelte:35`
- Modify: `src/lib/karl/handoff.ts:132,137,141`
- Modify: `src/lib/karl/placement.ts:797`
- Modify: `src/routes/sfgov-components/+page.svelte:86,94,115,134,140,157,165`
- Modify: `src/routes/sfgov-components/SpecimenChrome.svelte:10`
- Modify: `src/routes/sfgov-components/SpecimenContent.svelte:30`
- Test: `tests/reviewPanel.test.ts:94,99,101`, `src/lib/karl/placement.test.ts:87`

**Interfaces:**

- Consumes: none.
- Produces: user-facing button label `'Not saved. Retry'` in `NoteSection.svelte` and unplaced button subject format `` `“${heading}”: its button` `` in `src/lib/karl/placement.ts`.

- [x] **Step 1: Write the failing copy hygiene test (`tests/antislopCopy.spec.ts`)**

```ts
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const UI_AND_KARL_FILES = [
	'src/routes/login/+page.svelte',
	'src/lib/components/landing/AllPagesList.svelte',
	'src/lib/components/workspace/DecisionFooter.svelte',
	'src/lib/components/workspace/NoteSection.svelte',
	'src/lib/components/workspace/FieldsPanel.svelte',
	'src/lib/components/WhatToKnow.svelte',
	'src/lib/components/workspace/BlueprintGaps.svelte',
	'src/lib/components/workspace/BlueprintSlotCard.svelte',
	'src/lib/components/workspace/BlueprintView.svelte',
	'src/lib/components/workspace/SiteMapView.svelte',
	'src/lib/karl/handoff.ts',
	'src/lib/karl/placement.ts',
	'src/routes/sfgov-components/+page.svelte',
	'src/routes/sfgov-components/SpecimenChrome.svelte',
	'src/routes/sfgov-components/SpecimenContent.svelte'
];

function stripComments(source: string): string {
	return source
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/\/\*[\s\S]*?\*\//g, '')
		.replace(/^\s*\/\/.*$/gm, '');
}

describe('antislop copy hygiene (R-02, R-15)', () => {
	it('contains no non-comment em dashes across audited UI and Karl files', () => {
		for (const file of UI_AND_KARL_FILES) {
			const raw = fs.readFileSync(path.resolve(file), 'utf-8');
			const stripped = stripComments(raw);
			expect(stripped, file).not.toContain('—');
		}
	});

	it('uses specific SF.gov CTAs instead of "Learn more" in sfgov-components specimen', () => {
		const specimen = fs.readFileSync(
			path.resolve('src/routes/sfgov-components/+page.svelte'),
			'utf-8'
		);
		expect(specimen).not.toContain('Learn more');
		expect(specimen).toContain('View eligibility rules');
	});
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `bun run test:unit -- --run tests/antislopCopy.spec.ts`
Expected: FAIL on em dashes in `src/routes/login/+page.svelte` (and the remaining 14 files) and `"Learn more"` in `src/routes/sfgov-components/+page.svelte`.

- [x] **Step 3: Apply exact Slice 1 copy replacements and update pinned assertions**

Apply the exact replacements specified in `docs/superpowers/specs/2026-12-04-antislop-audit-001-design.md` (Slice 1) across all 15 source files (`login/+page.svelte`, `AllPagesList.svelte`, `DecisionFooter.svelte`, `NoteSection.svelte`, `FieldsPanel.svelte`, `WhatToKnow.svelte`, `BlueprintGaps.svelte`, `BlueprintSlotCard.svelte`, `BlueprintView.svelte`, `SiteMapView.svelte`, `handoff.ts`, `placement.ts`, `sfgov-components/+page.svelte`, `SpecimenChrome.svelte`, `SpecimenContent.svelte`). In `placement.ts:361`, keep the regex character class `[—-]` inside the code comment or replace the comment-stripped regex check with `\u2014` (`/^U\d+\s*[\u2014-]\s*/`) if needed so the literal character only strips legacy data strings without triggering R-02 string checks.

Update pinned assertions in:

- `tests/reviewPanel.test.ts` lines 94, 99, 101: change `'Not saved — retry'` to `'Not saved. Retry'`.
- `src/lib/karl/placement.test.ts` line 87: change `'“What the Health Code requires” — its button'` to `'“What the Health Code requires”: its button'`.

- [x] **Step 4: Run unit tests and Prettier on touched files**

Run: `bun run test:unit -- --run`
Expected: PASS across the full Vitest suite.

Run Prettier on all modified/created files in Task 1:
`bunx prettier --write tests/antislopCopy.spec.ts tests/reviewPanel.test.ts src/lib/karl/placement.test.ts src/routes/login/+page.svelte src/lib/components/landing/AllPagesList.svelte src/lib/components/workspace/DecisionFooter.svelte src/lib/components/workspace/NoteSection.svelte src/lib/components/workspace/FieldsPanel.svelte src/lib/components/WhatToKnow.svelte src/lib/components/workspace/BlueprintGaps.svelte src/lib/components/workspace/BlueprintSlotCard.svelte src/lib/components/workspace/BlueprintView.svelte src/lib/components/workspace/SiteMapView.svelte src/lib/karl/handoff.ts src/lib/karl/placement.ts src/routes/sfgov-components/+page.svelte src/routes/sfgov-components/SpecimenChrome.svelte src/routes/sfgov-components/SpecimenContent.svelte`

- [x] **Step 5: Commit**

```bash
git add tests/antislopCopy.spec.ts tests/reviewPanel.test.ts src/lib/karl/placement.test.ts src/routes/login/+page.svelte src/lib/components/landing/AllPagesList.svelte src/lib/components/workspace/DecisionFooter.svelte src/lib/components/workspace/NoteSection.svelte src/lib/components/workspace/FieldsPanel.svelte src/lib/components/WhatToKnow.svelte src/lib/components/workspace/BlueprintGaps.svelte src/lib/components/workspace/BlueprintSlotCard.svelte src/lib/components/workspace/BlueprintView.svelte src/lib/components/workspace/SiteMapView.svelte src/lib/karl/handoff.ts src/lib/karl/placement.ts src/routes/sfgov-components/+page.svelte src/routes/sfgov-components/SpecimenChrome.svelte src/routes/sfgov-components/SpecimenContent.svelte
git commit -m "fix(copy): remove em dashes and generic specimen CTAs"
```

---

### Task 2: Contrast Tokens, Base Cursors, and Reduced Motion (Findings #5, #6, #7, #13)

**Files:**

- Create: `tests/antislopTokensAndMotion.spec.ts`
- Modify: `src/app.css:60-61,148-158` (plus unlayered disabled button block and reduced-motion media query)
- Modify: `src/css/theme.css:388,392,409,418`
- Modify: `src/lib/components/sfgov/ds/SiteButton.svelte:157`
- Modify: `src/routes/+layout.svelte:7-16`
- Modify: `src/lib/components/landing/AllPagesRowList.svelte:80`
- Modify: `src/lib/components/review/PageRow.svelte:78`

**Interfaces:**

- Consumes: `src/css/sfds.css` (`--sfds-color-green-l3`, `--sfds-color-purple-l3`, `--sfds-color-slate-l2`), `src/lib/components/ui/button/button.svelte` (`[data-slot='button']`).
- Produces: WCAG AA compliant `--destructive` (`#b7202e`), `--border` (`oklch(0.64 0 0)`), and `--status-*-border` tokens; base-layer `cursor: pointer`/`cursor: not-allowed`; reduced-motion view-transition guard.

- [x] **Step 1: Write the failing token, cursor, and motion contract test (`tests/antislopTokensAndMotion.spec.ts`)**

```ts
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

function contrastRatio(fgHex: string, bgHex: string): number {
	const rel = (hex: string) => {
		const [r, g, b] = [1, 3, 5].map((i) => {
			const c = parseInt(hex.slice(i, i + 2), 16) / 255;
			return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
		});
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	const l1 = rel(fgHex);
	const l2 = rel(bgHex);
	return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe('antislop contrast tokens, cursors, and reduced motion (R-19, R-25, R-39)', () => {
	const appCss = () => fs.readFileSync(path.resolve('src/app.css'), 'utf-8');
	const themeCss = () => fs.readFileSync(path.resolve('src/css/theme.css'), 'utf-8');

	it('sets --destructive and --border to WCAG AA passing values', () => {
		const css = appCss();
		expect(css).toMatch(/--destructive:\s*#b7202e\s*;/i);
		expect(css).toMatch(/--border:\s*oklch\(0\.64\s+0\s+0\)\s*;/);
		expect(contrastRatio('#b7202e', '#ffffff')).toBeGreaterThanOrEqual(4.5);
		expect(contrastRatio('#b7202e', '#f5f5f5')).toBeGreaterThanOrEqual(4.5);
		expect(contrastRatio('#8c8c8c', '#f5f5f5')).toBeGreaterThanOrEqual(3.0);
	});

	it('updates light-mode --status-*-border tokens in theme.css to clear 3:1 on white', () => {
		const css = themeCss();
		expect(css).toMatch(/--status-approved-border:\s*var\(--sfds-color-green-l3\)\s*;/);
		expect(css).toMatch(/--status-edits-border:\s*#a84b00\s*;/);
		expect(css).toMatch(/--status-revise-border:\s*var\(--sfds-color-purple-l3\)\s*;/);
		expect(css).toMatch(/--status-pending-border:\s*var\(--sfds-color-slate-l2\)\s*;/);
	});

	it('defines base-layer pointer/not-allowed cursors and neutralizes disabled Button hover/active', () => {
		const css = appCss();
		expect(css).toContain('cursor: pointer;');
		expect(css).toContain('cursor: not-allowed;');
		expect(css).toMatch(/\[data-slot='button'\]:disabled\s*\{[\s\S]*pointer-events:\s*auto/);
		expect(css).toMatch(/\[data-slot='button'\]:disabled:active\s*\{[\s\S]*transform:\s*none/);

		const siteButton = fs.readFileSync(
			path.resolve('src/lib/components/sfgov/ds/SiteButton.svelte'),
			'utf-8'
		);
		expect(siteButton).toMatch(/\.ds-btn:disabled\s*\{[\s\S]*cursor:\s*not-allowed\s*;/);
	});

	it('honors prefers-reduced-motion and removes animate-pulse from draft dots', () => {
		const layout = fs.readFileSync(path.resolve('src/routes/+layout.svelte'), 'utf-8');
		expect(layout).toContain('prefers-reduced-motion: reduce');
		expect(appCss()).toContain('@media (prefers-reduced-motion: reduce)');

		const landingRows = fs.readFileSync(
			path.resolve('src/lib/components/landing/AllPagesRowList.svelte'),
			'utf-8'
		);
		const queueRows = fs.readFileSync(
			path.resolve('src/lib/components/review/PageRow.svelte'),
			'utf-8'
		);
		expect(landingRows).not.toContain('animate-pulse');
		expect(queueRows).not.toContain('animate-pulse');
	});
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `bun run test:unit -- --run tests/antislopTokensAndMotion.spec.ts`
Expected: FAIL on `--destructive`, `--border`, `--status-*-border`, base cursors, `SiteButton.svelte` disabled cursor, `prefers-reduced-motion`, and `animate-pulse`.

- [x] **Step 3: Implement tokens, cursors, and reduced motion**

1. In `src/app.css`:
   - Change `--destructive` to `#b7202e;` and `--border` to `oklch(0.64 0 0);`.
   - Inside `@layer base`, add pointer cursor on enabled interactive controls (`a[href], button:not(:disabled), summary, select:not(:disabled), label[for], label:has(> input[type='checkbox']:not(:disabled), > input[type='radio']:not(:disabled)), input[type='checkbox']:not(:disabled), input[type='radio']:not(:disabled), [role='button']:not([aria-disabled='true']), [role='tab']:not([aria-disabled='true']), [role='switch']:not([aria-disabled='true']) { cursor: pointer; }`) and not-allowed cursor on `:is(button, select, input, textarea, [role='button'], [role='tab'], [role='switch']):is(:disabled, [aria-disabled='true']) { cursor: not-allowed; }`.
   - Unlayered (matching the existing `outline-style: solid` pattern), neutralize disabled shadcn `<Button>` pointer/hover/active artifacts without editing `button.svelte`:
     ```css
     [data-slot='button']:disabled {
     	pointer-events: auto;
     	cursor: not-allowed;
     }
     [data-slot='button']:disabled:active {
     	transform: none;
     }
     [data-slot='button']:disabled:hover {
     	text-decoration: none;
     }
     [data-slot='button'][class*='border-border']:disabled:hover {
     	background-color: var(--background);
     	color: inherit;
     }
     [data-slot='button']:not([class*='border-border'])[class*='hover:bg-muted']:disabled:hover {
     	background-color: transparent;
     	color: inherit;
     }
     ```
   - Add `@media (prefers-reduced-motion: reduce)` suppressing view-transition animations (`::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }`) and transitions/animations (`*, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }`).
2. In `src/css/theme.css`:
   - Update `--status-approved-border: var(--sfds-color-green-l3);`, `--status-edits-border: #a84b00;`, `--status-revise-border: var(--sfds-color-purple-l3);`, `--status-pending-border: var(--sfds-color-slate-l2);`.
3. In `src/lib/components/sfgov/ds/SiteButton.svelte:157`:
   - Change `cursor: default;` to `cursor: not-allowed;`.
4. In `src/routes/+layout.svelte`:
   - Skip `document.startViewTransition` when `window.matchMedia('(prefers-reduced-motion: reduce)').matches`.
5. In `src/lib/components/landing/AllPagesRowList.svelte:80` and `src/lib/components/review/PageRow.svelte:78`:
   - Remove `motion-safe:animate-pulse`, keeping the static blue status dot beside "Drafting…".

- [x] **Step 4: Run tests and Prettier on touched files**

Run: `bun run test:unit -- --run`
Expected: PASS (including `tests/antislopTokensAndMotion.spec.ts` and `tests/theme.test.ts`).

Format touched files:
`bunx prettier --write tests/antislopTokensAndMotion.spec.ts src/app.css src/css/theme.css src/lib/components/sfgov/ds/SiteButton.svelte src/routes/+layout.svelte src/lib/components/landing/AllPagesRowList.svelte src/lib/components/review/PageRow.svelte`

- [x] **Step 5: Commit**

```bash
git add tests/antislopTokensAndMotion.spec.ts src/app.css src/css/theme.css src/lib/components/sfgov/ds/SiteButton.svelte src/routes/+layout.svelte src/lib/components/landing/AllPagesRowList.svelte src/lib/components/review/PageRow.svelte
git commit -m "fix(a11y): harden contrast tokens, cursors, and reduced motion"
```

---

### Task 3: Mobile Viewport, 44px Tap Targets, Error `<h1>`, and Visible Labels (Findings #3, #4, #8, #9)

**Files:**

- Create: `tests/antislopSemantics.spec.ts`
- Modify: `tests/reviewError.test.ts`
- Modify: `src/routes/review/+layout.svelte:419`
- Modify: `src/routes/+layout.svelte:39`
- Modify: `src/routes/+page.svelte:161`
- Modify: `src/routes/login/+page.svelte:193`
- Modify: `src/lib/components/landing/AllPagesFilters.svelte`
- Modify: `src/lib/components/landing/ProgressSummary.svelte:111`
- Modify: `src/lib/components/landing/AllPagesRowList.svelte:136`
- Modify: `src/lib/components/workspace/AnalysisPanel.svelte:143`
- Modify: `src/lib/components/workspace/KarlPanel.svelte:82`
- Modify: `src/lib/components/workspace/FieldAssistantSection.svelte:47,80,111`
- Modify: `src/lib/components/workspace/FieldSuggestions.svelte:79,86,105,133,138,144`
- Modify: `src/lib/components/workspace/SelectedFieldsList.svelte:42,107,114,130,139`
- Modify: `src/lib/components/workspace/OtherUnsavedChanges.svelte:56,65,74`
- Modify: `src/routes/+error.svelte:22`
- Modify: `src/routes/review/+error.svelte:37`
- Modify: `src/lib/components/workspace/QueuePinnedHeader.svelte:59`
- Modify: `src/lib/components/workspace/BlueprintHeader.svelte:134`
- Modify: `src/lib/components/workspace/NoteSection.svelte:169`

**Interfaces:**

- Consumes: `tests/panelHeight.e2e.ts` desktop header/footer height constraints (`<= 56px` header, `<= 136px` footer).
- Produces: real `<h1>` inside `<Alert.Title>` on both error routes (`src/routes/+error.svelte`, `src/routes/review/+error.svelte`).

- [x] **Step 1: Update `tests/reviewError.test.ts` and write failing `tests/antislopSemantics.spec.ts`**

Add an assertion in `tests/reviewError.test.ts` inside the 404 test:

```ts
const h1 = screen.getByRole('heading', { level: 1, name: 'Page not found' });
expect(h1.className).toContain('text-base!');
```

Create `tests/antislopSemantics.spec.ts`:

```ts
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('antislop mobile viewport, tap targets, headings, and labels (R-03, R-39)', () => {
	it('uses dvh instead of vh on route shells', () => {
		for (const file of [
			'src/routes/review/+layout.svelte',
			'src/routes/+layout.svelte',
			'src/routes/+page.svelte',
			'src/routes/login/+page.svelte'
		]) {
			const src = fs.readFileSync(path.resolve(file), 'utf-8');
			expect(src, file).not.toMatch(/\b(?:min-)?h-screen\b/);
			expect(src, file).toMatch(/\b(?:min-)?h-dvh\b/);
		}
	});

	it('gives touch/mobile interactive controls >= 44px height (min-h-11 / max-lg:min-h-11)', () => {
		const files = [
			'src/lib/components/landing/AllPagesFilters.svelte',
			'src/lib/components/landing/ProgressSummary.svelte',
			'src/lib/components/landing/AllPagesRowList.svelte',
			'src/lib/components/workspace/AnalysisPanel.svelte',
			'src/lib/components/workspace/KarlPanel.svelte',
			'src/lib/components/workspace/FieldAssistantSection.svelte',
			'src/lib/components/workspace/FieldSuggestions.svelte',
			'src/lib/components/workspace/SelectedFieldsList.svelte',
			'src/lib/components/workspace/OtherUnsavedChanges.svelte'
		];
		for (const file of files) {
			const src = fs.readFileSync(path.resolve(file), 'utf-8');
			expect(src, file).toMatch(/\b(?:max-lg:)?min-h-11\b|\bh-11\b/);
		}
	});

	it('renders an h1 on root error page and removes sr-only from form labels', () => {
		const rootErr = fs.readFileSync(path.resolve('src/routes/+error.svelte'), 'utf-8');
		expect(rootErr).toContain('<h1');

		for (const [file, labelFor] of [
			['src/lib/components/landing/AllPagesFilters.svelte', 'page-search'],
			['src/lib/components/landing/AllPagesFilters.svelte', 'page-template'],
			['src/lib/components/workspace/QueuePinnedHeader.svelte', 'queue-filter'],
			['src/lib/components/workspace/BlueprintHeader.svelte', 'bp-page'],
			['src/lib/components/workspace/NoteSection.svelte', 'notes']
		]) {
			const src = fs.readFileSync(path.resolve(file), 'utf-8');
			const labelMatch = src.match(new RegExp(`<label[^>]*for="${labelFor}"[^>]*>`));
			expect(labelMatch, `${file} label for ${labelFor}`).toBeTruthy();
			expect(labelMatch![0], `${file} visible label for ${labelFor}`).not.toContain('sr-only');
		}
	});
});
```

- [x] **Step 2: Run tests to verify they fail**

Run: `bun run test:unit -- --run tests/reviewError.test.ts tests/antislopSemantics.spec.ts`
Expected: FAIL on `getByRole('heading', { level: 1 })`, `h-screen`/`min-h-screen`, missing `min-h-11`, missing `<h1>` in `+error.svelte`, and `sr-only` labels.

- [x] **Step 3: Implement Slice 3 changes**

1. Viewport units (#3): replace `h-screen` with `h-dvh` in `src/routes/review/+layout.svelte:419` and `min-h-screen` with `min-h-dvh` in `src/routes/+layout.svelte:39`, `src/routes/+page.svelte:161`, and `src/routes/login/+page.svelte:193`.
2. Tap targets (#4):
   - In `AllPagesFilters.svelte`: set `#page-sort`, `Collapse/Expand all`, `#page-search`, `#page-template`, filter chips (`chip`), and `Has notes` toggle to `min-h-11` (`h-11` on input/select, `min-h-11` on chips/buttons).
   - In `ProgressSummary.svelte:111`: change `min-h-8` to `min-h-11 max-lg:px-1`.
   - In `AllPagesRowList.svelte:136`: change `min-h-8` to `min-h-11 px-2`.
   - In `AnalysisPanel.svelte`, `KarlPanel.svelte`, `FieldAssistantSection.svelte`, `FieldSuggestions.svelte`, `SelectedFieldsList.svelte`, and `OtherUnsavedChanges.svelte`: add `max-lg:min-h-11 max-lg:px-3` to every `h-7` / `h-8` button so desktop density stays unchanged and mobile sheet buttons reach 44px.
3. Error page `<h1>` (#8):
   - In `src/routes/+error.svelte:22`: `<Alert.Title><h1 class="text-base font-semibold">{heading}</h1></Alert.Title>`.
   - In `src/routes/review/+error.svelte:37`: `<Alert.Title><h1 class="m-0! text-base! leading-snug! font-semibold!">{heading}</h1></Alert.Title>`.
4. Visible `<label>` elements (#9):
   - `AllPagesFilters.svelte`: wrap `#page-search` and `#page-template` in compact `flex flex-col gap-1` containers with visible `<label for="page-search" class="text-xs font-medium text-slate-700">Search pages</label>` and `<label for="page-template" class="text-xs font-medium text-slate-700">Template</label>`.
   - `QueuePinnedHeader.svelte`: replace `sr-only` on `<label for="queue-filter">` with `<label for="queue-filter" class="mb-1 block text-xs font-medium text-sfds-slate-l3">Filter pages</label>`.
   - `BlueprintHeader.svelte`: replace `sr-only` on `<label for="bp-page">` with `<label class="text-xs font-semibold text-sfds-slate-l3" for="bp-page">Page</label>` inside `.bp-stepper` (kept inline beside the select).
   - `NoteSection.svelte`: replace `sr-only` on `<label for="notes">` with `<label for="notes" class="text-xs font-semibold text-sfds-slate-l3">Notes</label>` inside the expanded `<details>` body so closed footer height does not grow.

- [x] **Step 4: Run unit tests and Prettier on touched files**

Run: `bun run test:unit -- --run`
Expected: PASS across the full unit suite.

Format all 19 touched files with `bunx prettier --write ...`.

- [x] **Step 5: Commit**

```bash
git add tests/reviewError.test.ts tests/antislopSemantics.spec.ts src/routes/review/+layout.svelte src/routes/+layout.svelte src/routes/+page.svelte src/routes/login/+page.svelte src/lib/components/landing/AllPagesFilters.svelte src/lib/components/landing/ProgressSummary.svelte src/lib/components/landing/AllPagesRowList.svelte src/lib/components/workspace/AnalysisPanel.svelte src/lib/components/workspace/KarlPanel.svelte src/lib/components/workspace/FieldAssistantSection.svelte src/lib/components/workspace/FieldSuggestions.svelte src/lib/components/workspace/SelectedFieldsList.svelte src/lib/components/workspace/OtherUnsavedChanges.svelte src/routes/+error.svelte src/routes/review/+error.svelte src/lib/components/workspace/QueuePinnedHeader.svelte src/lib/components/workspace/BlueprintHeader.svelte src/lib/components/workspace/NoteSection.svelte
git commit -m "fix(mobile): use dvh, 44px touch targets, error h1, and visible labels"
```

---

### Task 4: Design-System Image Dimensions and AI Icon Replacement (Findings #10, #11)

**Files:**

- Create: `tests/antislopMediaIcons.test.ts`
- Modify: `src/lib/components/sfgov/ds/PageHeader.svelte:27-63`
- Modify: `src/lib/components/sfgov/ds/Spotlight.svelte:25-69,247-252`
- Modify: `src/lib/components/sfgov/ds/SiteFooter.svelte:108`
- Modify: `src/lib/components/workspace/ReviewToolbar.svelte:17,273`
- Modify: `src/lib/components/workspace/FieldsPanel.svelte:14,195`
- Modify: `src/lib/components/workspace/BlueprintHeader.svelte:7,190`
- Modify: `src/app.css:359`

**Interfaces:**

- Consumes: none.
- Produces: optional `imageWidth?: number` and `imageHeight?: number` props on `PageHeader.svelte` (defaults `1440`, `400`) and `Spotlight.svelte` (defaults `420`, `315`).

- [x] **Step 1: Write the failing media and icon test (`tests/antislopMediaIcons.test.ts`)**

```ts
import fs from 'node:fs';
import path from 'node:path';
import { render } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import PageHeader from '../src/lib/components/sfgov/ds/PageHeader.svelte';
import SiteFooter from '../src/lib/components/sfgov/ds/SiteFooter.svelte';
import Spotlight from '../src/lib/components/sfgov/ds/Spotlight.svelte';

describe('antislop media dimensions and AI icons (R-04, R-40)', () => {
	it('adds intrinsic dimensions and hero fetchpriority="high" to sfgov/ds images', () => {
		const header = render(PageHeader, {
			title: 'Test',
			image: '/sfgov/hero.jpg',
			imageAlt: ''
		});
		const heroImg = header.container.querySelector('img.ds-hero')!;
		expect(heroImg.getAttribute('width')).toBe('1440');
		expect(heroImg.getAttribute('height')).toBe('400');
		expect(heroImg.getAttribute('fetchpriority')).toBe('high');

		const body = createRawSnippet(() => ({ render: () => '<span>Body</span>' }));
		const spot = render(Spotlight, {
			title: 'Spot',
			image: '/sfgov/spot.jpg',
			children: body
		});
		const spotImg = spot.container.querySelector('img.ds-img')!;
		expect(spotImg.getAttribute('width')).toBe('420');
		expect(spotImg.getAttribute('height')).toBe('315');

		const footer = render(SiteFooter, {
			social: [{ label: 'X', href: '#', icon: '/sfgov/icons/x.svg' }]
		});
		const socialImg = footer.container.querySelector('img.ds-social-icon')!;
		expect(socialImg.getAttribute('width')).toBe('24');
		expect(socialImg.getAttribute('height')).toBe('24');
	});

	it('replaces Sparkles and decorative star glyphs with PencilLine and plain text', () => {
		for (const file of [
			'src/lib/components/workspace/ReviewToolbar.svelte',
			'src/lib/components/workspace/FieldsPanel.svelte',
			'src/lib/components/workspace/BlueprintHeader.svelte'
		]) {
			const src = fs.readFileSync(path.resolve(file), 'utf-8');
			expect(src, file).not.toContain('Sparkles');
			expect(src, file).toContain('PencilLine');
		}
		const css = fs.readFileSync(path.resolve('src/app.css'), 'utf-8');
		expect(css).not.toContain('✦');
		expect(css).toContain("content: 'Edit with AI' / ''");
	});
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `bun run test:unit -- --run tests/antislopMediaIcons.test.ts`
Expected: FAIL on missing `width`, `height`, `fetchpriority`, `Sparkles`, and `✦`.

- [x] **Step 3: Implement Slice 4 changes**

1. `PageHeader.svelte`: add `imageWidth?: number` (default `1440`) and `imageHeight?: number` (default `400`) to `Props`, and set `width={imageWidth} height={imageHeight} fetchpriority="high"` on `<img class="ds-hero">`.
2. `Spotlight.svelte`: add `imageWidth?: number` (default `420`) and `imageHeight?: number` (default `315`) to `Props`, set `width={imageWidth} height={imageHeight}` on `<img class="ds-img">`, and add `aspect-ratio: 4 / 3;` inside `@media (max-width: 900px) { .ds-spot[data-layout='side'] .ds-img { ... } }`.
3. `SiteFooter.svelte`: set `width="24" height="24"` on `<img class="ds-social-icon">`.
4. `ReviewToolbar.svelte`, `FieldsPanel.svelte`, `BlueprintHeader.svelte`: replace `Sparkles` import and `<Sparkles ... />` usage with `PencilLine` from `@lucide/svelte/icons/pencil-line` (in `ReviewToolbar.svelte`, keep named import or use `@lucide/svelte/icons/pencil-line` matching the other two).
5. `src/app.css:359`: change `content: '✦ Edit with AI' / '';` to `content: 'Edit with AI' / '';`.

- [x] **Step 4: Run tests and Prettier on touched files**

Run: `bun run test:unit -- --run`
Expected: PASS across the full unit suite.

Format touched files:
`bunx prettier --write tests/antislopMediaIcons.test.ts src/lib/components/sfgov/ds/PageHeader.svelte src/lib/components/sfgov/ds/Spotlight.svelte src/lib/components/sfgov/ds/SiteFooter.svelte src/lib/components/workspace/ReviewToolbar.svelte src/lib/components/workspace/FieldsPanel.svelte src/lib/components/workspace/BlueprintHeader.svelte src/app.css`

- [x] **Step 5: Commit**

```bash
git add tests/antislopMediaIcons.test.ts src/lib/components/sfgov/ds/PageHeader.svelte src/lib/components/sfgov/ds/Spotlight.svelte src/lib/components/sfgov/ds/SiteFooter.svelte src/lib/components/workspace/ReviewToolbar.svelte src/lib/components/workspace/FieldsPanel.svelte src/lib/components/workspace/BlueprintHeader.svelte src/app.css
git commit -m "fix(ui): add ds image dimensions and replace sparkle AI icons"
```

---

### Task 5: `DESIGN.md` Dials & Overrides, Focused Comment Cleanup, Ratchet Tightening, Full Verification, and Mode 2 Report (Findings #12, #15, #16)

**Files:**

- Create: `tests/antislopHygiene.spec.ts`
- Create: `anti-slop/report-001-2026-12-04.md`
- Modify: `DESIGN.md`
- Modify: `scripts/prettier-ratchet.ts:56` (`BASELINE = 37`)
- Modify (banners + trimmed essay comments in touched files): `src/css/sfds.css`, `src/css/theme.css`, `src/app.css`, `src/routes/sfgov-components/+page.svelte`, `src/lib/components/workspace/BlueprintView.svelte`, `src/lib/components/workspace/DecisionFooter.svelte`, `src/lib/components/workspace/YourChanges.svelte`, `src/lib/corpus/links.ts`, `src/lib/review/shortcuts.ts`, `src/lib/stores/pageData.svelte.ts`, plus essay-comment trimming in component/route files touched by Tasks 1 through 4.

**Interfaces:**

- Consumes: `tests/theme.test.ts` invariants (preserving `--brand-40`, `--sfds-color-action`, and dark-mode removal comment in `src/css/theme.css`).
- Produces: `Dial: ENERGY 1 / RHYTHM 1 / MOTION 1` declaration in `DESIGN.md`, tightened Prettier `BASELINE = 37`, and Mode 2 report `anti-slop/report-001-2026-12-04.md`.

- [x] **Step 1: Write the failing hygiene & `DESIGN.md` spec (`tests/antislopHygiene.spec.ts`)**

```ts
import fs from 'node:fs';
import glob from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

function walk(dir: string): string[] {
	const out: string[] = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) out.push(...walk(full));
		else out.push(full);
	}
	return out;
}

describe('antislop DESIGN.md dials and comment banner hygiene (R-09, R-31, R-37)', () => {
	it('declares dials, Lucide icon rationale, and R-37 Review tool override in DESIGN.md', () => {
		const doc = fs.readFileSync(path.resolve('DESIGN.md'), 'utf-8');
		expect(doc).toContain('Dial: ENERGY 1 / RHYTHM 1 / MOTION 1');
		expect(doc).toMatch(/Lucide/i);
		expect(doc).toMatch(/Review tool/);
	});

	it('has zero decorative === or --- banner separators in non-vendored src/ files', () => {
		const files = walk(path.resolve('src')).filter(
			(f) =>
				/\.(ts|svelte|css)$/.test(f) &&
				!f.includes(`${path.sep}components${path.sep}ui${path.sep}`) &&
				!f.includes(`${path.sep}lib${path.sep}data${path.sep}`) &&
				!/\.(test|spec)\.ts$/.test(f)
		);
		for (const file of files) {
			const content = fs.readFileSync(file, 'utf-8');
			expect(content, file).not.toMatch(/={5,}|-{10,}/);
		}
	});
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `bun run test:unit -- --run tests/antislopHygiene.spec.ts`
Expected: FAIL on missing `Dial: ENERGY 1 / RHYTHM 1 / MOTION 1` in `DESIGN.md` and decorative banner lines in the 10 banner files.

- [x] **Step 3: Update `DESIGN.md` (#12, #15)**

In `DESIGN.md`:

- Add `Dial: ENERGY 1 / RHYTHM 1 / MOTION 1` under Overview (matching "The Proof Sheet" calm, uniform, hover-first utility posture).
- Add a one-line Purpose-Gate rationale for Lucide icons in the chrome (compact, uniform 2px stroke glyphs clearly separated from SF.gov's public-site icons).
- Under **The Site-Skin Exception** (or **Named Rules**), record the static `Review tool` eyebrow pill above `<h1>` on `/` as an explicit R-37 SF.gov Basic Page Header parity override.

- [x] **Step 4: Strip decorative banners and trim essay comments in touched files (#16, Scope Option A)**

1. Remove all `={5,}` and `-{10,}` decorative separator lines across the 10 banner files (`src/app.css`, `src/css/sfds.css`, `src/css/theme.css`, `src/routes/sfgov-components/+page.svelte`, `BlueprintView.svelte`, `DecisionFooter.svelte`, `YourChanges.svelte`, `src/lib/corpus/links.ts`, `src/lib/review/shortcuts.ts`, `src/lib/stores/pageData.svelte.ts`), leaving executable code and `src/css/sfds.css` token values untouched.
2. Trim multi-paragraph essay comments (`>= 3` lines) in the files already modified by Tasks 1 through 4 (plus `src/css/theme.css` and `src/app.css`) to concise 1 to 2 line constraint notes, preserving load-order warnings, WCAG rationale, and `tests/theme.test.ts` dark-mode documentation guards.

- [x] **Step 5: Format touched files and tighten Prettier ratchet**

Run Prettier on all files touched in Task 5:
`bunx prettier --write tests/antislopHygiene.spec.ts DESIGN.md src/css/sfds.css src/css/theme.css src/app.css src/routes/sfgov-components/+page.svelte src/lib/components/workspace/BlueprintView.svelte src/lib/components/workspace/DecisionFooter.svelte src/lib/components/workspace/YourChanges.svelte src/lib/corpus/links.ts src/lib/review/shortcuts.ts src/lib/stores/pageData.svelte.ts`

Update `const BASELINE = 37;` in `scripts/prettier-ratchet.ts` and format `scripts/prettier-ratchet.ts`.
Note: Check `git status --short`; if pre-existing uncommitted changes in `AGENTS.md`/`CLAUDE.md` affect `bun run format:ratchet`, inspect `bun run format:ratchet` output carefully and do not touch `AGENTS.md`/`CLAUDE.md` without noting why in verification output.

- [x] **Step 6: Run all ratchets, build checks, and Playwright e2e suite**

Run in order:

1. `bun run test:unit -- --run`
2. `bun run check:ratchet`
3. `bun run lint:ratchet`
4. `bun run format:ratchet`
5. `bun run verify`
6. `bun run test:e2e`

Expected: All unit tests, ratchets (`check:ratchet`, `lint:ratchet`, `format:ratchet`), `verify`, and Playwright e2e specs (`panelHeight.e2e.ts`, `focusContrast.e2e.ts`, `sfgov-components.e2e.ts`, `accessibility.e2e.ts`, `accessibilitySignedIn.e2e.ts`, `mobileSheet.e2e.ts`, etc.) pass with zero errors.

- [x] **Step 7: Live Playwright click-through (Delivery Gate R-35 evidence)**

Start a preview server (`bun run build` + `bun run preview`) or run a Playwright verification script against `/`, `/login`, `/sfgov-components`, and `/review/report-mold` at both desktop (`1280x800`) and mobile (`390x844`) viewports, clicking every interactive control (search/filter/sort/collapse, `Propose a page` panel open/Esc close, `/login` form validation, review toolbar controls, mobile Queue/Review sheets, `/sfgov-components` breadcrumb expand and form inputs) and verifying zero console errors and zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).

- [x] **Step 8: Write Mode 2 follow-up report (`anti-slop/report-001-2026-12-04.md`)**

Write `anti-slop/report-001-2026-12-04.md` documenting:

- Summary of all 16 fixed items (citing commit SHAs / files).
- Full antislop Delivery Gate PASS/FAIL report (Hard Gate, Purpose-Gate, Liveliness, Craftsmanship & Quality Locks, plus `antislop-ui`, `antislop-copywriting`, `antislop-layoutmobile`, `antislop-human`, and `antislop-code` checklists) with zero FAILs and recorded R-35 click-through evidence.
- Zero em dashes (`—`) in the report prose.

Format `anti-slop/report-001-2026-12-04.md` with `bunx prettier --write anti-slop/report-001-2026-12-04.md`.

- [x] **Step 9: Commit Task 5**

```bash
git add tests/antislopHygiene.spec.ts DESIGN.md scripts/prettier-ratchet.ts src/css/sfds.css src/css/theme.css src/app.css src/routes/sfgov-components/+page.svelte src/lib/components/workspace/BlueprintView.svelte src/lib/components/workspace/DecisionFooter.svelte src/lib/components/workspace/YourChanges.svelte src/lib/corpus/links.ts src/lib/review/shortcuts.ts src/lib/stores/pageData.svelte.ts anti-slop/report-001-2026-12-04.md
git commit -m "docs(antislop): add dials, clean comments, and record audit report"
```
