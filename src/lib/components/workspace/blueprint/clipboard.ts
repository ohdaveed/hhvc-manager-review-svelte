import { clipboardHtmlOf, isFormatted, parseRichValue, plainTextOf } from '$lib/karl/richValue';

/**
 * Copy one value as the text it stands for, never as the markdown it is
 * stored in (`richValue`).
 *
 * A formatted value goes on the clipboard twice: bare HTML, so a rich text
 * field can take its paragraphs, lists, bold and outside links in one paste,
 * and the words alone, which is what a plain field takes and what
 * Ctrl+Shift+V pastes anywhere. A plain value is written as text only, so a
 * title never arrives wrapped in a paragraph. `ClipboardItem` is missing in
 * some browsers; the words alone still copy there.
 */
export async function writeRichClipboard(value: string): Promise<void> {
	const blocks = parseRichValue(value);
	const text = plainTextOf(blocks);
	if (isFormatted(blocks) && typeof ClipboardItem !== 'undefined') {
		await navigator.clipboard.write([
			new ClipboardItem({
				'text/html': new Blob([clipboardHtmlOf(blocks)], { type: 'text/html' }),
				'text/plain': new Blob([text], { type: 'text/plain' })
			})
		]);
	} else {
		await navigator.clipboard.writeText(text);
	}
}
