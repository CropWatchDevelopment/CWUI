<!--
	@component
	The average day of two sensors or two periods: one line each over 24 hours. The
	area between the lines has the colour of the warmer side, so it shows at a glance
	when and by how much they differ.
-->
<script lang="ts">
	import CwCompareChart from './CwCompareChart.svelte';
	import CwCompareLegend, { type CwCompareLegendItem } from './CwCompareLegend.svelte';
	import { cwCompareScale, formatCompareValue, type CwCompareSide } from './cwCompare.js';
	import { cwCompareText, type CwCompareLabels } from './cwCompareText.js';

	interface Props {
		sides: readonly [CwCompareSide, CwCompareSide];
		/** 24 values for each side, from midnight; `null` where there is none. */
		values: readonly [readonly (number | null)[], readonly (number | null)[]];
		/** What is measured, for screen readers. */
		label: string;
		unit?: string;
		/** Decimals. Default 1. */
		digits?: number;
		/** BCP 47 locale of the numbers and the built-in text. */
		locale?: string;
		labels?: Partial<CwCompareLabels>;
		id?: string;
		class?: string;
	}

	let {
		sides,
		values,
		label,
		unit,
		digits = 1,
		locale,
		labels,
		id,
		class: className = ''
	}: Props = $props();

	const NARROW = 560;
	const MARKS = [0, 6, 12, 18].map((at) => ({ at, label: `${at}:00` }));
	let width = $state(900);

	/** 0 while it is not on screen. */
	const narrow = $derived(width > 0 && width < NARROW);
	const text = $derived(cwCompareText(locale, labels));
	const names = $derived<[string, string]>([
		sides[0].label ?? sides[0].name,
		sides[1].label ?? sides[1].name
	]);
	const legend = $derived<CwCompareLegendItem[]>([
		{ kind: 'area', side: 1, text: text.warmer(names[0]) },
		{ kind: 'area', side: 2, text: text.warmer(names[1]) }
	]);
</script>

<div {id} class="cw-compare-hours {className}" bind:clientWidth={width}>
	<CwCompareLegend items={legend} label={text.legend} />
	<CwCompareChart
		{label}
		series={values}
		names={() => names}
		title={(hour) => `${hour}:00`}
		format={(value) =>
			value === null
				? text.noData
				: `${formatCompareValue(value, digits, locale)}${unit ? ` ${unit}` : ''}`}
		scale={cwCompareScale([...values[0], ...values[1]])}
		formatTick={String}
		marks={MARKS}
		height={narrow ? 160 : 190}
		shade
		ends={narrow ? undefined : names}
	/>
</div>

<style>
	.cw-compare-hours {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.625rem;
		min-width: 0;
		font-family: var(--cw-font-family);
	}
</style>
