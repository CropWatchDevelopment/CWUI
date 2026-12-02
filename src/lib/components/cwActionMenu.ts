/**
 * Where `CwActionMenu` puts its list. The list is `position: fixed`, so a table
 * or card that scrolls (and clips) cannot cut it off.
 */

export interface CwMenuRect {
	left: number;
	top: number;
	right: number;
	bottom: number;
}

export interface CwMenuSize {
	width: number;
	height: number;
}

export interface CwMenuViewport {
	width: number;
	height: number;
}

/** Gap kept between the list and the screen edge. */
export const CW_ACTION_MENU_MARGIN = 8;
/** Gap between the trigger and the list. */
export const CW_ACTION_MENU_OFFSET = 4;

/**
 * The list's top-left corner. Its right edge lines up with the trigger's (the
 * trigger usually ends a row), below the trigger, or above it when there is no
 * room below. It always stays `margin` inside the viewport.
 */
export function cwActionMenuPosition(
	trigger: CwMenuRect,
	menu: CwMenuSize,
	viewport: CwMenuViewport,
	margin = CW_ACTION_MENU_MARGIN,
	offset = CW_ACTION_MENU_OFFSET
): { left: number; top: number } {
	const maxLeft = Math.max(margin, viewport.width - margin - menu.width);
	const left = Math.min(Math.max(trigger.right - menu.width, margin), maxLeft);

	const below = trigger.bottom + offset;
	const above = trigger.top - offset - menu.height;
	let top = below;
	if (below + menu.height > viewport.height - margin) {
		top =
			above >= margin ? above : Math.max(margin, viewport.height - margin - menu.height);
	}

	return { left: Math.round(left), top: Math.round(top) };
}
