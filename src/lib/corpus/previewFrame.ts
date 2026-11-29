// src/lib/corpus/previewFrame.ts

/**
 * The widths the mockup can be previewed at, in CSS pixels.
 *
 * `null` is "fit the pane", the behaviour that existed before. The other
 * three are chosen to land one clear step inside each of sf.gov's reflow
 * bands (desktop above 900, tablet 560-900, phone below 560) rather than on
 * a boundary, so the label a preset carries stays true if a threshold moves
 * slightly.
 */
export const PREVIEW_WIDTHS = {
	fit: null,
	desktop: 1024,
	tablet: 768,
	phone: 390
} as const;

export type PreviewWidth = keyof typeof PREVIEW_WIDTHS;

/**
 * The sf.gov layout band a given frame width falls in. Shown beside the
 * measured width so the reviewer can see WHICH rendering is on screen, which
 * is the thing that was missing: the number alone does not say that 716px is
 * the tablet layout.
 */
export function previewBand(width: number): 'Desktop' | 'Tablet' | 'Phone' {
	if (width > 900) return 'Desktop';
	if (width > 560) return 'Tablet';
	return 'Phone';
}

/** The width "Fit" lays the page out at whenever the pane is narrower. */
const FIT_LAYOUT_WIDTH = PREVIEW_WIDTHS.desktop;
/** Below this scale the desktop layout is too small to read. */
const FIT_MIN_SCALE = 0.5;

/**
 * The frame "Fit" lays out for a pane `paneWidth` px wide: the width the page
 * is laid out at, and how far it is zoomed to fit. `null` means no fixed frame
 * -- the frame takes the pane's width.
 *
 * The frame is a size container, so letting it shrink to the pane reflows
 * sf.gov into its tablet layout. On a 1440px display with both rails open the
 * pane is ~683px, and reviewers were approving the tablet rendering without
 * knowing it. Instead, Fit keeps the layout at 1024px and zooms it down.
 *
 * Below `FIT_MIN_SCALE` that zoom is unreadable, so the phone layout is shown
 * instead. A pane narrower than a real phone (278px on a 375px window) lays
 * out at `PREVIEW_WIDTHS.phone` and zooms down too: reflowing at 278px showed a
 * page no phone renders, and clipped the sf.gov header's language picker.
 * Between 390px and half-desktop the pane is itself a phone width, so it
 * reflows. Unmeasured (0) and desktop-wide panes need no frame.
 */
export function fitFrame(paneWidth: number): { width: number; scale: number } | null {
	if (paneWidth <= 0 || paneWidth >= FIT_LAYOUT_WIDTH) return null;
	const desktop = paneWidth / FIT_LAYOUT_WIDTH;
	if (desktop >= FIT_MIN_SCALE) return { width: FIT_LAYOUT_WIDTH, scale: desktop };
	const phone = PREVIEW_WIDTHS.phone;
	return paneWidth < phone ? { width: phone, scale: paneWidth / phone } : null;
}
