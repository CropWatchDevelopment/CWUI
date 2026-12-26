/** Keyboard moves and sideways scrolling of `CwTabs`. */

/**
 * The position of the tab a key moves to, or `undefined` for any other key.
 * The arrow keys go round at the ends.
 */
export function cwTabAfterKey(key: string, position: number, count: number): number | undefined {
	switch (key) {
		case 'ArrowRight':
			return (position + 1) % count;
		case 'ArrowLeft':
			return (position - 1 + count) % count;
		case 'Home':
			return 0;
		case 'End':
			return count - 1;
		default:
			return undefined;
	}
}

/** How much of the next tab stays in sight, in pixels, to show that there are more. */
export const CW_TABS_PEEK = 48;

/**
 * Where a row of tabs that is wider than its box has to scroll to, so that `tab`
 * is in full sight. It moves no further than needed.
 */
export function cwTabsScrollLeft(
	row: { scrollLeft: number; clientWidth: number },
	tab: { offsetLeft: number; offsetWidth: number },
	peek = CW_TABS_PEEK
): number {
	const least = tab.offsetLeft + tab.offsetWidth + peek - row.clientWidth;
	const most = Math.max(0, tab.offsetLeft - peek);
	return Math.min(Math.max(row.scrollLeft, least), most);
}
