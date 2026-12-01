# Rail Follow-ups Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

Branch `fix/rail-followups`, **stacked on `feat/queue-rail-cleanup` (PR #347)**. Every rail file here was changed by #347. Open this PR against `feat/queue-rail-cleanup` while #347 is open, and retarget it to `main` once #347 merges. A stacked PR merges through `PUT …/pulls/{n}/merge-async`, not `gh pr merge` (see CLAUDE.md → Branch protection). Replaces the queue-rail PLAN.md; that one is in #347's history.

**Carried over (closed 2026-12-01):** both production operations completed against `kiynekyzqxneepjipqhg.supabase.co` (review `22222222-2222-2222-2222-222222222222`): D5 `scripts/sync-checks.ts` re-run synced all 41 corpus pages cleanly (`withReadingLevel: 0`, `withLinkTargets: 41`), and the read-only Task 6 inherited-card edits count found `0` inherited-card edits out of `5` total `edits` rows (`4` distinct page/field pairs; original context in `git show 21eb055:PLAN.md`).

**Goal:** Close the five minor findings from #347's final review, and investigate and fix the two workspace bugs seen while building it.

**Architecture:** Tasks 1–4 are class, markup and test changes in the queue rail. Tasks 5 and 6 are bugs with unconfirmed causes, so each starts by reproducing and choosing between competing hypotheses before any fix.

**Tech Stack:** SvelteKit 3 / Svelte 5, Tailwind 4, Vitest (jsdom for `tests/*.test.ts`), Playwright (`import { test } from './fixtures'`).

**Source:** #347 final review (minors) and the build session's observations (bugs). There is no separate spec; this plan states each requirement.

## Global Constraints

- Desktop first (≥1025px). Phone use of the app is low priority, so add no phone-viewport tests.
- Accessible names may change only where a task says so, and the visible text must stay inside the name (WCAG 2.5.3, label in name).
- Ratchets stay at baseline: svelte-check 0/0, eslint 2, prettier 38. Files edited through the shell skip the format hook, so run `prettier --write` on exactly those files.
- No new npm packages.

## Review Focus

1. **A pointer that changes mid-session** (mouse to touch on a hybrid laptop): grips must not depend on the primary pointer alone. → Task 1.
2. **Clicking a toolbar menu before the page has hydrated**: the menu must still open beside its button. → Task 5.
3. **A first visit with an empty localStorage** (no rail state, no preview width): the mockup must render. → Task 6.

---

### Task 1: Grips for hybrid touch devices and reduced motion

**Files:** Modify `src/lib/components/workspace/QueueSectionList.svelte` (the `.queue-drag-handle` classes). Test: `tests/queueDragDrop.e2e.ts`.

- [x] **Step 1: Write failing e2e tests** in the existing `describe`:
  - "shows grips on a device that can touch": a nested `test.describe` with `test.use({ hasTouch: true })` (1440×900, mouse still the primary pointer) → the first grip's computed `opacity` is `'1'` with no hover.
  - "does not fade the grip under reduced motion": `page.emulateMedia({ reducedMotion: 'reduce' })` → the grip's computed `transitionDuration` is `'0s'`.
- [x] **Step 2: Run** `bun run test:e2e -- tests/queueDragDrop.e2e.ts --workers=2`. Expect both new tests to FAIL: opacity `0`, and a non-zero duration.
- [x] **Step 3: Implement.** Replace `[@media(hover:none)]:opacity-100` with `[@media(any-pointer:coarse)]:opacity-100 [@media(hover:none)]:opacity-100`, and `transition-opacity` with `motion-safe:transition-opacity`.
- [x] **Step 4: Run** the step-2 command. Expect all to pass.
- [x] **Step 5: Commit** `fix(queue): show grips on any touch-capable device, no fade under reduced motion`

### Task 2: Filter chips keep their context; the search box says what it matches

**Files:** Modify `src/lib/components/workspace/QueuePinnedHeader.svelte`. Test: `tests/reviewQueue.test.ts`.

**Interfaces:** the chip row becomes `<div role="group" aria-label="Show only" …>`. Chip names stay **"Proposed"** and **"Ready for Karl"**, so no other test changes. The search placeholder becomes **"Filter by title or path"**.

- [x] **Step 1: Write failing tests.**
  - "groups the filter chips under a name": `within(screen.getByRole('group', { name: 'Show only' }))` finds buttons "Proposed" and "Ready for Karl".
  - "says the filter matches titles and paths": `screen.getByRole('searchbox', { name: 'Filter pages' }).getAttribute('placeholder')` is `'Filter by title or path'`.
- [x] **Step 2: Run** `bun run test:unit -- --run tests/reviewQueue.test.ts`. Expect the 2 new tests to FAIL.
- [x] **Step 3: Implement** the group wrapper and the placeholder. "Reset order" stays outside the group, since it isn't a filter: move it to a sibling `div` on the same row (`flex items-center justify-between`).
- [x] **Step 4: Run** the step-2 command. Expect PASS. At 1440×900 in the browser, the chips and Reset order still fit on one row.
- [x] **Step 5: Commit** `fix(queue): name the filter chips' group and restore the search hint`

### Task 3: Guard the "Propose a page" footer

**Files:** Create `tests/reviewQueueRail.test.ts` (client project). Reuse `tests/reviewQueue.test.ts`'s `vi.mock('#lib/supabase.ts')` and `vi.mock('$app/state')` setup, and its `sessionStore` handling.

- [x] **Step 1: Write tests** that render `ReviewQueueRail` with `{ queueCollapsed: false, isSheetOpen: false, isInert: false, queueLoad: 'ready', onRetry: vi.fn(), onCollapseOrClose: vi.fn() }`:
  - "puts Propose a page in a footer below the queue": `propose-page-link` exists, and `nav[aria-label="Pages in this review"].compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING` is non-zero.
  - "does not offer Propose a page when signed out": with `sessionStore.signedIn = false`, so `knownSignedOut` is true, `queryByTestId('propose-page-link')` is null.
  - "docked, the header names the rail and has no All pages link": heading "Pages" level 2 exists; `queryByTestId('all-pages-link')` is null. With `isSheetOpen: true`: `all-pages-link` exists, and there is no "Pages" heading.
- [x] **Step 2: Run** `bun run test:unit -- --run tests/reviewQueueRail.test.ts`. These guard behaviour that already exists, so they should PASS. Prove each can fail: invert each guard in `ReviewQueueRail.svelte` (`!sessionStore.knownSignedOut` → `sessionStore.knownSignedOut`, `{#if isSheetOpen}` → `{#if !isSheetOpen}`), watch the matching test fail, then revert. Record both in the ledger.
- [x] **Step 3: Commit** `test(queue): guard the rail header and the Propose footer`

### Task 4: (folded) Toggle vs toggle-group

No code. #347's spec named `toggle-group`, and standalone `Toggle`s were used because the two filters are independent. Add one line under Approaches in `docs/superpowers/specs/2026-11-30-queue-rail-cleanup-design.md` recording that, and commit it with Task 2.

- [x] **Step 1:** Spec line added and committed with Task 2.

### Task 5: The preview-width menu opens away from its button

**Seen once:** on the first open after a page load at 1920×1080, `#previewWidthMenu` appeared in the top-left corner. The second open was placed correctly at the button (left 1532, top 53). Position is set in `place()` (`PreviewWidthMenu.svelte:40-49`) from the popover's `ontoggle`. `ToolbarMoreMenu.svelte`'s `placeMore` uses the same pattern.

**Hypotheses, to settle before any fix:**
- H1 (leading): **clicked before hydration.** `popovertarget` is native HTML and opens the popover before Svelte attaches `ontoggle`, so `place()` never runs on that first open.
- H2: **`toggle` fires after the first paint**, so the menu paints once at its unpositioned spot. That would be a flash, not a stuck menu.
- H3: **a resize or rail change between opens** moved the button without moving an already-placed menu.

- [x] **Step 1: Reproduce.** e2e in `tests/toolbarNav.e2e.ts`: delay the app's JS for 1s with `page.route('**/_app/immutable/**', …)`, `goto` with `waitUntil: 'commit'`, click `#previewWidthButton` as soon as it's visible, and assert the menu's `boundingBox().x` is within 300px of the button's. Expect FAIL if H1 holds. If it passes, test H2 by sampling the menu box with a `requestAnimationFrame` hook on `toggle`, and H3 by resizing between opens. Record which hypothesis the evidence supports, and why the others were rejected, in the ledger.
- [x] **Step 2: Fix the confirmed cause, in both menus.** If H1: position with CSS anchor positioning (`anchor-name` on the button, `position-anchor` and `position-area` on the menu), which needs no JS and works before hydration. Load `modern-web-guidance` for current support first. If support is too thin, keep `place()` as a fallback behind `@supports not (anchor-name: --a)`. If H2: use `beforetoggle`. If H3: re-place on `resize` while open.
- [x] **Step 3: Run** the step-1 test plus `tests/toolbarNav.e2e.ts tests/shortcuts.e2e.ts`. Expect PASS.
- [x] **Step 4: Commit** `fix(toolbar): open the width and More menus beside their buttons on the first click`

### Task 6: The mockup area sometimes loads blank

**Seen twice at 1440×900:** right after a fresh `goto` of `/review/information-bed-bugs-prevent-find-and-prepare-for-treatment`, with the queue collapsed, the review panel open and preview width "Fit", the canvas pane was empty grey. The console had no errors. After the queue was opened (and on later loads) it rendered. It also happened before #347.

**Hypotheses:**
- H1: **Fit measured before layout.** `paneBox` is undefined or 0 on the first frame, so `fitFrame(0)` returns `null` and the frame gets no width until something triggers a re-measure.
- H2: **Rail state loaded after mount** (`loadRailState` in `onMount`) changes the pane width without re-running the fit, leaving a frame laid out for the old width.
- H3: **The capture came too early**: the screenshot was taken before the corpus page or fonts were ready, so the "blank" is a timing artifact, not a bug.

- [x] **Step 1: Reproduce** in a fresh browser context (empty localStorage) at 1440×900 with the dev server and with `bun run build && bun run preview`. Capture `paneBox`, the frame's computed width and transform, and the canvas's child count over the first 3s (`page.evaluate` polling). If it never reproduces in 10 tries in either, record H3 as supported, close the task with that evidence, and skip steps 2–3.
- [x] **Step 2: Write a failing e2e** in `tests/mockupResponsive.e2e.ts` for the confirmed path: fresh context, 1440×900, `goto`, then the page title heading inside the mockup is visible within 5s. Watch it FAIL.
- [x] **Step 3: Fix the confirmed cause**, for example re-running the fit when `paneBox` first becomes non-zero, then run step 2's test plus `tests/mockupResponsive.e2e.ts tests/karlOutline.e2e.ts`. Expect PASS.
- [x] **Step 4: Commit** `fix(workspace): render the mockup on a first visit`. If H3, commit only the ledger evidence, in the PR description.

### Task 7: Verify and ship

- [x] **Step 1:** `bun run verify && bun run check:ratchet && bun run lint:ratchet && bun run format:ratchet`: all PASS at baseline.
- [x] **Step 2:** `bun run test:e2e -- --workers=4`. Re-run any failures alone before calling them flakes.
- [x] **Step 3:** Playwright screenshots at 1440×900: the rail (chips group, placeholder), the width menu on first open, and the mockup on a fresh context. Console clean. (2026-11-30: mockup, width menu and the Build in Karl header captured, console clean; the queue rail was collapsed, so the chips group is covered by `tests/reviewQueue.test.ts`, not a screenshot.)
- [x] **Step 4:** Tick this file, push, open the PR against `main` (#347 had already merged `feat/queue-rail-cleanup`), watch CI, and ask before merging.
