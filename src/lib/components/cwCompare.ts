/** Numbers and geometry of `CwCompareTable`, `CwCompareDays` and `CwCompareHours`. */
import { CW_EMPTY_VALUE, formatCwNumber } from '../utils/cwFormat.js';

/** One of the two things compared: a sensor, or a period of one sensor. */
export interface CwCompareSide {
	/** At the top of its column, such as the sensor's name. */
	name: string;
	/** Below the name: the dates or the location. */
	detail?: string;
	/** What legends and tooltips call this side. Defaults to `name`: set it when both sides share a name. */
	label?: string;
}

/** A value of the first and of the second side; `null` when there is none. */
export type CwComparePair = readonly [number | null, number | null];

/** How a row's difference is written: in its unit, or as a percentage of the first value. */
export type CwCompareDifferenceKind = 'absolute' | 'percent';

/** Whether the second side is higher, lower or (almost) the same. */
export type CwCompareDirection = 'up' | 'down' | 'same';

export interface CwCompareDifference {
	/** Second minus first, or the change in percent of the first. */
	value: number;
	kind: CwCompareDifferenceKind;
	direction: CwCompareDirection;
}

export interface CwCompareDifferenceOptions {
	/** Decimals of the values. Default 1. */
	digits?: number;
	kind?: CwCompareDifferenceKind;
	/** Differences smaller than this, in the row's unit, count as the same. Default 0: only equal values. */
	same?: number;
}

/** Rounds away binary noise too, so 1.005 at two digits is 1.01. */
function round(value: number, digits: number): number {
	const factor = 10 ** digits;
	return Math.round(value * factor * (1 + Number.EPSILON)) / factor;
}

/**
 * The second value compared with the first, or `null` when one is missing. It
 * is worked out from the rounded values, so it agrees with the numbers on screen.
 */
export function cwCompareDifference(
	[first, second]: CwComparePair,
	{ digits = 1, kind = 'absolute', same = 0 }: CwCompareDifferenceOptions = {}
): CwCompareDifference | null {
	if (first === null || second === null) return null;
	const a = round(first, digits);
	const b = round(second, digits);
	const change = round(b - a, digits);
	const direction = change === 0 || Math.abs(change) < same ? 'same' : change > 0 ? 'up' : 'down';
	return kind === 'percent' && a !== 0
		? { value: round((change / Math.abs(a)) * 100, 0), kind, direction }
		: { value: change, kind: 'absolute', direction };
}

/** "+1.5", "−3" or "0", with a real minus sign. */
export function formatCwCompareDifference(value: number, digits: number, locale?: string): string {
	const size = formatCompareValue(Math.abs(value), digits, locale);
	return value > 0 ? `+${size}` : value < 0 ? `−${size}` : size;
}

export function formatCompareValue(value: number | null, digits: number, locale?: string): string {
	return value === null
		? CW_EMPTY_VALUE
		: formatCwNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits, locale });
}

export interface CwCompareScale {
	min: number;
	max: number;
	ticks: number[];
}

/** Room for all values, with a few round ticks. */
export function cwCompareScale(
	values: readonly (number | null | undefined)[],
	{ min, max, ticks }: Partial<CwCompareScale> = {}
): CwCompareScale {
	const numbers = values.filter((value): value is number => typeof value === 'number');
	let low = min ?? Math.min(...numbers);
	let high = max ?? Math.max(...numbers);
	if (!Number.isFinite(low) || !Number.isFinite(high)) {
		low = min ?? 0;
		high = Math.max(low + 1, max ?? 1);
	}
	if (high - low < 1e-9) {
		const room = Math.abs(high) * 0.1 || 1;
		low = min ?? low - room;
		high = max ?? high + room;
	} else {
		const room = (high - low) * 0.06;
		low = min ?? low - room;
		high = max ?? high + room;
	}
	return { min: low, max: high, ticks: ticks ?? roundTicks(low, high) };
}

/** The largest round step (1, 2 or 5 times a power of ten) that gives three ticks or more. */
function roundTicks(low: number, high: number): number[] {
	const power = 10 ** Math.floor(Math.log10(high - low));
	for (const factor of [5, 2, 1, 0.5, 0.2, 0.1]) {
		const step = factor * power;
		const digits = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
		const found: number[] = [];
		for (let n = Math.ceil(low / step - 1e-9); n * step <= high + 1e-9 * step; n++) {
			found.push(Number((n * step).toFixed(digits)));
		}
		if (found.length >= 3) return found;
	}
	return [low, high];
}

/** The positions of a line's points, split where values are missing. */
export function cwCompareRuns(values: readonly (number | null)[]): number[][] {
	const runs: number[][] = [];
	values.forEach((value, index) => {
		if (value === null) return;
		const last = runs.at(-1);
		if (last && last.at(-1) === index - 1) last.push(index);
		else runs.push([index]);
	});
	return runs;
}

type Point = [x: number, y: number];

export interface CwCompareArea {
	/** Which side is higher here. */
	higher: 0 | 1;
	points: Point[];
}

/** The area between two lines, cut where they cross. `x` and `y` place a value on the chart. */
export function cwCompareAreas(
	first: readonly (number | null)[],
	second: readonly (number | null)[],
	x: (index: number) => number,
	y: (value: number) => number
): CwCompareArea[] {
	const areas: CwCompareArea[] = [];
	const add = (difference: number, points: [index: number, value: number][]) => {
		if (difference === 0) return;
		areas.push({
			higher: difference > 0 ? 0 : 1,
			points: points.map(([index, value]): Point => [x(index), y(value)])
		});
	};
	for (let i = 0; i + 1 < Math.min(first.length, second.length); i++) {
		const [a0, a1, b0, b1] = [first[i], first[i + 1], second[i], second[i + 1]];
		if (a0 === null || a1 === null || b0 === null || b1 === null) continue;
		const d0 = a0 - b0;
		const d1 = a1 - b1;
		if (d0 * d1 < 0) {
			const share = d0 / (d0 - d1);
			const crossing: Point = [i + share, a0 + (a1 - a0) * share];
			add(d0, [[i, a0], crossing, [i, b0]]);
			add(d1, [[i + 1, a1], crossing, [i + 1, b1]]);
		} else {
			add(d0 || d1, [[i, a0], [i + 1, a1], [i + 1, b1], [i, b0]]);
		}
	}
	return areas;
}

/** The days under a chart: the first, the last and every fifth that is not too close to the last. */
export function cwCompareDayTicks(days: number): number[] {
	if (days <= 1) return days === 1 ? [0] : [];
	const step = days > 20 ? 10 : 5;
	const ticks = [0];
	for (let day = step; day <= days - step * 0.6; day += step) ticks.push(day - 1);
	return [...ticks, days - 1];
}

/** About how wide a text is, in pixels, for a 12 px bold label. Japanese letters are wider. */
export function cwCompareTextWidth(text: string): number {
	return [...text].reduce((width, letter) => width + (letter > '\u2E80' ? 12.5 : 7), 0);
}
