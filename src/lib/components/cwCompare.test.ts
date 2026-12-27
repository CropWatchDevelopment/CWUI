import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import CwCompareDays from './CwCompareDays.svelte';
import CwCompareHours from './CwCompareHours.svelte';
import CwCompareTable from './CwCompareTable.svelte';
import {
	cwCompareAreas,
	cwCompareDayTicks,
	cwCompareDifference,
	cwCompareRuns,
	cwCompareScale,
	cwCompareTextWidth,
	formatCwCompareDifference
} from './cwCompare.js';
import { COMPARE_TEXT, cwCompareText } from './cwCompareText.js';

describe('cwCompareDifference', () => {
	it('is the second value compared with the first', () => {
		expect(cwCompareDifference([12.6, 14.1])).toEqual({
			value: 1.5,
			kind: 'absolute',
			direction: 'up'
		});
		expect(cwCompareDifference([95, 66], { digits: 0 })?.direction).toBe('down');
	});

	it('agrees with the rounded numbers on screen', () => {
		// Shown as 21.4 and 21.0.
		expect(cwCompareDifference([21.44, 20.96])?.value).toBe(-0.4);
	});

	it('is a percentage of the first when asked, unless that is 0', () => {
		expect(cwCompareDifference([10.8, 9], { kind: 'percent' })).toEqual({
			value: -17,
			kind: 'percent',
			direction: 'down'
		});
		expect(cwCompareDifference([0, 9], { kind: 'percent' })).toMatchObject({
			value: 9,
			kind: 'absolute'
		});
	});

	it('calls a tiny difference the same but keeps the number', () => {
		expect(cwCompareDifference([20, 20.4], { same: 0.5 })).toMatchObject({
			value: 0.4,
			direction: 'same'
		});
		expect(cwCompareDifference([20, 20.5], { same: 0.5 })?.direction).toBe('up');
		expect(cwCompareDifference([20, 20.01])?.direction).toBe('same');
	});

	it('is nothing when a value is missing', () => {
		expect(cwCompareDifference([null, 9])).toBeNull();
		expect(cwCompareDifference([9, null])).toBeNull();
	});
});

it('writes a sign, and none for zero', () => {
	expect(formatCwCompareDifference(0.2, 2, 'en')).toBe('+0.20');
	expect(formatCwCompareDifference(-3, 0, 'en')).toBe('−3');
	expect(formatCwCompareDifference(0, 1, 'en')).toBe('0.0');
});

describe('cwCompareScale', () => {
	it('holds all values and has round ticks', () => {
		const scale = cwCompareScale([12, null, 21, 16]);
		expect(scale.min).toBeLessThan(12);
		expect(scale.max).toBeGreaterThan(21);
		expect(scale.ticks).toEqual([12, 14, 16, 18, 20]);
	});

	it('keeps fixed ends and ticks', () => {
		expect(cwCompareScale([3], { min: 0, max: 24, ticks: [0, 12, 24] })).toEqual({
			min: 0,
			max: 24,
			ticks: [0, 12, 24]
		});
	});

	it('copes with one value, small values and none', () => {
		expect(cwCompareScale([5]).ticks.length).toBeGreaterThan(1);
		expect(cwCompareScale([0.03, 0.04, 0.24]).ticks).toEqual([0.05, 0.1, 0.15, 0.2, 0.25]);
		expect(cwCompareScale([12, 26]).ticks).toEqual([15, 20, 25]);
		expect(cwCompareScale([22, 30]).ticks).toEqual([22, 24, 26, 28, 30]);
		expect(cwCompareScale([12, 16]).ticks).toEqual([12, 14, 16]);
		expect(cwCompareScale([null])).toMatchObject({ min: 0 - 0.06, max: 1.06 });
		expect(cwCompareScale([0, 0])).toMatchObject({ min: -1, max: 1 });
	});
});

it('splits a line where days are missing', () => {
	expect(cwCompareRuns([1, 2, null, 3, null, null, 4, 5])).toEqual([[0, 1], [3], [6, 7]]);
	expect(cwCompareRuns([null])).toEqual([]);
});

describe('cwCompareAreas', () => {
	const areas = (first: (number | null)[], second: (number | null)[]) =>
		cwCompareAreas(
			first,
			second,
			(index) => index,
			(value) => value
		);

	it('cuts the area where the lines cross', () => {
		const [before, after] = areas([10, 14], [12, 12]);
		expect(before).toEqual({ higher: 1, points: [[0, 10], [0.5, 12], [0, 12]] });
		expect(after).toEqual({ higher: 0, points: [[1, 14], [0.5, 12], [1, 12]] });
	});

	it('skips missing values and lines on top of each other', () => {
		expect(areas([10, null, 10, 10], [12, 12, 10, 10])).toEqual([]);
		expect(areas([10, 11], [10, 10])[0].higher).toBe(0);
	});
});

it('marks the first, the last and some days between', () => {
	expect(cwCompareDayTicks(0)).toEqual([]);
	expect(cwCompareDayTicks(1)).toEqual([0]);
	expect(cwCompareDayTicks(7)).toEqual([0, 6]);
	expect(cwCompareDayTicks(14)).toEqual([0, 4, 9, 13]);
	expect(cwCompareDayTicks(31)).toEqual([0, 9, 19, 30]);
});

it('gives Japanese letters more room', () => {
	expect(cwCompareTextWidth('ハウス')).toBeGreaterThan(cwCompareTextWidth('abc'));
});

it('has every string in every language', () => {
	const english = Object.keys(COMPARE_TEXT.en).sort();
	for (const text of Object.values(COMPARE_TEXT)) {
		expect(Object.keys(text ?? {}).sort()).toEqual(english);
	}
	expect(cwCompareText('ja').difference).toBe('差');
	expect(cwCompareText('en', { target: 'Tomato target' }).target).toBe('Tomato target');
});

describe('components', () => {
	let mounted: ReturnType<typeof mount> | undefined;

	function show(component: ReturnType<typeof mount>) {
		mounted = component;
		flushSync();
		return document.body;
	}

	afterEach(async () => {
		if (mounted) await unmount(mounted);
		mounted = undefined;
		document.body.innerHTML = '';
	});

	const text = (element: Element | null | undefined) =>
		element?.textContent?.replace(/\s+/g, ' ').trim();
	const sides = [
		{ name: 'North', detail: '1 – 3 Nov', label: 'November' },
		{ name: 'North', detail: '1 – 3 Oct' }
	] as const;

	it('shows names, two values and the difference with its mark', () => {
		const body = show(
			mount(CwCompareTable, {
				target: document.body,
				props: {
					label: 'Side by side',
					locale: 'en',
					sides,
					groups: [
						{
							id: 'climate',
							title: 'Climate',
							rows: [
								{ id: 'night', label: 'Night', unit: '°C', values: [12.6, 14.1] },
								{ id: 'co2', label: 'CO₂', unit: 'ppm', digits: 0, values: [null, 669] },
								{ id: 'light', label: 'Light', note: 'mol/m²', values: [10.8, 9], difference: 'percent' },
								{ id: 'day', label: 'Day', values: [20, 20.1], same: 0.5 }
							]
						}
					]
				}
			})
		);
		const [, night, co2, light, day] = [...body.querySelectorAll('tbody tr')];
		const cells = (row: Element) => [...row.querySelectorAll('td')].map(text);
		const mark = (row: Element) => row.querySelector('svg')?.getAttribute('aria-label');

		expect(cells(night)).toEqual(['12.6 °C', '14.1 °C', '+1.5 °C']);
		expect(mark(night)).toBe('higher');
		expect(cells(co2)).toEqual(['—', '669 ppm', '—']);
		expect(mark(co2)).toBeUndefined();
		expect(cells(light)[2]).toBe('−17 %');
		expect(mark(light)).toBe('lower');
		expect(mark(day)).toBe('about the same');
		expect(text(body.querySelector('thead'))).toContain('1 – 3 Oct');
	});

	const row = {
		id: 'night',
		label: 'Night',
		unit: '°C',
		averages: [12, 13] as const,
		series: [
			[12, null, 13],
			[14, 13, 12]
		] as const,
		target: { min: 12, max: 16 }
	};

	it('draws both lines, the target and the gap', () => {
		const body = show(
			mount(CwCompareDays, {
				target: document.body,
				props: {
					label: 'Day by day',
					locale: 'en',
					sides,
					rows: [row, { ...row, id: 'open', target: { min: null, max: 16 } }]
				}
			})
		);
		expect(text(body.querySelector('ul'))).toBe('NovemberNorthTargetNo data');
		expect(body.querySelectorAll('.cw-compare-chart__line')).toHaveLength(2);
		expect(body.querySelectorAll('.cw-compare-chart__gap')).toHaveLength(2);
		expect(body.querySelectorAll('.cw-compare-chart__band')).toHaveLength(2);
		expect(body.textContent).toContain('target 12–16');
		expect(body.textContent).toContain('target ≤ 16');
		// The days are written under the last chart only.
		expect(body.textContent?.match(/Day 1/g)).toHaveLength(1);
	});

	it('names the values of a day with the arrow keys', () => {
		const body = show(
			mount(CwCompareDays, {
				target: document.body,
				props: {
					label: 'Day by day',
					locale: 'en',
					sides,
					rows: [row],
					dayLabel: (side: 0 | 1, day: number) => `${day + 1} ${side === 0 ? 'Nov' : 'Oct'}`
				}
			})
		);
		const chart = body.querySelector('svg')!;
		const press = (key: string) => {
			chart.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
			flushSync();
			return text(body.querySelector('[role="status"]'));
		};
		expect(press('ArrowRight')).toBe('Day 1 1 Nov12.0 °C1 Oct14.0 °C');
		expect(press('ArrowRight')).toBe('Day 2 2 NovNo data2 Oct13.0 °C');
		expect(press('End')).toContain('Day 3');
		expect(press('ArrowLeft')).toContain('Day 2');
		expect(press('Home')).toContain('Day 1');
		expect(press('a')).toContain('Day 1');
		expect(press('Escape')).toBeUndefined();
	});

	it('draws the average day with the warmer side as an area', () => {
		const body = show(
			mount(CwCompareHours, {
				target: document.body,
				props: {
					label: 'Air temperature by hour',
					unit: '°C',
					locale: 'en',
					sides,
					values: [
						Array.from({ length: 24 }, (_, hour) => hour),
						Array.from({ length: 24 }, () => 11.5)
					]
				}
			})
		);
		expect(text(body.querySelector('ul'))).toBe('November warmerNorth warmer');
		// 22 full steps, and the one in which the lines cross counts twice.
		expect(body.querySelectorAll('polygon')).toHaveLength(24);
		expect([...body.querySelectorAll('.cw-compare-chart__end')].map(text)).toEqual([
			'November',
			'North'
		]);
	});
});
