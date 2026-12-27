<script lang="ts">
	import {
		CwCard,
		CwCompareDays,
		CwCompareHours,
		CwCompareTable,
		CwSegmentedControl,
		type CwCompareDaysRow,
		type CwCompareGroup,
		type CwCompareSide
	} from '$lib/index.js';
	import DemoCodeExample from '../_components/DemoCodeExample.svelte';

	let mode = $state<'periods' | 'sensors'>('periods');

	const sides = $derived<[CwCompareSide, CwCompareSide]>(
		mode === 'periods'
			? [
					{ name: 'House 1', detail: '15 – 28 Oct', label: '15 – 28 Oct' },
					{ name: 'House 1', detail: '1 – 14 Oct', label: '1 – 14 Oct' }
				]
			: [
					{ name: 'House 1', detail: 'North field' },
					{ name: 'House 2', detail: 'South field' }
				]
	);

	const groups: CwCompareGroup[] = [
		{
			id: 'climate',
			title: 'Climate',
			icon: cloud,
			rows: [
				{ id: 'day', label: 'Day temperature', unit: '°C', values: [22.8, 23.1], same: 0.5 },
				{ id: 'night', label: 'Night temperature', unit: '°C', values: [12.4, 14.2], same: 0.5 },
				{
					id: 'humid',
					label: 'Humid hours',
					note: 'hours per day at 90 % or more',
					values: [10.2, 7.6],
					same: 0.5
				},
				{ id: 'co2', label: 'CO₂, daytime', unit: 'ppm', digits: 0, values: [null, 640] }
			]
		},
		{
			id: 'light',
			title: 'Light',
			icon: sun,
			rows: [
				{
					id: 'light',
					label: 'Light per day',
					note: 'mol/m²',
					values: [14.6, 11.9],
					difference: 'percent'
				},
				{
					id: 'target',
					label: 'Day temperature in target',
					unit: '%',
					differenceUnit: 'pts',
					digits: 0,
					values: [38, 21]
				}
			]
		}
	];

	const rows: CwCompareDaysRow[] = [
		{
			id: 'night',
			label: 'Night temperature',
			unit: '°C',
			averages: [12.4, 14.2],
			target: { min: 12, max: 16 },
			series: [
				[13.1, 12.2, 12.9, 11.6, 11.9, 12.8, 14.1, 13.4, 11.7, 11.8, 12.1, 12.6, 12.9, 11.2],
				[14.8, 13.9, 15.6, 14.1, 13.2, null, null, null, 16.4, null, 14.9, 13.6, 12.7, 13.1]
			]
		},
		{
			id: 'humid',
			label: 'Humid hours',
			unit: 'h',
			note: 'hours at 90 %+',
			digits: 0,
			averages: [10, 8],
			scale: { min: 0, max: 24, ticks: [0, 12, 24] },
			series: [
				[6, 9, 8, 14, 11, 12, 16, 12, 10, 11, 9, 8, 13, 10],
				[4, 5, 9, 10, 6, null, null, null, 15, null, 11, 6, 5, 5]
			]
		}
	];

	const hours: [number[], number[]] = [
		[12, 12, 12, 12, 12, 12, 13, 14, 17, 21, 24, 25, 26, 26, 25, 24, 20, 17, 15, 14, 13, 13, 12, 12],
		[15, 15, 14, 14, 14, 14, 14, 15, 17, 20, 23, 24, 25, 25, 24, 23, 20, 18, 17, 16, 16, 15, 15, 15]
	];

	const tableExample = `<CwCompareTable
\tlabel="Side by side"
\tsides={[
\t\t{ name: 'House 1', detail: '15 – 28 Oct' },
\t\t{ name: 'House 1', detail: '1 – 14 Oct' }
\t]}
\tgroups={[
\t\t{
\t\t\tid: 'climate',
\t\t\ttitle: 'Climate',
\t\t\trows: [
\t\t\t\t{ id: 'night', label: 'Night temperature', unit: '°C', values: [12.4, 14.2], same: 0.5 },
\t\t\t\t{ id: 'light', label: 'Light per day', note: 'mol/m²', values: [14.6, 11.9], difference: 'percent' }
\t\t\t]
\t\t}
\t]}
/>`;

	const daysExample = `<CwCompareDays
\tlabel="Day by day"
\t{sides}
\trows={[
\t\t{
\t\t\tid: 'night',
\t\t\tlabel: 'Night temperature',
\t\t\tunit: '°C',
\t\t\taverages: [12.4, 14.2],
\t\t\ttarget: { min: 12, max: 16 },
\t\t\tseries: [first, second] // one value per day, null without data
\t\t}
\t]}
\tdayLabel={(side, day) => formatDate(starts[side], day)}
/>`;

	const hoursExample = `<CwCompareHours label="Air temperature by hour" unit="°C" {sides} values={[first, second]} />`;
</script>

{#snippet cloud()}
	<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25">
		<path d="M4.5 12a3 3 0 01-.3-6A4 4 0 0112 6.6a2.7 2.7 0 01-.4 5.4z" stroke-linejoin="round" />
	</svg>
{/snippet}

{#snippet sun()}
	<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25">
		<circle cx="8" cy="8" r="2.75" />
		<path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" stroke-linecap="round" />
	</svg>
{/snippet}

<h2>Compare</h2>
<p class="demo-desc">
	Two sensors, or two periods of one sensor, next to each other: numbers big on the right, the
	difference with an arrow, and the same two colours in every chart.
</p>

<CwSegmentedControl
	label="What to compare"
	options={[
		{ value: 'periods', label: 'Two periods' },
		{ value: 'sensors', label: 'Two sensors' }
	]}
	bind:value={mode}
/>

<section class="demo-section">
	<h3>CwCompareTable</h3>
	<CwCard><CwCompareTable label="Side by side" {sides} {groups} /></CwCard>
	<DemoCodeExample code={tableExample} title="CwCompareTable" />
</section>

<section class="demo-section">
	<h3>CwCompareDays</h3>
	<CwCard><CwCompareDays label="Day by day" {sides} {rows} /></CwCard>
	<DemoCodeExample code={daysExample} title="CwCompareDays" />
</section>

<section class="demo-section">
	<h3>CwCompareHours</h3>
	<CwCard title="Air temperature by hour, °C">
		<CwCompareHours label="Air temperature by hour" unit="°C" {sides} values={hours} />
	</CwCard>
	<DemoCodeExample code={hoursExample} title="CwCompareHours" />
</section>

<section class="demo-section">
	<h3>On a phone, in Japanese</h3>
	<div class="demo-narrow">
		<CwCard padded={false}>
			<div class="demo-pad">
				<CwCompareTable label="比較" locale="ja" {sides} {groups} />
				<CwCompareDays label="日ごと" locale="ja" {sides} {rows} />
				<CwCompareHours label="時間ごとの気温" locale="ja" unit="°C" {sides} values={hours} />
			</div>
		</CwCard>
	</div>
</section>

<style>
	.demo-narrow {
		max-width: 23rem;
	}

	.demo-pad {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--cw-space-6);
		padding: var(--cw-space-3);
	}
</style>
