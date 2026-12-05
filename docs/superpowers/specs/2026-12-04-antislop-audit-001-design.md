# Antislop Audit 001 Remediation Design

## Intent and Why

Resolve all 16 findings from `anti-slop/audit-001-2026-12-04.md` across the HHVC Manager Review SvelteKit application while preserving `DESIGN.md`'s "Proof Sheet" dual-layer architecture, SF.gov visual fidelity, and existing CI, Playwright, and accessibility gates.

## Goals, Non-Goals, and Anti-Goals

- **Goals:** Fix all 10 Hard Gate findings (#1 through #10), settle all 3 Purpose-Gate findings (#11 through #13), resolve all 3 Quality Lock and companion findings (#14 through #16), keep all ratchets (`check:ratchet`, `lint:ratchet`, `format:ratchet`), unit tests, and Playwright e2e tests green, and produce the Mode 2 follow-up report (`anti-slop/report-001-2026-12-04.md`).
- **Non-Goals:** Editing SF.gov municipal copy in `src/lib/data/`, modifying vendored shadcn-svelte primitives under `src/lib/components/ui/`, rewriting all 273 long comment blocks repo-wide outside touched files (per Scope Option A), or adding a dark mode.
- **Anti-Goals:** Breaking `tests/panelHeight.e2e.ts` desktop height budgets (`<= 56px` panel header, `<= 136px` decision footer, `>= 540px` tabpanel body at `1280x800`), leaking `sfds-*` colors into the mockup or `site-*` colors into the workspace chrome, or regressing `tests/focusContrast.e2e.ts`, `tests/accessibility.e2e.ts`, `tests/accessibilitySignedIn.e2e.ts`, or `tests/sfgov-components.e2e.ts`.

## Constraints

- Dual-palette Layer Boundary Rule and Site-Skin Exception in `DESIGN.md` must remain intact.
- `tests/panelHeight.e2e.ts` desktop budgets (`<= 56px` header, `<= 136px` footer, `>= 540px` tabpanel body at `1280x800`) must stay green.
- `tests/focusContrast.e2e.ts` (`>= 3:1` focus indicators), `tests/theme.test.ts` (no dark mode, `@custom-variant dark` preserved, `sfds.css` imported before `theme.css`), and `tests/sfgov-components.e2e.ts` (zero WCAG 2.1 AA axe violations) must pass.
- Ratchets (`check:ratchet`, `lint:ratchet`, `format:ratchet`) fail on any delta in either direction; only Prettier-format files we add or modify.
- Work lands on `fix/antislop-audit-001` via PR (no direct pushes to `main`).

## Approaches Considered

1. **Approach 1 (Chosen): Single feature branch (`fix/antislop-audit-001`), five TDD-gated slices.** Delivers all 16 findings in one cohesive PR with one CI, Playwright e2e, and Netlify preview cycle, avoiding cross-PR rebasing across shared files (`src/app.css`, `AllPagesRowList.svelte`, `PageRow.svelte`).
2. **Approach 2 (Rejected): Two sequential PRs (Hard Gate #1-#10, then Purpose-Gate/Quality/Comments #11-#16).** Doubles CI/e2e/deploy overhead and splits coupled edits across shared stylesheets and row components.

## Settled Design Decisions (by Slice)

### Slice 1: Copy Hygiene (#1, #2, #14)

Replace every em dash (`—`) in user-facing app, workspace, Karl handoff/placement, and `/sfgov-components` copy with periods, colons, commas, or parentheses. Update pinned string assertions in `tests/reviewPanel.test.ts` and `src/lib/karl/placement.test.ts` to match.

Exact string replacements for #1:

- `src/routes/login/+page.svelte`:
  - L184: `'Could not copy it. Select the link and copy it by hand.'`
  - L222: `Anyone with this link signs in as them. It works once and then expires. Treat it like a password.`
  - L257: `"You will get a link to send them yourself: no email goes out. Anyone you invite can edit copy and change review decisions on every page."`
  - L276: `Open it on this device: the link carries the session, so it has to land in this browser. Reviewers are invited, so ask for an invitation if nothing arrives.`
  - L286: `Reviewers sign in with a link sent by email (there is no password). You can read every page without signing in; an account is what lets your edits be saved.`
- `src/lib/components/landing/AllPagesList.svelte`:
  - L232: `'Draft failed. Open to retry'`
  - L233: `'Drafting stalled. Open to retry'`
  - L236: `'Draft ready: needs edits'`
- `src/lib/components/workspace/DecisionFooter.svelte`:
  - L377: `Not saved. Try again`
- `src/lib/components/workspace/NoteSection.svelte` (plus matching expectation in `tests/reviewPanel.test.ts`):
  - L181: `Not saved. Retry`
- `src/lib/components/workspace/FieldsPanel.svelte`:
  - L246: `{field.name}{field.unverifiedReason ? `: ${field.unverifiedReason}` : ''}`
- `src/lib/components/WhatToKnow.svelte`:
  - L62: `No Karl field on an Information page. Cost and Things to know are Transaction fields, ...`
- `src/lib/components/workspace/BlueprintGaps.svelte`:
  - L68: `{@render place(edit.fieldId)}: {staleMessage(edit)}`
  - L94: `{@render place(flag.path)}: {@render reasonText(flag.reason)}`
- `src/lib/components/workspace/BlueprintSlotCard.svelte`:
  - L68: `<span class="bp-empty" aria-hidden="true">Empty</span>`
- `src/lib/components/workspace/BlueprintView.svelte`:
  - L465: `<span class="bp-url-note">(Karl’s own pages disagree on this pattern.)</span>`
- `src/lib/components/workspace/SiteMapView.svelte`:
  - L35: `unknown: 'Not settled. Check with the content team before typing anything from these cards'`
- `src/lib/karl/handoff.ts`:
  - L132: `` `- **Expired** \`${e.fieldId}\`: the base copy changed after this was saved.` ``
  - L137: `` `- **Orphaned** \`${e.fieldId}\`: this card's words come from the linked page "${e.linkedPage}". Change them there.` ``
  - L141: `` `- **Orphaned** \`${e.fieldId}\`: this field is no longer on the page.` ``
- `src/lib/karl/placement.ts` (plus matching expectation in `src/lib/karl/placement.test.ts`):
  - L797: ``(heading ? `“${heading}”${/\.button(Url)?$/.test(u.id) ? ': its button' : ''}` : u.id)``

Exact string replacements for #2 and #14 in `/sfgov-components`:

- `src/routes/sfgov-components/+page.svelte`:
  - L86: `<title>SF.gov components: specimen</title>`
  - L94: `Interactive states are real here: hover and focus the controls rather than reading a screenshot of them.`
  - L115: `<code>{violation.id}</code> ({violation.impact}) ×{violation.nodes}: {violation.help}`
  - L134 & L140 (#14): replace `Learn more` with `View eligibility rules`
  - L157: `<code>iconOnly</code> requires <code>label</code>; the type will not compile without it.`
  - L165: `Six levels, so the middle collapses to a <code>…</code> (a real button that expands the trail).`
- `src/routes/sfgov-components/SpecimenChrome.svelte`:
  - L10: `Real links, a real language select and a real search form (unlike the inert mockup versions one tab over).`
- `src/routes/sfgov-components/SpecimenContent.svelte`:
  - L30: `File the report anyway: the queue is ordered by the date you file.`

### Slice 2: Tokens, Cursors, Contrast, and Motion (#5, #6, #7, #13)

- **Contrast tokens (#5):**
  - In `src/app.css`, set `--destructive: #b7202e;` (SFDS red: 6.44:1 on white, 5.91:1 on `--muted`, 5.85:1 on `#f3f4f6`, 5.47:1 on `bg-destructive/10`).
  - In `src/app.css`, set `--border: oklch(0.64 0 0);` (`#8c8c8c`: 3.36:1 on white, 3.08:1 on `--muted`).
  - In `src/css/theme.css`, update the four light-mode `--status-*-border` tokens to clear 3:1 against white while leaving `src/css/sfds.css` untouched:
    - `--status-approved-border: var(--sfds-color-green-l3);` (4.55:1)
    - `--status-edits-border: #a84b00;` (5.71:1)
    - `--status-revise-border: var(--sfds-color-purple-l3);` (4.96:1)
    - `--status-pending-border: var(--sfds-color-slate-l2);` (4.53:1)
- **Base-layer cursors (#6):**
  - In `src/app.css` `@layer base`, set `cursor: pointer;` on enabled interactive controls:
    `a[href], button:not(:disabled), summary, select:not(:disabled), label[for], label:has(> input[type='checkbox']:not(:disabled), > input[type='radio']:not(:disabled)), input[type='checkbox']:not(:disabled), input[type='radio']:not(:disabled), [role='button']:not([aria-disabled='true']), [role='tab']:not([aria-disabled='true']), [role='switch']:not([aria-disabled='true'])`.
  - Set `cursor: not-allowed;` on `:is(button, select, input, textarea, [role='button'], [role='tab'], [role='switch']):is(:disabled, [aria-disabled='true'])`.
  - Add an unlayered override `[data-slot='button']:disabled { pointer-events: auto; cursor: not-allowed; }` in `src/app.css` so shadcn `<Button>` displays `cursor: not-allowed` instead of falling through `disabled:pointer-events-none` (native `disabled` continues to block clicks and keyboard activation, and `button.svelte` stays untouched). **[Builder-check call]:** Also neutralize disabled hover/active feedback in `src/app.css` (`[data-slot='button']:disabled:active { transform: none; }`, `[data-slot='button']:disabled:hover { text-decoration: none; }`, plus resetting `outline` / `ghost` `hover:bg-muted` on `:disabled:hover`) so disabled buttons do not nudge 1px or highlight on hover.
  - In `src/lib/components/sfgov/ds/SiteButton.svelte:157`, replace `cursor: default;` with `cursor: not-allowed;`.
- **Reduced motion & static draft status dot (#7, #13):**
  - In `src/routes/+layout.svelte`, return early from `onNavigate` when `window.matchMedia('(prefers-reduced-motion: reduce)').matches`.
  - In `src/app.css`, add `@media (prefers-reduced-motion: reduce)` suppressing view-transition animations (`::view-transition-old(*)`, `::view-transition-new(*)`) and setting `animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important;` on elements (preserving `scroll-behavior: auto !important;`).
  - Remove `motion-safe:animate-pulse` from `AllPagesRowList.svelte:80` and `PageRow.svelte:78`, keeping the static blue status dot paired with the visible "Drafting…" text.

### Slice 3: Mobile Viewport, Tap Targets, and Semantics (#3, #4, #8, #9)

- **Dynamic viewport units (#3):**
  - Replace `h-screen` with `h-dvh` in `src/routes/review/+layout.svelte:419`.
  - Replace `min-h-screen` with `min-h-dvh` in `src/routes/+layout.svelte:39`, `src/routes/+page.svelte:161`, and `src/routes/login/+page.svelte:193`.
- **Tap targets >= 44px on touch viewports (#4):**
  - On `/` (`AllPagesFilters.svelte`, `ProgressSummary.svelte`, `AllPagesRowList.svelte`): set `min-h-11` (`44px`) on narrow/touch viewports (`max-lg:min-h-11`) for `ProgressSummary.svelte:111` legend buttons and `AllPagesRowList.svelte:136` "Karl" link (plus `px-2`), and upgrade `AllPagesFilters.svelte` controls (`#page-sort`, `Collapse/Expand all`, `#page-search`, `#page-template`, filter chips, `Has notes` toggle) to `min-h-11` (`max-lg:min-h-11` or `min-h-11` uniformly where layout stays clean).
  - Inside the review panel (`AnalysisPanel.svelte`, `KarlPanel.svelte`, `FieldAssistantSection.svelte`, `FieldSuggestions.svelte`, `SelectedFieldsList.svelte`, `OtherUnsavedChanges.svelte`): add `max-lg:min-h-11` (and `max-lg:px-3` on `px-2`/`px-2.5` buttons) to every `h-7` / `h-8` button so desktop density and `tests/panelHeight.e2e.ts` budgets stay unchanged while the `<= 1024px` mobile slide-over sheet hits `>= 44px`.
- **Error page `<h1>` (#8):**
  - In `src/routes/+error.svelte` and `src/routes/review/+error.svelte`, render `<h1 class="text-base! leading-snug! font-semibold! m-0!">{heading}</h1>` inside `<Alert.Title>` so both error documents have a real `<h1>`. **[Builder-check call]:** The `!` utilities on `review/+error.svelte` override `.mock-page h1` (`2rem`/`2.875rem`) in `src/app.css` so the heading renders at `16px` inside the alert box on both routes.
- **Visible `<label>` elements (#9):**
  - Replace `sr-only` with compact visible labels (`text-xs font-medium text-sfds-slate-l3` or `text-sm text-slate-700`) on:
    - `AllPagesFilters.svelte`: `Search pages` and `Template` (above each control in a flex-col wrapper),
    - `QueuePinnedHeader.svelte`: `Filter pages` (compact label above `#queue-filter`),
    - `BlueprintHeader.svelte`: `Page` (compact inline label beside `#bp-page`),
    - `NoteSection.svelte`: `Notes` inside the expanded `<details>` body above `#notes` (leaving closed footer height unchanged so `tests/panelHeight.e2e.ts`'s `<= 136px` budget stays green).

### Slice 4: Media Performance and AI Icons (#10, #11)

- **Design-system `<img>` dimensions and hero priority (#10):**
  - `src/lib/components/sfgov/ds/PageHeader.svelte`: add optional `imageWidth?: number` (default `1440`) and `imageHeight?: number` (default `400`) props, and set `width={imageWidth} height={imageHeight} fetchpriority="high"` on `<img class="ds-hero">`.
  - `src/lib/components/sfgov/ds/Spotlight.svelte`: add optional `imageWidth?: number` (default `420`) and `imageHeight?: number` (default `315`) props on `<img class="ds-img">`, and add `aspect-ratio: 4 / 3;` on `.ds-spot[data-layout='side'] .ds-img` under `@media (max-width: 900px)` so `height: auto` reserves aspect ratio cleanly.
  - `src/lib/components/sfgov/ds/SiteFooter.svelte`: add `width="24" height="24"` on `<img class="ds-social-icon">`.
- **AI icon replacement (#11, Option 1):**
  - Replace `@lucide/svelte/icons/sparkles` (`Sparkles`) with `@lucide/svelte/icons/pencil-line` (`PencilLine`) in `ReviewToolbar.svelte`, `FieldsPanel.svelte`, and `BlueprintHeader.svelte`.
  - Change `content: '✦ Edit with AI' / ''` to `content: 'Edit with AI' / ''` in `src/app.css:359`.

### Slice 5: `DESIGN.md`, Focused Comment Cleanup, and Mode 2 Report (#12, #15, #16)

- **`DESIGN.md` updates (#12, #15):**
  - Declare `Dial: ENERGY 1 / RHYTHM 1 / MOTION 1` in Overview to match "The Proof Sheet" calm utility posture.
  - Add a one-line Purpose-Gate rationale for using Lucide icons in the chrome (uniform, compact stroke weight distinct from SF.gov's heavier public-site icons).
  - Document the `Review tool` eyebrow pill above `<h1>` on `/` as an explicit R-37 SF.gov Basic Page Header parity override.
- **Focused comment cleanup (#16, Scope Option A):**
  - Remove all 62 decorative `===` / `---` banner separator lines across `src/` (`src/app.css`, `src/css/theme.css`, `src/css/sfds.css`, `src/routes/sfgov-components/+page.svelte`, and the remaining banner files `BlueprintView.svelte`, `DecisionFooter.svelte`, `YourChanges.svelte`, `src/lib/corpus/links.ts`, `src/lib/review/shortcuts.ts`, `src/lib/stores/pageData.svelte.ts`). **[Builder-check call]:** Because `src/css/sfds.css` is currently one of the 38 unformatted files in `scripts/prettier-ratchet.ts` and `lefthook` formats modified `.css` files, tighten `BASELINE` in `scripts/prettier-ratchet.ts` from `38` to `37` per that script's documented ratchet rule.
  - Trim multi-paragraph essay comments to 1 to 2 line constraint notes only in the files modified by Slices 1 through 4, preserving load-order warnings, WCAG constraints, and `tests/theme.test.ts`-guarded comments (`--brand-40`, `--sfds-color-action`, dark-mode removal note), while never altering executable code or `src/css/sfds.css` token values.
- **Mode 2 Follow-up Report:**
  - Write `anti-slop/report-001-2026-12-04.md` listing the disposition of items 1 through 16, the full antislop Delivery Gate PASS/FAIL report, and live Playwright click-through evidence.

## What Is Left to the Builder

- Exact test file naming and placement for new TDD unit/component specs.
- Minor spacing adjustments within `AllPagesFilters.svelte`, `QueuePinnedHeader.svelte`, and `BlueprintHeader.svelte` so visible labels align cleanly at mobile and desktop widths without exceeding `tests/panelHeight.e2e.ts` budgets.
- Exact wording of trimmed 1 to 2 line constraint comments in touched files.

## Verification Bar

1. TDD unit tests per slice (`bun run test:unit -- --run`).
2. All repo ratchets green (`bun run check:ratchet`, `bun run lint:ratchet`, `bun run format:ratchet`).
3. Full production verification (`bun run verify`).
4. Full Playwright e2e suite (`bun run test:e2e`), including `panelHeight.e2e.ts`, `focusContrast.e2e.ts`, `sfgov-components.e2e.ts`, `accessibility.e2e.ts`, `accessibilitySignedIn.e2e.ts`, and `mobileSheet.e2e.ts`.
5. Live Playwright click-through across `/`, `/login`, `/sfgov-components`, and `/review/[slug]` (desktop + mobile) with clean console for Delivery Gate R-35 evidence.
