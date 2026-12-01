# Queue rail cleanup — design

Short design (a small change). Agreed in conversation on 2026-11-30.

## Intent

The left-hand rail (`ReviewQueueRail` and the `Queue*` components under it) is
the reviewer's map of the review. Inspected at 1440×900 it spends 286px on
header and filters before the first page, repeats information every row
already implies, and styles its controls by hand, out of step with the top
toolbar. The goal is a rail that is quicker to scan and consistent with the
rest of the workspace, with no change to what the queue lists or how it
orders pages.

## Goals

1. **Header holds one job.** A plain "Pages" title and the collapse control.
   "All pages" lives only in the top toolbar, always, so it no longer moves
   when the queue opens.
2. **Distinct rail toggles.** The queue's collapse uses a close-left-panel
   icon and the review panel's expand/collapse its mirror, replacing the two
   identical `«` buttons. Both at the toolbar's button size (40px).
3. **Compact pinned header.** Progress on one line (count, thin bar, percent).
   The two checkboxes become toggle chips in one row via the existing
   `toggle-group` component. Target: header + filters ≈150px at 1440×900.
4. **No "Undecided" on rows.** A decided row shows a status dot plus the word
   (Approved / Needs revision / Blocked) — the word stays, so colour is never
   the only signal (WCAG 1.4.1). No status line means undecided.
5. **Drag handle on hover.** Shown on row hover and on keyboard focus within
   the row; always shown where there is no hover (`@media (hover: none)`).
   Its column stays reserved so titles do not shift.
6. **"Propose a page" in a pinned rail footer**, styled as the rail's other
   links. Still hidden when known signed out.
7. **Page-type labels match the page badge.** The `typeLabels` map in
   `Page.svelte` (Information → Info Page, Transaction → Service,
   Step by step → Step-by-step) moves to one shared helper, used by the page
   badge and the queue rows. _Amended during build:_ the landing page's
   `AllPagesList` keeps the corpus names, because its column is headed
   "Template" and names the Karl template, not the sf.gov type pill.

## Consistency work (no visible design change)

- Filter box uses the shadcn `input` component (generated with the
  already-installed `shadcn-svelte`; no new package). Hard-coded
  `text-[0.8125rem]` sizes move to theme sizes.
- "Not in the review yet" uses the same row spacing as the themed sections,
  with "Add" as a small button at the row's end rather than its own line.
- The "AI draft" badge snippet and the section count pill each exist once,
  shared by `QueueSectionList` and `QueueUnreviewedSection`.

## Non-goals

- The one-rail-at-a-time behaviour below 1600px (`BOTH_RAILS_MIN_WIDTH`).
  That is a layout redesign of its own.
- What the queue lists, its grouping, its order, filtering logic, or
  drag-and-drop semantics.
- The right-hand review panel's contents.

## Anti-goals

- Status conveyed by colour alone.
- Keyboard reordering made harder to find or use.
- Touch targets under 44px below `lg` (the rail's current `max-lg:min-h-11`
  guarantees stay).

## Approaches

| Approach                         | Trade-off                                                              | Picked                  |
| -------------------------------- | ---------------------------------------------------------------------- | ----------------------- |
| Hide drag handles on hover/focus | Rows quieter; reorder still one gesture away; needs the touch fallback | **Yes** (user's choice) |
| "Reorder" mode toggle            | Cleanest rows, but an extra click and a mode to explain                | No                      |
| Remove reordering                | Simplest, but drops a feature in use                                   | No                      |

Filter chips: two standalone `Toggle`s rather than the `toggle-group` this
spec first named — the two filters are independent on/off switches, and a
group's single shared value does not model that (decided during build).

Page-type label: match the page badge (user's choice) rather than keep the
corpus type names.

## Calls made by Claude (correctable)

- Extending the label change to the landing page's page list, so the term is
  the same in all three places.
- Footer placement for "Propose a page".
- Icons: Lucide `PanelLeftClose` / `PanelRightClose` (and `…Open`) for the
  rail toggles.

## Left to the builder

- Exact chip styling within `toggle-group`'s variants.
- Whether the status dot reuses `StatusBar`'s colours or `STATUS_LABELS`.
- Test updates: e2e that click "All pages" in the rail (`all-pages-link`),
  read row meta text, or locate the collapse button by label.

## Verification

Unit + e2e suites green; svelte-check, eslint and prettier ratchets at
baseline; a Playwright screenshot at 1440×900 and at a phone width showing
the rail before/after, with a clean console; axe e2e still passing.
