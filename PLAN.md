# Queue Rail Cleanup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

Branch `feat/queue-rail-cleanup`. Replaces the landing-page PLAN.md (merged in #341; it is in git history).

**Carried over from the previous PLAN.md, still open:** two production operations wait on prod approval — the D5 sync-checks re-run, and the Task 6 inherited-card edits count (noted in #346; see `git show 21eb055:PLAN.md`).

**Goal:** Make the left-hand review queue rail quieter, more compact and consistent with the toolbar, without changing what it lists or how it orders pages.

**Architecture:** Presentation-only changes to `ReviewQueueRail` and the `Queue*` components, plus one shared helper (`pageTypeLabel`) that the page badge, queue rows and landing list all read. No store, schema or API changes.

**Tech Stack:** SvelteKit 3 / Svelte 5 runes, Tailwind 4, shadcn-svelte (`nova` style), Lucide icons, Vitest (jsdom client project for `tests/*.test.ts`), Playwright e2e.

**Spec:** `docs/superpowers/specs/2026-11-30-queue-rail-cleanup-design.md`

## Global Constraints

- Status is never conveyed by colour alone: a decided row always carries the status word from `STATUS_LABELS` (WCAG 1.4.1).
- Touch targets stay ≥44px below `lg`: keep every existing `max-lg:min-h-11` / `max-lg:size-11` guarantee.
- Existing accessible names stay: `Collapse queue`, `Close queue`, `Expand review panel`, `Collapse review panel`, `Filter pages`, `Move “<title>”`, `Reset order`, `Add “<title>” to the review`.
- Rail text sizes use theme tokens (`text-sfds-small` for the former `text-[0.8125rem]`), not literal rem values.
- No new npm package. The shadcn `input` is generated with the installed `shadcn-svelte` CLI.
- Ratchets stay at baseline: svelte-check 0/0, eslint 2, prettier 38.
- Do not change queue grouping, ordering, filtering logic or drag-and-drop semantics.

## Priority: desktop first (decided 2026-11-30)

Very few reviewers use the app on a phone. Desktop (≥1025px) is the target and the only width this plan adds tests or screenshots for. Phone use is **low priority**: keep the cheap one-line accommodations below so nothing regresses, add no new phone tests, and let the existing phone e2e (`mobileSheet.e2e.ts`) keep running unchanged. *Previewing a mockup at phone width* is a separate thing, and it already works: the toolbar's width menu → "Phone width, 390px". This plan does not change it.

## Review Focus

1. **Keyboard reordering:** a hover-only grip must still appear when a row receives keyboard focus. → Task 4, step 1.
2. **Signed-out browsing:** no progress line, no "Ready for Karl" chip, no "Propose a page" footer; filters still work. → Task 5, step 1.
3. **A draft page with no `type`:** the label helper must return nothing, not the string "undefined". → Task 1, step 1.
4. **Queue open as a phone sheet (low priority):** the sheet covers the toolbar, so the sheet header keeps "All pages". No new test; the existing `mobileSheet.e2e.ts` must still pass.
5. **Touch devices (low priority):** grips stay visible via `[@media(hover:none)]:opacity-100`. No test.

---

### Task 1: Shared page-type label

**Files:**
- Create: `src/lib/corpus/pageTypeLabel.ts`
- Create: `src/lib/corpus/pageTypeLabel.test.ts`
- Modify: `src/lib/components/Page.svelte:12-19` (delete local `typeLabels`, import the helper)
- Modify: `src/lib/components/workspace/ReviewQueue.svelte` (`pageFacts`)
- Modify: `src/lib/components/landing/AllPagesList.svelte` and `AllPagesFilters.svelte` (wherever a type is shown as text; the template `<option value>` stays the raw type)
- Test: `tests/reviewQueue.test.ts` (row text expectations)

**Interfaces:**
- Produces: `pageTypeLabel(type: string | undefined | null): string | undefined`

- [x] **Step 1: Write the failing test** `src/lib/corpus/pageTypeLabel.test.ts`

```ts
it('uses the label live sf.gov prints', () => {
	expect(pageTypeLabel('Information')).toBe('Info Page');
	expect(pageTypeLabel('Transaction')).toBe('Service');
	expect(pageTypeLabel('Step by step')).toBe('Step-by-step');
});
it('keeps the corpus name where sf.gov had no example', () => {
	expect(pageTypeLabel('Campaign')).toBe('Campaign');
});
it('says nothing for a page with no type', () => {
	expect(pageTypeLabel(undefined)).toBeUndefined();
	expect(pageTypeLabel('')).toBeUndefined();
});
```

- [x] **Step 2: Run** `bun run test:unit -- --run src/lib/corpus/pageTypeLabel.test.ts` — expect FAIL (module not found).
- [x] **Step 3: Implement** `pageTypeLabel` with the map moved verbatim from `Page.svelte`, including its "measured 2026-11-22" comment. Use it in `Page.svelte`'s eyebrow, in `ReviewQueue.svelte`'s `pageFacts` (`pageTypeLabel(page?.type)`), and in the landing list's displayed type and template option text.
- [x] **Step 4: Update** `tests/reviewQueue.test.ts:261` from `'Undecided · Transaction'` to `'Undecided · Service'` (Task 2 removes "Undecided" next). Run `bun run test:unit -- --run src/lib/corpus tests/reviewQueue.test.ts tests/landingPage.test.ts` — expect PASS.
- [x] **Step 5: Commit** `feat(corpus): one page-type label for the badge, queue and landing list`

### Task 2: Row status — no "Undecided", a dot for decided rows

**Files:**
- Modify: `src/lib/components/workspace/ReviewQueue.svelte` (`metaFor`, row objects gain `status`)
- Modify: `src/lib/components/workspace/QueueSectionList.svelte` (pass `dot`)
- Modify: `src/lib/components/review/PageRow.svelte` (new optional prop)
- Test: `tests/reviewQueue.test.ts`

**Interfaces:**
- Produces: `PageRow` prop `dot?: string` — a Tailwind background class (from `STATUS_LABELS[status].bar`), rendered as an `aria-hidden` 8px circle before the meta line. Absent → no dot.
- Row type in `ReviewQueue.svelte`: `{ path; title; meta; dot?: string }`.

- [x] **Step 1: Update tests** in `tests/reviewQueue.test.ts`: lines 165/177/215/259 lose the leading `Undecided · ` (e.g. `'About us · 2 edited fields'`); line 325's `/Undecided/` assertion becomes `queryByText(/Undecided/)` is `null`. Add:

```ts
it('names a decided page’s status with a word and a dot', () => {
	// seed one row with status 'approved' (same fixture helpers as line 165)
	expect(screen.getByText('Approved · About us')).toBeTruthy();
	expect(container.querySelector('[data-status-dot].bg-sfds-green')).not.toBeNull();
});
```

- [x] **Step 2: Run** `bun run test:unit -- --run tests/reviewQueue.test.ts` — expect FAIL on the changed strings and the new test.
- [x] **Step 3: Implement.** In `metaFor`, include `STATUS_LABELS[p.status].label` only when `p.status !== 'needs-review'`; set `dot` to `STATUS_LABELS[p.status].bar` under the same condition. `PageRow` renders `<span data-status-dot aria-hidden="true" class="inline-block size-2 rounded-full {dot}">` before the meta text when `dot` is set.
- [x] **Step 4: Run** the same command — expect PASS. Also `bun run test:unit -- --run tests/landingPage.test.ts` (PageRow is shared) — expect PASS.
- [x] **Step 5: Commit** `feat(queue): drop "Undecided" from rows and mark decided pages with a dot`

### Task 3: Rail header, footer and panel toggles

**Files:**
- Modify: `src/lib/components/workspace/ReviewQueueRail.svelte`
- Modify: `src/lib/components/workspace/ReviewToolbar.svelte:119-128` (back link no longer inside `{#if pageStore.railCollapsed.queue}`)
- Modify: `src/lib/components/workspace/ReviewWorkspace.svelte:207-216` (collapse icon)
- Modify: `src/lib/components/workspace/ReviewPanelRail.svelte:47-56` (expand icon)
- Test: `tests/toolbarNav.e2e.ts:15-24`, `tests/mobileSheet.e2e.ts`

**Interfaces:**
- Test ids: rail header link `all-pages-link` exists **only while the rail is a sheet** (`isSheetOpen`); toolbar link `all-pages-link-toolbar` renders whenever the toolbar does on wide screens; footer link keeps `propose-page-link`.

- [x] **Step 1: Update e2e.** `toolbarNav.e2e.ts` "links back to the landing page": open the queue, assert `all-pages-link-toolbar` is still visible, click it, expect `/`.
- [x] **Step 2: Run** `bun run test:e2e -- tests/toolbarNav.e2e.ts` — expect FAIL (toolbar link hidden while queue open).
- [x] **Step 3: Implement.**
  - Rail header (`h-12`, unchanged): `<h2>` "Pages" (`text-sfds-small font-semibold`) when docked; when `isSheetOpen`, the `← All pages` link (`all-pages-link`) in its place. Collapse button: `size-10 max-lg:size-11`, icon `PanelLeftClose` (`size-4`), labels unchanged.
  - Footer: `flex-none border-t px-5 py-3` below the `ScrollArea`, holding the existing "Propose a page" link and its `knownSignedOut` guard.
  - Toolbar: move the `{#if pageStore.railCollapsed.queue}` so it wraps only the open-queue button; the back link always renders (keep its `wide-only` and container-query classes).
  - Review panel: `ReviewWorkspace` collapse icon → `PanelRightClose`; `ReviewPanelRail` expand icon → `PanelRightOpen`; both buttons `size-10`, icons `size-4`.
- [x] **Step 4: Run** the step-2 command plus `tests/karlOutline.e2e.ts tests/shortcuts.e2e.ts tests/mobileSheet.e2e.ts` — expect PASS.
- [x] **Step 5: Commit** `feat(queue): one-job rail header, footer for Propose, distinct panel toggles`

### Task 4: Drag grip on hover, focus and touch

**Files:**
- Modify: `src/lib/components/workspace/QueueSectionList.svelte` (row `li` and `.queue-drag-handle` classes)
- Test: `tests/queueDragDrop.e2e.ts`

- [x] **Step 1: Write failing e2e** in `queueDragDrop.e2e.ts`:
  - "grips show on hover only": a row's grip has computed `opacity` `0`; after `row.hover()` it is `1`.
  - "a focused grip is visible": `grip.focus()` → opacity `1`.
- [x] **Step 2: Run** `bun run test:e2e -- tests/queueDragDrop.e2e.ts` — expect the first test to FAIL (opacity 1 before hover).
- [x] **Step 3: Implement** with classes only: `li` gets `group`; the grip gets `opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100`. The grip keeps its width, so titles do not shift. No change to `draggable`/`droppable` options.
- [x] **Step 4: Run** the step-2 command and `bun run test:unit -- --run tests/reviewQueue.test.ts` (grip count tests unchanged) — expect PASS.
- [x] **Step 5: Commit** `feat(queue): show the drag grip on hover, focus and touch`

### Task 5: Compact pinned header

**Files:**
- Create (generated): `src/lib/components/ui/input/` via `bunx shadcn-svelte@latest add input`
- Modify: `src/lib/components/workspace/QueuePinnedHeader.svelte`
- Test: `tests/reviewQueue.test.ts` (`describe('Proposed pages only')` at line 426 and any "Ready for Karl" checkbox queries)

**Interfaces:**
- Filters become two `Toggle` buttons (`#lib/components/ui/toggle`, `size="sm"`, `variant="outline"`) with `aria-pressed`, accessible names **"Proposed"** and **"Ready for Karl"**, bound to the existing `proposedOnly` / `karlTodoOnly` props. "Reset order" stays a text button, after the chips on the same row.

- [x] **Step 1: Update tests.** `toggle()` at line 427 becomes `screen.getByRole('button', { name: 'Proposed' })`, and checked assertions become `aria-pressed` `'true'`/`'false'`. Add: signed out (`sessionStore.knownSignedOut`), no `Review progress` region, no `Ready for Karl` button, and the `Proposed` button still filters.
- [x] **Step 2: Run** `bun run test:unit -- --run tests/reviewQueue.test.ts` — expect FAIL (no button named "Proposed").
- [x] **Step 3: Implement.**
  - Progress: one `flex items-center gap-3` line: `{decided} of {total} decided`, a `StatusBar size="sm"` in a `flex-1` box, `{pct}%`. Keep the `section aria-label="Review progress"` and the `{#if loaded}` guard.
  - Filter: the generated `Input` (`type="search"`, id `queue-filter`, placeholder `Filter pages`, keep the sr-only label and `max-lg:min-h-11`).
  - Chips row: `flex flex-wrap items-center gap-2`. "Ready for Karl" keeps its `{#if loaded}` guard and its `title`.
  - Every `text-[0.8125rem]` in the rail's components → `text-sfds-small`.
- [x] **Step 4: Run** the step-2 command — expect PASS. Then measure in the browser (1440×900, queue open): `[data-queue-pinned]` height + rail header height ≤ 150px.
- [x] **Step 5: Commit** `feat(queue): fit progress and filters on three short rows`

### Task 6: One heading, one badge, one row rhythm

**Files:**
- Create: `src/lib/components/workspace/QueueSectionHeading.svelte`
- Create: `src/lib/components/workspace/DraftBadge.svelte`
- Modify: `src/lib/components/workspace/QueueSectionList.svelte`, `QueueUnreviewedSection.svelte`
- Test: `tests/reviewQueue.test.ts`

**Interfaces:**
- `QueueSectionHeading` props: `{ id?: string; heading: string; count: number }` — renders the existing `h3` with the uppercase label (with `id` when given, for `aria-labelledby`) and the count pill.
- `DraftBadge` — no props; the existing `Badge variant="secondary"` "AI draft".

- [x] **Step 1: Add a test**: in the "Not in the review yet" section, the "Add to review" button and its row's link share one parent row element (the button is no longer on its own line), and the section heading's count equals the number of rows.
- [x] **Step 2: Run** `bun run test:unit -- --run tests/reviewQueue.test.ts` — expect FAIL on the row-structure assertion.
- [x] **Step 3: Implement.** Both sections use `QueueSectionHeading` and `DraftBadge`. The unreviewed `ul` uses `space-y-0.5`, like the themed sections; each `li` is `flex items-center gap-2`, with `PageRow` in `min-w-0 flex-1` and "Add to review" (`size="xs"`) at the end. The failure `role="alert"` message goes on a line below, as before.
- [x] **Step 4: Run** the step-2 command — expect PASS.
- [x] **Step 5: Commit** `refactor(queue): share the section heading and draft badge`

### Task 7: Whole-branch verification

- [x] **Step 1:** `bun run verify && bun run check:ratchet && bun run lint:ratchet && bun run format:ratchet`: all PASS, at baseline.
- [x] **Step 2:** `bun run test:e2e`: all pass, including `tests/accessibility*.e2e.ts` (axe).
- [x] **Step 3:** Playwright screenshots, queue open, at 1440×900 and 1920×1080. Check against the spec: "Pages" header, grips hidden until hover, chips on one row, no "Undecided" on rows, "Info Page" labels, footer link, distinct panel icons, clean console. Restart the dev server before the screenshots (layout edits break HMR).
- [x] **Step 4:** Tick this file, commit, push, open the PR.
