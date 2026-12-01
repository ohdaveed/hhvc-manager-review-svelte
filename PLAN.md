# Build in Karl header: the three "Should fix" findings

Branch `feat/blueprint-header-polish`, off `main` at `152181e`. One PR against `main`. Replaces the rail follow-ups plan, which shipped in #351/#352 and is in their history.

From the 2026-12-01 UI review of the Build in Karl view (`BlueprintHeader.svelte`), measured in a production preview:

| # | Finding | Measured |
|---|---|---|
| 1 | Edit with AI and Analysis are the loudest controls in the header (blue outline), yet both **leave** the view, and only the hover `title` says so | Their visible label gives no hint |
| 2 | Export is a `<button>` dressed as an underlined link: it reads as navigation, its label is vaguer than the More menu's "Export review data", and it is under 44px wide | 41×44px |
| 3 | At 375px the header alone takes a quarter of the screen before any content | Header 221px of 812px |

**Decisions, made up front:**
- **One quiet style for all three header actions.** Use the neutral outlined style the header's own `.bp-step` arrows already use: `var(--border)` and black text, blue on hover. Do not swap which one is loud. The view's job is copying into Karl, so nothing in the header should outrank the panels.
- **Leaving the view is said in the label, not only on hover.** Add a trailing `ArrowRight`, the same mark "Go to review →" uses, plus visually hidden text ", in review". The accessible names become "Edit with AI, in review" and "Analysis, in review".
- **The phone menu reuses `ToolbarMoreMenu.svelte`'s mechanics, not the component.** That means a native `popover`, `position-area` anchoring with the hand-placed fallback for Firefox, and focus back on the opener after an action. The toolbar component carries the site map, shortcuts and account, which have no place here.
- **Out of scope:** the "Not approved yet" banner and the footer. The banner is a publish-safety warning, and shrinking it is a separate decision. Footer and progress duplication is a separate Nice-to-have finding.
- The `data-testid`s `bp-edit-with-ai` and `bp-analysis` stay on the actions wherever they render, so the existing e2e tests keep their handles.

---

### Task 1: One quiet style, and say that the AI and Analysis buttons leave the view

Files: `src/lib/components/workspace/BlueprintHeader.svelte`, `tests/karlBlueprint.e2e.ts`

- [x] **Step 1: Write failing e2e tests** at 1440×900 on `report-rats-or-mice`:
  - `getByRole('button', { name: 'Edit with AI, in review' })` and `{ name: 'Analysis, in review' }` are visible.
  - The computed `border-color` of `bp-edit-with-ai` equals that of the "Next page" link (`.bp-step`), so it is the same quiet style and is not compared against a hard-coded colour.
- [x] **Step 2: Run** `bun run test:e2e -- tests/karlBlueprint.e2e.ts --workers=4`. Expect both new tests to FAIL.
- [x] **Step 3: Implement.** Restyle `.bp-tool` to the `.bp-step` palette (keep `min-height: 44px`). Add the trailing `ArrowRight` (`aria-hidden`) and `<span class="sr-only">, in review</span>`. Keep the `title`s.
- [x] **Step 4: Run** the step-2 command. Expect all to pass, including the existing "AA at 1280 and 375" axe tests.
- [x] **Step 5: Commit** `fix(blueprint): quiet the header tools and say they open the review`
  - _Deviation:_ the names come from `aria-label` on each button, not a `sr-only` span. Chromium puts a space before an absolutely positioned `sr-only` child, so the span gave "Edit with AI , in review" and the exact-name test failed. The visible label still starts the name (WCAG 2.5.3).

### Task 2: Export says what it does and is a full-size button

Files: `src/lib/components/workspace/BlueprintHeader.svelte`, `tests/karlBlueprint.e2e.ts`

- [x] **Step 1: Write a failing e2e test**: `getByRole('button', { name: 'Export review data' })` is visible in the header, and its bounding box is at least 44×44.
- [x] **Step 2: Run** the Task 1 step-2 command. Expect it to FAIL (name "Export", width 41).
- [x] **Step 3: Implement.** Replace `bp-link bp-export` with the `.bp-tool` class and a leading `Download` icon (`@lucide/svelte/icons/download`, the icon `ToolbarMoreMenu` uses), labelled "Export review data". Delete the now-unused `.bp-export` rule. Leave `.bp-link` in place, because "Go to review" still uses it.
- [x] **Step 4: Run** the step-2 command. Expect PASS.
- [x] **Step 5: Commit** `fix(blueprint): name the export and size it as a button`

### Task 3: At 640px and below, the three actions fold into one menu

Files: `src/lib/components/workspace/BlueprintHeader.svelte`, `tests/karlBlueprint.e2e.ts`

- [x] **Step 1: Write failing e2e tests** at 375×812:
  - The `.bp-header` height is **≤ 170px** (221 now: losing the tools row saves about 52px).
  - A "More actions" button (44×44) opens a menu with all three actions. Choosing "Analysis, in review" from it leaves Build in Karl with "Reading level" visible. Choosing "Export review data" returns focus to the "More actions" button.
  - The existing test "Analysis opens the review sheet on a narrow window" (390px) is updated to open the menu first. Record that change in the commit body.
- [x] **Step 2: Run** the Task 1 step-2 command. Expect the new tests to FAIL.
- [x] **Step 3: Implement.** Render the three actions once, inside a `.bp-actions` wrapper. Above 640px it is an inline flex row, as now. At 640px and below (`@media (max-width: 640px)`), a "More actions" button (`Ellipsis`, `popovertarget`) sits at the end of `.bp-stepper`, and `.bp-actions` becomes its `popover`, anchored with `anchor-name` / `position-anchor` / `position-area: block-end span-inline-start`. Add the `placeMore`-style fallback behind `CSS.supports('position-area: block-end')`. Hide the trigger above 640px. Close the popover (`hidePopover()`) before each action runs. Do not render the actions twice, because duplicate `data-testid`s would make the existing locators ambiguous.
- [x] **Step 4: Run** the step-2 command plus `tests/accessibility.e2e.ts`. Expect PASS, with axe clean at 375.
- [x] **Step 5: Commit** `fix(blueprint): fold the header actions into one menu on a phone`
  - _Measured:_ `.bp-header` is 164.5px at 375×812 (276.5px before this task: Task 2's full-size Export had wrapped onto a row of its own, so the starting point was higher than the 221 above).

  - _Review follow-up (two regressions):_ (1) The bigger actions pushed the desktop header onto two rows (129px at 1440, 165px at 768). `.bp-progress` now stacks its text over its meter with a `224px` basis, so the 380px stepper basis and the label "Export review data" stay as they were. On a phone it goes back to text beside meter. Measured: 73px at 1440×900, 133px at 768×1024, 164.5px at 375×812. 1280 still wraps to two rows, as it did before this branch. (2) An open More actions popover stayed in the top layer at (0, 0) after the window widened past 640px. A `matchMedia('(max-width: 640px)')` listener in an `$effect` now closes it and is removed on unmount. New e2e tests cover both heights and the close. `karlBlueprint` + `accessibility`: 41 passed. `check:ratchet`: PASS at 0/0.

### Task 4: Verify and ship

- [x] **Step 1:** `bun run verify && bun run check:ratchet && bun run lint:ratchet && bun run format:ratchet`: all PASS at baseline (0 / 2 / 38).
- [x] **Step 2:** `bun run test:e2e -- --workers=4`. Re-run any failure alone before calling it flaky.
- [x] **Step 3:** Playwright screenshots of Build in Karl at 1440×900, 768×1024 and 375×812 (the last with the menu open), plus a keyboard pass through the header. Console clean. Compare against the review's baseline: header 73 / 133 / 221px. (2026-12-01: header 73 / 133 / 165px at 1440 / 768 / 375, against 73 / 133 / 221. 1280 is 129px both before and after this branch, two rows; out of scope. Console clean.)
- [x] **Step 4:** Tick this file, push, open the PR against `main`, watch CI, and ask before merging (a merge to `main` deploys production).
