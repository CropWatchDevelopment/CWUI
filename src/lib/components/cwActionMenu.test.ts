import { describe, expect, it } from 'vitest';
import { cwActionMenuPosition, type CwMenuRect } from './cwActionMenu.js';

const VIEWPORT = { width: 1000, height: 800 };
const MENU = { width: 160, height: 80 };

/** A 32×32 trigger whose top-left corner is at (x, y). */
function triggerAt(x: number, y: number): CwMenuRect {
	return { left: x, top: y, right: x + 32, bottom: y + 32 };
}

describe('cwActionMenuPosition', () => {
	it('opens below the trigger, right edges lined up', () => {
		expect(cwActionMenuPosition(triggerAt(600, 100), MENU, VIEWPORT)).toEqual({
			left: 472,
			top: 136
		});
	});

	it('opens above the trigger when there is no room below', () => {
		expect(cwActionMenuPosition(triggerAt(600, 740), MENU, VIEWPORT)).toEqual({
			left: 472,
			top: 656
		});
	});

	it('pins to the bottom edge when it fits neither below nor above', () => {
		const short = { width: 1000, height: 120 };
		expect(cwActionMenuPosition(triggerAt(600, 40), MENU, short)).toEqual({
			left: 472,
			top: 32
		});
	});

	it('stays inside the left edge for a trigger near it', () => {
		expect(cwActionMenuPosition(triggerAt(20, 100), MENU, VIEWPORT).left).toBe(8);
	});

	it('stays inside the right edge for a trigger past it', () => {
		const offRight: CwMenuRect = { left: 990, top: 100, right: 1010, bottom: 132 };
		expect(cwActionMenuPosition(offRight, MENU, VIEWPORT).left).toBe(832);
	});

	it('keeps a list wider than the viewport at the left margin', () => {
		const narrow = { width: 120, height: 800 };
		expect(cwActionMenuPosition(triggerAt(60, 100), MENU, narrow).left).toBe(8);
	});
});
