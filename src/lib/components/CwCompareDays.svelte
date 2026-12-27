<!--
	@component
	Two sensors or two periods day by day, all measurements in one table: the name,
	a small chart with both lines, and the two averages big on the right. The green
	band is the target, a dotted line jumps over days without data. Point at a day
	(or use the arrow keys) for its values. On a narrow screen each chart goes below
	its name and averages.
-->
<script lang="ts" module>
	import type { CwComparePair, CwCompareScale, CwCompareSide } from './cwCompare.js';

	export interface CwCompareDaysRow {
		id: string;
		label: string;
		/** Under the name, and after the values in the tooltip. */
		unit?: string;
		/** Under the name in place of `unit`, for an explanation. */
		note?: string;
		averages: CwComparePair;
		/** One value per day for each side, `null` for a day without data. */
		series: readonly [readonly (number | null)[], readonly (number | null)[]];
		/** The green band; one end may be open. */
		target?: { min: number | null; max: number | null } | null;
		/** Decimals. Default 1. */
		digits?: number;
		/** Fixes the ends or the marks of the scale, such as 0 to 24 hours. */
		scale?: Partial<CwCompareScale>;
	}
</script>

<script lang="ts">
	import CwCompareChart from './CwCompareChart.svelte';
	import CwCompareLegend, { type CwCompareLegendItem } from './CwCompareLegend.svelte';
	import {
		cwCompareDayTicks,
		cwCompareRuns,
		cwCompareScale,
		formatCompareValue
	} from './cwCompare.js';
	import { cwCompareText, type CwCompareLabels } from './cwCompareText.js';

	interface Props {
		sides: readonly [CwCompareSide, CwCompareSide];
		rows: CwCompareDaysRow[];
		/** Name of the table for screen readers. */
		label: string;
		/** The date of a day of one side, for the tooltip. Without it the side's name is shown. */
		dayLabel?: (side: 0 | 1, day: number) => string;
		/** BCP 47 locale of the numbers and the built-in text. */
		locale?: string;
		labels?: Partial<CwCompareLabels>;
		id?: string;
		class?: string;
	}

	let {
		sides,
		rows,
		label,
		dayLabel,
		locale,
		labels,
		id,
		class: className = ''
	}: Props = $props();

	const NARROW = 560;
	let width = $state(900);
	let active = $state<number | null>(null);

	/** 0 while it is not on screen. */
	const narrow = $derived(width > 0 && width < NARROW);
	const text = $derived(cwCompareText(locale, labels));
	const sideNames = $derived([sides[0].label ?? sides[0].name, sides[1].label ?? sides[1].name]);
	const legend = $derived<CwCompareLegendItem[]>([
		{ kind: 'line', side: 1, text: sideNames[0] },
		{ kind: 'line', side: 2, text: sideNames[1] },
		...(rows.some((row) => row.target) ? [{ kind: 'band' as const, text: text.target }] : []),
		...(rows.some((row) => row.series.some((values) => cwCompareRuns(values).length > 1))
			? [{ kind: 'gap' as const, text: text.noData }]
			: [])
	]);

	const number = (value: number, digits = 1) => formatCompareValue(value, digits, locale);
	/** As few decimals as the number needs: "25", "19.3". */
	const short = (value: number) => String(Number(value.toPrecision(4)));

	function range({ min, max }: { min: number | null; max: number | null }): string {
		if (min === null) return `≤ ${short(max!)}`;
		return max === null ? `≥ ${short(min)}` : `${short(min)}–${short(max)}`;
	}

	function names(day: number): [string, string] {
		return [dayLabel?.(0, day) ?? sideNames[0], dayLabel?.(1, day) ?? sideNames[1]];
	}

	function marks(row: CwCompareDaysRow) {
		const days = Math.max(row.series[0].length, row.series[1].length);
		return cwCompareDayTicks(days).map((at) => ({
			at,
			label: at === 0 ? text.day(1) : String(at + 1)
		}));
	}
</script>

<!-- The roles keep it a table where the narrow layout turns the rows into grids. -->
<div {id} class="cw-compare-days {className}" bind:clientWidth={width}>
	{#if narrow}
		<div class="cw-compare-days__legend"><CwCompareLegend items={legend} label={text.legend} /></div>
	{/if}
	<!-- svelte-ignore a11y_no_redundant_roles -->
	<table class:narrow role="table" aria-label={label}>
		<thead role="rowgroup">
			<tr role="row">
				<th scope="col" role="columnheader" class="name">
					{#if narrow}{text.average}{:else}<span class="hidden">{text.measurement}</span>{/if}
				</th>
				{#if !narrow}
					<th scope="col" role="columnheader" class="legend" aria-label={text.chart}>
						<CwCompareLegend items={legend} label={text.legend} />
					</th>
				{/if}
				{#each sides as side, i (i)}
					<th scope="col" role="columnheader" class="head side-{i + 1}">
						{side.name}
						{#if side.detail}<span class="detail">{side.detail}</span>{/if}
						{#if !narrow}<span class="detail">{text.average}</span>{/if}
					</th>
				{/each}
			</tr>
		</thead>
		<tbody role="rowgroup">
			{#each rows as row, position (row.id)}
				{@const under = [
					row.note ?? row.unit,
					row.target ? text.targetRange(range(row.target)) : undefined
				].filter((part) => part !== undefined)}
				<tr role="row">
					<th scope="row" role="rowheader" class="name">
						{row.label}
						{#if narrow}
							{#if under.length > 0}<span class="note">{under.join(' · ')}</span>{/if}
						{:else}
							{#each under as part (part)}<span class="note">{part}</span>{/each}
						{/if}
					</th>
					<td role="cell" class="chart">
						<CwCompareChart
							label="{row.label}: {text.chart}"
							series={row.series}
							{names}
							title={(day) => text.day(day + 1)}
							format={(value) =>
								value === null
									? text.noData
									: `${number(value, row.digits)}${row.unit ? ` ${row.unit}` : ''}`}
							scale={cwCompareScale(
								[...row.series[0], ...row.series[1], row.target?.min, row.target?.max],
								row.scale
							)}
							formatTick={short}
							band={row.target ?? undefined}
							marks={narrow || position === rows.length - 1 ? marks(row) : undefined}
							height={narrow ? 92 : 104}
							bind:active
						/>
					</td>
					{#each row.averages as average, i (i)}
						<td role="cell" class="average side-{i + 1}">
							{formatCompareValue(average, row.digits ?? 1, locale)}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.cw-compare-days {
		min-width: 0;
		color: var(--cw-text-primary);
		font-family: var(--cw-font-family);
	}

	.cw-compare-days__legend {
		margin-bottom: 0.75rem;
	}

	table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 0;
		table-layout: fixed;
		font-variant-numeric: tabular-nums;
	}

	th,
	td {
		box-sizing: border-box;
		text-align: right;
	}

	tbody > tr > * {
		border-top: 1px solid var(--cw-border-muted);
	}

	tr {
		break-inside: avoid;
	}

	.side-1 {
		--_side: var(--cw-compare-1, var(--cw-chart-cat-1));
	}

	.side-2 {
		--_side: var(--cw-compare-2, var(--cw-chart-cat-2));
	}

	.side-1,
	.side-2 {
		background-color: color-mix(in srgb, var(--_side) 13%, transparent);
	}

	.name {
		width: 9.5rem;
		padding: 0.5rem 0.5rem 0.5rem 0;
		text-align: left;
		font-size: var(--cw-text-base);
		font-weight: var(--cw-font-medium);
		line-height: 1.25;
	}

	.note,
	.detail {
		display: block;
		font-size: var(--cw-text-xs);
		font-weight: var(--cw-font-normal);
		color: var(--cw-text-muted);
	}

	.detail {
		font-weight: var(--cw-font-medium);
	}

	.legend {
		padding: 0 0.875rem 0.5rem 1.875rem;
		vertical-align: bottom;
	}

	.head {
		width: 7.25rem;
		padding: 0.5rem 0.875rem;
		font-size: var(--cw-text-base);
		font-weight: var(--cw-font-bold);
		line-height: 1.25;
		vertical-align: top;
		overflow-wrap: anywhere;
		border-top: 4px solid var(--_side);
	}

	.chart {
		padding: 0.375rem 0.875rem 0.375rem 0;
	}

	.average {
		padding: 0.5rem 0.875rem;
		font-size: var(--cw-compare-value-size, 1.5rem);
		font-weight: var(--cw-font-bold);
	}

	.hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.narrow,
	.narrow > thead,
	.narrow > tbody {
		display: block;
	}

	.narrow tr {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 4.25rem 4.25rem;
	}

	.narrow .name {
		width: auto;
		font-size: 0.9375rem;
	}

	.narrow > thead .name {
		align-self: end;
		font-size: var(--cw-text-xs);
		font-weight: var(--cw-font-normal);
		color: var(--cw-text-muted);
	}

	.narrow .head {
		width: auto;
		padding: 0.5rem 0.375rem;
	}

	.narrow .detail {
		font-size: 0.6875rem;
	}

	.narrow .average {
		padding: 0.625rem 0.375rem 0.5rem;
		font-size: 1.0625rem;
	}

	.narrow .chart {
		grid-column: 1 / -1;
		order: 1;
		padding: 0.5rem 0 0.875rem;
		border-top: 0;
	}
</style>
