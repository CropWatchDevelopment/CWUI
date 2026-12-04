<script lang="ts" module>
	/**
	 * Display text for `CwAboveBelowChart` (i18n). Every field is optional;
	 * omitted fields fall back to English.
	 */
	export interface CwAboveBelowChartLabels {
		/** Card title when no `title` prop is given ("Above & below ground"). */
		title?: string;
		/** Light strip heading ("Light"). */
		light?: string;
		/** Air layer heading ("Air"). */
		air?: string;
		/** Ground layer heading ("Ground"). */
		ground?: string;
		/** Label on the top edge of the light strip ("Sky level"). */
		skyLevel?: string;
		/** Label on the line above the air layer ("Air level"). */
		airLevel?: string;
		/** Label on the line between the air and ground layers ("Ground level"). */
		groundLevel?: string;
		/** Light strip: the current PPFD ("PPFD now"). */
		ppfdNow?: string;
		/** Light strip: the highest PPFD ("Peak"). */
		ppfdPeak?: string;
		/** Light strip: the daily light integral so far ("DLI today"). */
		dliToday?: string;
		/** Light strip: the daily light goal; gets `targetName` when there is one ("Tomato goal" / "Goal"). */
		dliGoal?: (targetName: string) => string;
		/** Under each bar: the lowest reading ("Low"). */
		low?: string;
		/** Under each bar: the average ("Avg"). */
		average?: string;
		/** Under each bar: the highest reading ("High"). */
		high?: string;
		/** The target line under a reading (`(range) => "Target 20–25°C"`). */
		target?: (range: string) => string;
		/** Accessible name of the legend ("Legend"). */
		legend?: string;
		/** Legend: the current-value dot ("Now"). */
		legendNow?: string;
		/** Legend: the average tick ("Avg"). */
		legendAverage?: string;
		/** Legend: the readings' span ("Low–high"). */
		legendRange?: string;
		/** Legend: the target band; gets `targetName` when there is one ("Tomato target" / "Target"). */
		legendTarget?: (targetName: string) => string;
		/** Tooltip on a part of a reading's bar: the part's legend name and its value (`"Now: 21.7°C"`). */
		tooltip?: (name: string, value: string) => string;
		/** Status chip past the lower stress limit ("Too low"). */
		statusTooLow?: string;
		/** Status chip below the optimal band ("Low"). */
		statusLow?: string;
		/** Status chip inside the optimal band ("Optimal"). */
		statusOptimal?: string;
		/** Status chip above the optimal band ("High"). */
		statusHigh?: string;
		/** Status chip past the upper stress limit ("Too high"). */
		statusTooHigh?: string;
		/** Heading of a reading's day / night row when its `dayNight` has no `period` ("Yesterday"). */
		yesterday?: string;
		/** Day / night row: the daylight average, beside the sun ("Day avg"). */
		dayAverage?: string;
		/** Day / night row: the dark-hours average, beside the moon ("Night avg"). */
		nightAverage?: string;
		/** Day / night row: the day average minus the night average ("Day − night"). */
		dayNightDifference?: string;
	}

	const DEFAULT_LABELS: Required<CwAboveBelowChartLabels> = {
		title: 'Above & below ground',
		light: 'Light',
		air: 'Air',
		ground: 'Ground',
		skyLevel: 'Sky level',
		airLevel: 'Air level',
		groundLevel: 'Ground level',
		ppfdNow: 'PPFD now',
		ppfdPeak: 'Peak',
		dliToday: 'DLI today',
		dliGoal: (targetName) => (targetName ? `${targetName} goal` : 'Goal'),
		low: 'Low',
		average: 'Avg',
		high: 'High',
		target: (range) => `Target ${range}`,
		legend: 'Legend',
		legendNow: 'Now',
		legendAverage: 'Avg',
		legendRange: 'Low–high',
		legendTarget: (targetName) => (targetName ? `${targetName} target` : 'Target'),
		tooltip: (name, value) => `${name}: ${value}`,
		statusTooLow: 'Too low',
		statusLow: 'Low',
		statusOptimal: 'Optimal',
		statusHigh: 'High',
		statusTooHigh: 'Too high',
		yesterday: 'Yesterday',
		dayAverage: 'Day avg',
		nightAverage: 'Night avg',
		dayNightDifference: 'Day − night'
	};
</script>

<script lang="ts">
	import type { CwNoDataMessage } from '../types/index.js';
	import CwChip from './CwChip.svelte';
	import CwNoDataOverlay from './CwNoDataOverlay.svelte';
	import CwTooltip from './CwTooltip.svelte';
	import { getCwNoDataMessage, hasCwNoData } from './cwNoData.js';
	import { formatCwNumber, isCwFiniteNumber, joinCwUnit } from '../utils/cwFormat.js';
	import { metricColor } from '../utils/metricColors.js';
	import {
		cwAboveBelowBar,
		cwAboveBelowColorFor,
		cwAboveBelowIconFor,
		cwAboveBelowStatusTone,
		formatCwTargetRange,
		isCwSummaryEmpty,
		judgeCwReading,
		summarizeCwDayNight,
		summarizeCwReadings,
		type CwAboveBelowBar,
		type CwAboveBelowIcon,
		type CwAboveBelowLight,
		type CwAboveBelowMetric,
		type CwAboveBelowStatus,
		type CwAboveBelowTarget
	} from './cwAboveBelowChart.js';

	interface Props {
		/** Readings above the ground line: air temperature, humidity, CO₂… */
		air?: CwAboveBelowMetric[];
		/** Readings below it: soil temperature, moisture, EC, pH… */
		ground?: CwAboveBelowMetric[];
		/** The light strip above the air layer; leave it out for boards without a light sensor. */
		light?: CwAboveBelowLight | null;
		/** Card title; defaults to `labels.title`. */
		title?: string;
		/** Line under the title, e.g. the range and the time of the latest reading. */
		subtitle?: string;
		/** Whose targets the bands show (usually the crop's name), for the legend and the light goal. */
		targetName?: string;
		/** Tints the light, air and ground layers (default true). */
		tinted?: boolean;
		/** Leaves out readings with no value at all, e.g. pH on a probe without it (default true). */
		hideEmpty?: boolean;
		/** Shows a placeholder while the readings load. */
		loading?: boolean;
		noData?: CwNoDataMessage;
		/** Heading level for the title (default 3); the layer headings use the next level. */
		headingLevel?: 1 | 2 | 3 | 4 | 5;
		/** BCP 47 locale for numbers (defaults to the runtime locale). */
		locale?: string;
		labels?: CwAboveBelowChartLabels;
		class?: string;
	}

	let {
		air = [],
		ground = [],
		light = null,
		title,
		subtitle,
		targetName = '',
		tinted = true,
		hideEmpty = true,
		loading = false,
		noData,
		headingLevel = 3,
		locale,
		labels = {},
		class: className = ''
	}: Props = $props();

	interface MetricView {
		key: string;
		label: string;
		unit: string;
		color: string;
		icon: CwAboveBelowIcon;
		current: string;
		low: string;
		average: string;
		high: string;
		bar: CwAboveBelowBar | null;
		status: CwAboveBelowStatus | null;
		statusLabel: string;
		targetLine: string | null;
		/** Tooltip text for each part of the bar. */
		tips: { now: string; average: string; range: string; band: string };
		/** A past day's day and night averages and their difference, as shown. */
		dayNight: DayNightView | null;
	}

	interface DayNightView {
		period: string;
		day: string;
		night: string;
		difference: string;
		tips: { day: string; night: string; difference: string };
	}

	type Level = 'sky' | 'air' | 'ground';

	const uid = $props.id();
	// Layer colours come from the CropWatch metric palette (3:1 on both themes).
	const sunColor = metricColor('light').color;
	const earthColor = metricColor('soil_temperature').color;
	// The night half of the day / night row (indigo).
	const nightColor = metricColor('rain').color;

	const l = $derived({ ...DEFAULT_LABELS, ...labels });
	const hasNoData = $derived(hasCwNoData(noData));
	const noDataMessage = $derived(getCwNoDataMessage(noData));
	const headingTag = $derived(`h${headingLevel}`);
	const layerHeadingTag = $derived(`h${Math.min(headingLevel + 1, 6)}`);

	function statusText(status: CwAboveBelowStatus): string {
		switch (status) {
			case 'too_low':
				return l.statusTooLow;
			case 'low':
				return l.statusLow;
			case 'optimal':
				return l.statusOptimal;
			case 'high':
				return l.statusHigh;
			case 'too_high':
				return l.statusTooHigh;
		}
	}

	function toDayNightView(metric: CwAboveBelowMetric, decimals: number): DayNightView | null {
		const summary = summarizeCwDayNight(metric.dayNight, decimals);
		if (!metric.dayNight || !summary) return null;
		const { daylight, dayTarget, nightTarget } = metric.dayNight;
		const format = (value: number | null) => formatCwNumber(value, { decimals, locale });
		const withUnit = (text: string) => joinCwUnit(text, metric.unit);
		const targetText = (target: CwAboveBelowTarget | null | undefined) => {
			const range = formatCwTargetRange(target, { decimals, unit: metric.unit, locale });
			return range ? l.target(range) : null;
		};
		const tip = (name: string, value: number | null, ...extra: (string | null | undefined)[]) =>
			[l.tooltip(name, withUnit(format(value))), ...extra].filter(Boolean).join(' · ');
		const difference =
			summary.difference === null
				? format(null)
				: withUnit(formatCwNumber(summary.difference, { decimals, locale, signed: true }));
		return {
			period: metric.dayNight.period || l.yesterday,
			day: format(summary.day),
			night: format(summary.night),
			difference,
			tips: {
				day: tip(l.dayAverage, summary.day, daylight, targetText(dayTarget)),
				night: tip(l.nightAverage, summary.night, targetText(nightTarget)),
				difference: l.tooltip(l.dayNightDifference, difference)
			}
		};
	}

	function toView(metric: CwAboveBelowMetric): MetricView | null {
		const summary = summarizeCwReadings(metric.data, metric);
		if (hideEmpty && isCwSummaryEmpty(summary)) return null;
		const decimals = metric.decimals ?? 1;
		const format = (value: number | null) => formatCwNumber(value, { decimals, locale });
		const status = judgeCwReading(summary.current, metric.target);
		const range = formatCwTargetRange(metric.target, { decimals, unit: metric.unit, locale });
		const withUnit = (text: string) => joinCwUnit(text, metric.unit);
		const [low, average, high] = [summary.min, summary.avg, summary.max].map(format);
		return {
			key: metric.key,
			label: metric.label,
			unit: metric.unit ?? '',
			color: cwAboveBelowColorFor(metric),
			icon: metric.icon ?? cwAboveBelowIconFor(metric.key),
			current: format(summary.current),
			low,
			average,
			high,
			bar: cwAboveBelowBar(summary, metric.target),
			status,
			statusLabel: status ? statusText(status) : '',
			targetLine: metric.note || (range ? l.target(range) : null),
			tips: {
				now: l.tooltip(l.legendNow, withUnit(format(summary.current))),
				average: l.tooltip(l.legendAverage, withUnit(average)),
				range: l.tooltip(l.legendRange, withUnit(`${low}–${high}`)),
				band: l.tooltip(l.legendTarget(targetName), range ?? '')
			},
			dayNight: toDayNightView(metric, decimals)
		};
	}

	const airViews = $derived(air.map(toView).filter((view): view is MetricView => view !== null));
	const groundViews = $derived(
		ground.map(toView).filter((view): view is MetricView => view !== null)
	);
	const hasTargets = $derived([...airViews, ...groundViews].some((view) => view.bar?.band));

	const lightView = $derived.by(() => {
		if (!light) return null;
		const summary = summarizeCwReadings(light.data, { current: light.current });
		const current = summary.current;
		const peak = isCwFiniteNumber(light.peak) ? light.peak : summary.max;
		const dli = isCwFiniteNumber(light.dli) ? light.dli : null;
		const goal = formatCwTargetRange(
			{ optimalMin: light.dliTarget?.min, optimalMax: light.dliTarget?.max },
			{ decimals: 1, locale }
		);
		if (current === null && peak === null && dli === null && goal === null) return null;
		return {
			current: current === null ? null : formatCwNumber(current, { decimals: 0, locale }),
			peak: peak === null ? null : formatCwNumber(peak, { decimals: 0, locale }),
			dli: dli === null ? null : formatCwNumber(dli, { decimals: 1, locale }),
			goal,
			ppfdUnit: light.ppfdUnit ?? 'µmol/m²/s',
			dliUnit: light.dliUnit ?? 'mol/m²',
			dliTargetUnit: light.dliTargetUnit ?? 'mol/m²/day'
		};
	});

	const hasLayers = $derived(airViews.length > 0 || groundViews.length > 0);
	// Each layer is marked on its top edge; the first marker sits on the panel's border.
	const topLevel = $derived<Level>(lightView ? 'sky' : airViews.length > 0 ? 'air' : 'ground');

	function levelText(level: Level): string {
		return level === 'sky' ? l.skyLevel : level === 'air' ? l.airLevel : l.groundLevel;
	}
</script>

{#snippet glyph(name: CwAboveBelowIcon | 'sun' | 'moon' | 'cloud' | 'layers', size: number)}
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		focusable="false"
	>
		{#if name === 'thermometer'}
			<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
		{:else if name === 'humidity'}
			<path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25" />
			<path d="M8 19v2M8 13v2M16 19v2M16 13v2M12 21v2M12 15v2" />
		{:else if name === 'co2'}
			<path d="M9.59 4.59A2 2 0 1 1 11 8H2M12.59 19.41A2 2 0 1 0 14 16H2M17.73 7.73A2.5 2.5 0 1 1 19.5 12H2" />
		{:else if name === 'moisture'}
			<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
		{:else if name === 'ec'}
			<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
		{:else if name === 'ph'}
			<path
				d="M10 2v7.53a2 2 0 0 1-.21.9L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.07-10.13a2 2 0 0 1-.21-.9V2M8.5 2h7M7 16h10"
			/>
		{:else if name === 'vpd'}
			<path d="M12 14l4-4M3.34 19a10 10 0 1 1 17.32 0" />
		{:else if name === 'light' || name === 'sun'}
			<circle cx="12" cy="12" r="4" />
			<path
				d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
			/>
		{:else if name === 'moon'}
			<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
		{:else if name === 'cloud'}
			<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
		{:else if name === 'layers'}
			<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
		{:else}
			<circle cx="12" cy="12" r="4" />
		{/if}
	</svg>
{/snippet}

{#snippet level(kind: Level)}
	<div class="cw-ab__level cw-ab__level--{kind}" aria-hidden="true"><span>{levelText(kind)}</span></div>
{/snippet}

{#snippet layer(kind: 'air' | 'ground', heading: string, views: MetricView[])}
	<section class="cw-ab__layer cw-ab__layer--{kind}" aria-labelledby="{uid}-{kind}">
		<div class="cw-ab__layer-label">
			<span class="cw-ab__layer-icon cw-ab__layer-icon--{kind}" aria-hidden="true">
				{@render glyph(kind === 'air' ? 'cloud' : 'layers', 18)}
			</span>
			<svelte:element this={layerHeadingTag} id="{uid}-{kind}" class="cw-ab__layer-title">
				{heading}
			</svelte:element>
		</div>
		<ul class="cw-ab__metrics" style:--cw-ab-columns={views.length}>
			{#each views as metric (metric.key)}
				<li class="cw-ab__metric" style:--cw-ab-color={metric.color}>
					<div class="cw-ab__metric-head">
						<span class="cw-ab__metric-icon" aria-hidden="true">{@render glyph(metric.icon, 16)}</span>
						<span class="cw-ab__metric-label" title={metric.label}>{metric.label}</span>
						{#if metric.status}
							<span class="cw-ab__metric-status">
								<CwChip
									size="sm"
									variant="soft"
									tone={cwAboveBelowStatusTone(metric.status)}
									label={metric.statusLabel}
								/>
							</span>
						{/if}
					</div>
					<p class="cw-ab__metric-value">
						<span class="cw-ab__metric-number">{metric.current}</span>
						{#if metric.unit}<span class="cw-ab__metric-unit">{metric.unit}</span>{/if}
					</p>
					<!-- Pointer-only hints: every value here is also written out as text. -->
					<div
						class="cw-ab__bar"
						aria-hidden="true"
						style:--cw-ab-band-left="{metric.bar?.band?.left ?? 0}%"
						style:--cw-ab-band-width="{metric.bar?.band?.width ?? 0}%"
						style:--cw-ab-span-left="{metric.bar?.span?.left ?? 0}%"
						style:--cw-ab-span-width="{metric.bar?.span?.width ?? 0}%"
						style:--cw-ab-avg="{metric.bar?.avg ?? 0}%"
						style:--cw-ab-now="{metric.bar?.now ?? 0}%"
					>
						{#if metric.bar?.band}
							<CwTooltip class="cw-ab__part cw-ab__part--band" value={metric.tips.band}>
								<span class="cw-ab__bar-band"></span>
							</CwTooltip>
						{/if}
						<span class="cw-ab__bar-track"></span>
						{#if metric.bar?.span}
							<CwTooltip class="cw-ab__part cw-ab__part--span" value={metric.tips.range}>
								<span class="cw-ab__bar-span"></span>
							</CwTooltip>
						{/if}
						{#if metric.bar && metric.bar.avg !== null}
							<CwTooltip class="cw-ab__part cw-ab__part--avg" value={metric.tips.average}>
								<span class="cw-ab__bar-avg"></span>
							</CwTooltip>
						{/if}
						{#if metric.bar && metric.bar.now !== null}
							<CwTooltip class="cw-ab__part cw-ab__part--now" value={metric.tips.now}>
								<span class="cw-ab__bar-now"></span>
							</CwTooltip>
						{/if}
					</div>
					<div class="cw-ab__metric-foot">
						<dl class="cw-ab__stats">
							<div><dt>{l.low}</dt><dd>{metric.low}</dd></div>
							<div><dt>{l.average}</dt><dd>{metric.average}</dd></div>
							<div><dt>{l.high}</dt><dd>{metric.high}</dd></div>
						</dl>
						{#if metric.targetLine}<p class="cw-ab__target">{metric.targetLine}</p>{/if}
						{#if metric.dayNight}
							<!-- The sun and moon stand in for the visually hidden names; the tooltips add the hours and targets. -->
							<p class="cw-ab__dn">
								<span class="cw-ab__dn-period">{metric.dayNight.period}</span>
								<span class="cw-ab__dn-values">
									<span class="cw-ab__dn-pill">
										<CwTooltip class="cw-ab__dn-part cw-ab__dn-part--day" value={metric.dayNight.tips.day}>
											<span class="cw-ab__dn-icon" aria-hidden="true">{@render glyph('sun', 12)}</span>
											<span class="cw-visually-hidden">{l.dayAverage}</span>
											<span class="cw-ab__dn-number">{metric.dayNight.day}</span>
										</CwTooltip>
										<CwTooltip class="cw-ab__dn-part cw-ab__dn-part--night" value={metric.dayNight.tips.night}>
											<span class="cw-ab__dn-icon" aria-hidden="true">{@render glyph('moon', 12)}</span>
											<span class="cw-visually-hidden">{l.nightAverage}</span>
											<span class="cw-ab__dn-number">{metric.dayNight.night}</span>
										</CwTooltip>
									</span>
									<CwTooltip class="cw-ab__dn-diff" value={metric.dayNight.tips.difference}>
										<span>{l.dayNightDifference}</span>
										<strong class="cw-ab__dn-difference">{metric.dayNight.difference}</strong>
									</CwTooltip>
								</span>
							</p>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	</section>
{/snippet}

<section
	class="cw-ab cw-no-data-host {className}"
	class:cw-ab--tinted={tinted}
	class:cw-no-data-host--active={hasNoData}
	style:--cw-ab-sun={sunColor}
	style:--cw-ab-earth={earthColor}
	style:--cw-ab-night={nightColor}
	aria-labelledby="{uid}-title"
	aria-busy={loading || undefined}
>
	<header class="cw-ab__header">
		<div class="cw-ab__heading">
			<svelte:element this={headingTag} id="{uid}-title" class="cw-ab__title">
				{title ?? l.title}
			</svelte:element>
			{#if subtitle}<p class="cw-ab__subtitle">{subtitle}</p>{/if}
		</div>
		{#if !loading && hasLayers}
			<ul class="cw-ab__legend" aria-label={l.legend}>
				<li><span class="cw-ab__key cw-ab__key--now" aria-hidden="true"></span>{l.legendNow}</li>
				<li><span class="cw-ab__key cw-ab__key--avg" aria-hidden="true"></span>{l.legendAverage}</li>
				<li><span class="cw-ab__key cw-ab__key--range" aria-hidden="true"></span>{l.legendRange}</li>
				{#if hasTargets}
					<li>
						<span class="cw-ab__key cw-ab__key--target" aria-hidden="true"></span>{l.legendTarget(targetName)}
					</li>
				{/if}
			</ul>
		{/if}
	</header>

	{#if loading}
		<div class="cw-ab__skeleton" aria-hidden="true"><span></span><span></span></div>
	{:else if lightView || hasLayers}
		<div class="cw-ab__layers cw-ab__layers--{topLevel}">
			{@render level(topLevel)}
			{#if lightView}
				<section class="cw-ab__light" aria-label={l.light}>
					<p class="cw-ab__light-title">
						<span class="cw-ab__layer-icon cw-ab__layer-icon--sun" aria-hidden="true">
							{@render glyph('sun', 14)}
						</span>
						<span>{l.light}</span>
						{#if lightView.current !== null}
							<span class="cw-ab__light-now">
								<span class="cw-visually-hidden">{l.ppfdNow}</span>
								<strong>{lightView.current}</strong>
								<span class="cw-ab__light-unit">{lightView.ppfdUnit}</span>
							</span>
						{/if}
					</p>
					<dl class="cw-ab__light-values">
						{#if lightView.current !== null}
							<div class="cw-ab__light-item cw-ab__light-item--now">
								<dt>{l.ppfdNow}</dt>
								<dd><strong>{lightView.current}</strong> {lightView.ppfdUnit}</dd>
							</div>
						{/if}
						{#if lightView.peak !== null}
							<div class="cw-ab__light-item">
								<dt>{l.ppfdPeak}</dt>
								<dd><strong>{lightView.peak}</strong> {lightView.ppfdUnit}</dd>
							</div>
						{/if}
						{#if lightView.dli !== null}
							<div class="cw-ab__light-item">
								<dt>{l.dliToday}</dt>
								<dd><strong>{lightView.dli}</strong> {lightView.dliUnit}</dd>
							</div>
						{/if}
						{#if lightView.goal !== null}
							<div class="cw-ab__light-item">
								<dt>{l.dliGoal(targetName)}</dt>
								<dd><strong>{lightView.goal}</strong> {lightView.dliTargetUnit}</dd>
							</div>
						{/if}
					</dl>
				</section>
			{/if}
			{#if airViews.length > 0}
				{#if topLevel !== 'air'}{@render level('air')}{/if}
				{@render layer('air', l.air, airViews)}
			{/if}
			{#if groundViews.length > 0}
				{#if topLevel !== 'ground'}{@render level('ground')}{/if}
				{@render layer('ground', l.ground, groundViews)}
			{/if}
		</div>
	{/if}

	{#if hasNoData}
		<CwNoDataOverlay message={noDataMessage} />
	{/if}
</section>

<style>
	.cw-ab {
		--cw-ab-sky: var(--cw-info-500);
		--cw-ab-divider: var(--cw-chart-card-cell-border, var(--cw-border-muted));
		--cw-ab-muted: var(--cw-chart-card-muted, var(--cw-text-muted));
		--cw-ab-surface: var(--cw-chart-card-bg, var(--cw-bg-surface));
		--cw-ab-target-border: var(--cw-chart-target-border, var(--cw-tone-success-border));
		--cw-ab-target-bg: var(--cw-chart-target-bg, var(--cw-tone-success-bg-subtle));
		container-type: inline-size;
		display: grid;
		gap: var(--cw-space-4);
		min-width: 0;
		padding: var(--cw-space-4);
		border: 1px solid var(--cw-chart-card-border, var(--cw-border-default));
		border-radius: var(--cw-card-radius);
		background-color: var(--cw-ab-surface);
		box-shadow: var(--cw-chart-card-shadow, var(--cw-shadow-sm));
		color: var(--cw-text-primary);
	}

	/* ── Header ─────────────────────────────────────────── */
	.cw-ab__header {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--cw-space-2) var(--cw-space-4);
		min-width: 0;
	}

	.cw-ab__heading {
		display: grid;
		flex: 1 1 16rem;
		gap: var(--cw-space-1);
		min-width: 0;
	}

	.cw-ab__title {
		margin: 0;
		color: var(--cw-chart-card-title, var(--cw-text-primary));
		font-size: var(--cw-text-lg);
		font-weight: var(--cw-font-semibold);
		line-height: var(--cw-leading-tight);
	}

	.cw-ab__subtitle {
		margin: 0;
		color: var(--cw-ab-muted);
		font-size: var(--cw-text-sm);
		line-height: var(--cw-leading-normal);
	}

	.cw-ab__legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--cw-space-1) var(--cw-space-4);
		margin: 0;
		padding: var(--cw-space-1) 0 0;
		list-style: none;
		color: var(--cw-ab-muted);
		font-size: var(--cw-text-xs);
		line-height: 1rem;
	}

	.cw-ab__legend li {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
	}

	.cw-ab__key {
		display: inline-block;
		flex: none;
		box-sizing: border-box;
	}

	.cw-ab__key--now {
		width: 0.625rem;
		height: 0.625rem;
		border: 2px solid var(--cw-ab-surface);
		border-radius: var(--cw-radius-full);
		background: var(--cw-text-primary);
		box-shadow: 0 0 0 1px var(--cw-text-primary);
	}

	.cw-ab__key--avg {
		width: 2px;
		height: 0.75rem;
		border-radius: 1px;
		background: var(--cw-text-secondary);
	}

	.cw-ab__key--range {
		width: 1.125rem;
		height: 0.375rem;
		border-radius: var(--cw-radius-full);
		background: var(--cw-border-default);
	}

	.cw-ab__key--target {
		width: 1.125rem;
		height: 0.75rem;
		border: 1px dashed var(--cw-ab-target-border);
		border-radius: 3px;
		background: var(--cw-ab-target-bg);
	}

	/* ── Layers ─────────────────────────────────────────── */
	/* Not clipped (the level labels and tooltips reach past the edges), so the
	   first and last layers round their own corners. */
	.cw-ab__layers {
		--cw-ab-level-color: var(--cw-ab-sun);
		position: relative;
		min-width: 0;
		margin-top: 0.5rem;
		border: 1px solid var(--cw-ab-divider);
		border-top: 2px solid var(--cw-ab-level-color);
		border-radius: var(--cw-radius-lg);
	}

	.cw-ab__layers--air {
		--cw-ab-level-color: var(--cw-ab-sky);
	}

	.cw-ab__layers--ground {
		--cw-ab-level-color: var(--cw-ab-earth);
	}

	.cw-ab__layers > section:first-of-type {
		border-top-left-radius: calc(var(--cw-radius-lg) - 2px);
		border-top-right-radius: calc(var(--cw-radius-lg) - 2px);
	}

	.cw-ab__layers > section:last-of-type {
		border-bottom-right-radius: calc(var(--cw-radius-lg) - 1px);
		border-bottom-left-radius: calc(var(--cw-radius-lg) - 1px);
	}

	.cw-ab__layer-icon {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border-radius: var(--cw-radius-lg);
	}

	.cw-ab__layer-icon--sun {
		width: 1.5rem;
		height: 1.5rem;
		border-radius: var(--cw-radius-md);
		background: color-mix(in srgb, var(--cw-ab-sun) 18%, transparent);
		color: var(--cw-ab-sun);
	}

	.cw-ab__layer-icon--air {
		background: color-mix(in srgb, var(--cw-ab-sky) 16%, transparent);
		color: var(--cw-tone-info-text);
	}

	.cw-ab__layer-icon--ground {
		background: color-mix(in srgb, var(--cw-ab-earth) 16%, transparent);
		color: var(--cw-ab-earth);
	}

	/* Light strip */
	/* The top padding clears the "Sky level" label on the edge above. */
	.cw-ab__light {
		display: grid;
		grid-template-columns: 10.5rem minmax(0, 1fr);
		align-items: center;
		padding: 1rem 0 0.625rem;
	}

	.cw-ab--tinted .cw-ab__light {
		background: color-mix(in srgb, var(--cw-ab-sun) 9%, transparent);
	}

	.cw-ab__light-title {
		display: flex;
		align-items: center;
		gap: var(--cw-space-2);
		margin: 0;
		padding: 0 1.25rem;
		color: var(--cw-text-primary);
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-semibold);
		line-height: var(--cw-leading-tight);
	}

	.cw-ab__light-now {
		display: none;
		align-items: baseline;
		gap: 0.1875rem;
		margin-left: auto;
		font-variant-numeric: tabular-nums;
	}

	.cw-ab__light-now strong {
		font-size: var(--cw-text-xl);
		font-weight: var(--cw-font-semibold);
		line-height: 1.1;
	}

	.cw-ab__light-unit {
		color: var(--cw-ab-muted);
		font-size: var(--cw-text-xs);
		font-weight: var(--cw-font-normal);
	}

	.cw-ab__light-values {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--cw-space-1) var(--cw-space-8);
		margin: 0;
		padding: 0 1.25rem;
		color: var(--cw-ab-muted);
		font-size: var(--cw-text-xs);
		line-height: 1.25rem;
		font-variant-numeric: tabular-nums;
	}

	.cw-ab__light-item {
		display: flex;
		align-items: baseline;
		gap: 0.375rem;
	}

	.cw-ab__light-item dd {
		margin: 0;
	}

	.cw-ab__light-item strong {
		color: var(--cw-text-primary);
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-semibold);
	}

	/* Air and ground layers */
	.cw-ab__layer {
		display: grid;
		grid-template-columns: 10.5rem minmax(0, 1fr);
		padding: var(--cw-space-4) 0;
	}

	.cw-ab--tinted .cw-ab__layer--air {
		background: color-mix(in srgb, var(--cw-ab-sky) 7%, transparent);
	}

	.cw-ab--tinted .cw-ab__layer--ground {
		background: color-mix(in srgb, var(--cw-ab-earth) 8%, transparent);
	}

	.cw-ab__layer-label {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.375rem;
		padding: 0 1.25rem;
	}

	/* Clears the level label sitting on the line above. */
	.cw-ab__layer .cw-ab__layer-label {
		padding-top: var(--cw-space-2);
	}

	.cw-ab__layer-title {
		margin: 0;
		color: var(--cw-text-primary);
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-semibold);
		line-height: var(--cw-leading-tight);
	}

	/* A level line between two layers, labelled like a surveyor's mark. */
	.cw-ab__level {
		position: relative;
		height: 0;
		border-top: 2px solid var(--cw-ab-level-color);
	}

	.cw-ab__level--sky {
		--cw-ab-level-color: var(--cw-ab-sun);
	}

	.cw-ab__level--air {
		--cw-ab-level-color: var(--cw-ab-sky);
	}

	.cw-ab__level--ground {
		--cw-ab-level-color: var(--cw-ab-earth);
	}

	/* The first level is drawn by the panel's own top border; only its label shows. */
	.cw-ab__level:first-child {
		position: absolute;
		top: -2px;
		right: 0;
		left: 0;
		z-index: 1;
		border-top-color: transparent;
	}

	.cw-ab__level span {
		position: absolute;
		top: -0.6875rem;
		left: 1.25rem;
		padding: 0.125rem 0.5rem;
		border: 1px solid var(--cw-ab-level-color);
		border-radius: var(--cw-radius-full);
		background: var(--cw-ab-surface);
		color: var(--cw-ab-muted);
		font-size: 0.6875rem;
		font-weight: var(--cw-font-semibold);
		line-height: 0.875rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		white-space: nowrap;
	}

	/* ── Readings ───────────────────────────────────────── */
	.cw-ab__metrics {
		display: grid;
		grid-template-columns: repeat(var(--cw-ab-columns, 3), minmax(0, 1fr));
		min-width: 0;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.cw-ab__metric {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'head' 'value' 'bar' 'foot';
		/* Readings in a row share its height; extra space (a day / night row on
		   one of them) stays below the others instead of spreading their rows. */
		align-content: start;
		row-gap: var(--cw-space-2);
		min-width: 0;
		padding: 0 1.25rem;
	}

	.cw-ab__metric + .cw-ab__metric {
		border-left: 1px solid var(--cw-ab-divider);
	}

	.cw-ab__metric-head {
		grid-area: head;
		display: flex;
		align-items: center;
		gap: var(--cw-space-2);
		min-width: 0;
		min-height: 1.375rem;
	}

	.cw-ab__metric-icon {
		display: inline-flex;
		flex: none;
		color: var(--cw-ab-color);
	}

	.cw-ab__metric-label {
		min-width: 0;
		overflow: hidden;
		color: var(--cw-text-secondary);
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-medium);
		line-height: var(--cw-leading-tight);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.cw-ab__metric-status {
		display: inline-flex;
		flex: none;
		margin-left: auto;
	}

	.cw-ab__metric-value {
		grid-area: value;
		display: flex;
		align-items: baseline;
		gap: 0.25rem;
		margin: 0;
	}

	.cw-ab__metric-number {
		color: var(--cw-text-primary);
		font-size: var(--cw-text-3xl);
		font-weight: var(--cw-font-semibold);
		line-height: 1.1;
		letter-spacing: -0.01em;
		font-variant-numeric: tabular-nums;
	}

	.cw-ab__metric-unit {
		color: var(--cw-ab-muted);
		font-size: var(--cw-text-sm);
	}

	.cw-ab__bar {
		grid-area: bar;
		position: relative;
		height: 1.25rem;
	}

	/* Each part sits in a CwTooltip wrapper sized as its hover target (wider than
	   the thin average tick); the visible mark is drawn inside it. */
	.cw-ab__bar :global(.cw-ab__part) {
		position: absolute;
		top: 0;
		display: block;
		height: 100%;
	}

	.cw-ab__bar :global(.cw-ab__part--band) {
		left: var(--cw-ab-band-left);
		width: var(--cw-ab-band-width);
	}

	/* Shorter than the bar, so the band's edges above and below stay hoverable. */
	.cw-ab__bar :global(.cw-ab__part--span) {
		top: 4px;
		left: var(--cw-ab-span-left);
		width: var(--cw-ab-span-width);
		min-width: 6px;
		height: 12px;
	}

	.cw-ab__bar :global(.cw-ab__part--avg) {
		left: var(--cw-ab-avg);
		width: 12px;
		margin-left: -6px;
	}

	.cw-ab__bar :global(.cw-ab__part--now) {
		left: var(--cw-ab-now);
		width: 20px;
		margin-left: -10px;
	}

	.cw-ab__bar span {
		position: absolute;
		box-sizing: border-box;
	}

	.cw-ab__bar-band {
		inset: 2px 0;
		border: 1px dashed var(--cw-ab-target-border);
		border-radius: var(--cw-radius-sm);
		background: var(--cw-ab-target-bg);
	}

	.cw-ab__bar-track {
		top: 7px;
		right: 0;
		left: 0;
		height: 6px;
		border-radius: var(--cw-radius-full);
		background: var(--cw-bg-subtle);
		pointer-events: none;
	}

	.cw-ab__bar-span {
		inset: 3px 0;
		border-radius: var(--cw-radius-full);
		background: color-mix(in srgb, var(--cw-ab-color) 60%, transparent);
	}

	.cw-ab__bar-avg {
		top: 3px;
		left: 50%;
		width: 2px;
		height: 14px;
		margin-left: -1px;
		border-radius: 1px;
		background: var(--cw-text-secondary);
	}

	.cw-ab__bar-now {
		top: 4px;
		left: 50%;
		width: 12px;
		height: 12px;
		margin-left: -6px;
		border: 2px solid var(--cw-ab-surface);
		border-radius: var(--cw-radius-full);
		background: var(--cw-text-primary);
		box-shadow: 0 0 0 1px var(--cw-text-primary);
	}

	.cw-ab__metric-foot {
		grid-area: foot;
		display: grid;
		gap: var(--cw-space-2);
		min-width: 0;
	}

	.cw-ab__stats {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 var(--cw-space-2);
		margin: 0;
		color: var(--cw-ab-muted);
		font-size: var(--cw-text-xs);
		line-height: 1rem;
		font-variant-numeric: tabular-nums;
	}

	.cw-ab__stats div {
		display: flex;
		gap: 0.25rem;
	}

	.cw-ab__stats dd {
		margin: 0;
		color: var(--cw-text-secondary);
		font-weight: var(--cw-font-semibold);
	}

	.cw-ab__target {
		margin: 0;
		color: var(--cw-ab-muted);
		font-size: var(--cw-text-xs);
		line-height: 1rem;
	}

	/* A past day's day / night averages (a sun half and a moon half) and their
	   difference, kept together; they drop under the heading when the cell is
	   too narrow for one line. */
	.cw-ab__dn {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.375rem var(--cw-space-3);
		margin: 0;
		padding-top: var(--cw-space-2);
		border-top: 1px solid var(--cw-ab-divider);
		color: var(--cw-ab-muted);
		font-size: var(--cw-text-xs);
		line-height: 1rem;
		font-variant-numeric: tabular-nums;
	}

	.cw-ab__dn-period {
		font-weight: var(--cw-font-medium);
	}

	.cw-ab__dn-values {
		display: flex;
		align-items: center;
		gap: var(--cw-space-3);
	}

	/* Two fills with a 2px surface gap between them. */
	.cw-ab__dn-pill {
		display: inline-flex;
		flex: none;
		gap: 2px;
	}

	.cw-ab__dn :global(.cw-ab__dn-part) {
		align-items: center;
		gap: 0.25rem;
		padding: 0.1875rem 0.5rem;
		color: var(--cw-text-primary);
		font-weight: var(--cw-font-semibold);
		white-space: nowrap;
	}

	.cw-ab__dn :global(.cw-ab__dn-part--day) {
		--cw-ab-dn-tone: var(--cw-ab-sun);
		padding-left: 0.4375rem;
		border-radius: var(--cw-radius-full) 0 0 var(--cw-radius-full);
		background: color-mix(in srgb, var(--cw-ab-sun) 16%, transparent);
	}

	.cw-ab__dn :global(.cw-ab__dn-part--night) {
		--cw-ab-dn-tone: var(--cw-ab-night);
		padding-right: 0.5625rem;
		border-radius: 0 var(--cw-radius-full) var(--cw-radius-full) 0;
		background: color-mix(in srgb, var(--cw-ab-night) 16%, transparent);
	}

	.cw-ab__dn-icon {
		display: inline-flex;
		color: var(--cw-ab-dn-tone);
	}

	.cw-ab__dn :global(.cw-ab__dn-diff) {
		align-items: baseline;
		gap: 0.25rem;
		white-space: nowrap;
	}

	.cw-ab__dn-difference {
		color: var(--cw-text-primary);
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-semibold);
	}

	/* ── Loading ────────────────────────────────────────── */
	.cw-ab__skeleton {
		display: grid;
		gap: var(--cw-space-3);
	}

	.cw-ab__skeleton span {
		display: block;
		height: 6rem;
		border-radius: var(--cw-radius-lg);
		background: linear-gradient(
			90deg,
			var(--cw-bg-muted) 0%,
			var(--cw-bg-subtle) 50%,
			var(--cw-bg-muted) 100%
		);
		background-size: 200% 100%;
		animation: cw-ab-shimmer 1.4s ease-in-out infinite;
	}

	@keyframes cw-ab-shimmer {
		from {
			background-position: 100% 0;
		}
		to {
			background-position: -100% 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cw-ab__skeleton span {
			animation: none;
		}
	}

	/* ── Tablet width: layer names above the readings ───── */
	@container (max-width: 56rem) {
		.cw-ab__light {
			display: flex;
			flex-wrap: wrap;
			gap: var(--cw-space-1) var(--cw-space-6);
			padding: 1rem var(--cw-space-4) 0.625rem;
		}

		.cw-ab__light-title,
		.cw-ab__light-values {
			padding: 0;
		}

		.cw-ab__light-values {
			gap: var(--cw-space-1) var(--cw-space-5);
		}

		.cw-ab__layer {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--cw-space-3);
			padding: 0.875rem 0 var(--cw-space-4);
		}

		.cw-ab__layer .cw-ab__layer-label {
			flex-direction: row;
			align-items: center;
			gap: var(--cw-space-2);
			padding: 0 var(--cw-space-4);
		}

		.cw-ab__layer-icon--air,
		.cw-ab__layer-icon--ground {
			width: 1.75rem;
			height: 1.75rem;
		}

		.cw-ab__level span {
			right: var(--cw-space-4);
			left: auto;
		}

		.cw-ab__metric {
			padding: 0 var(--cw-space-4);
		}

		.cw-ab__metric-label {
			font-size: 0.8125rem;
		}

		.cw-ab__metric-number {
			font-size: var(--cw-text-2xl);
		}
	}

	/* ── Phone width: one row per reading ───────────────── */
	@container (max-width: 40rem) {
		.cw-ab__light {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			gap: var(--cw-space-1);
			padding: 1rem 0.875rem 0.625rem;
		}

		.cw-ab__light-now {
			display: inline-flex;
		}

		.cw-ab__light-item--now {
			display: none;
		}

		.cw-ab__light-values {
			gap: 0.125rem 0.875rem;
			line-height: 1.125rem;
		}

		.cw-ab__light-values strong {
			color: var(--cw-text-secondary);
			font-size: var(--cw-text-xs);
		}

		.cw-ab__layer {
			row-gap: var(--cw-space-1);
			padding: var(--cw-space-3) 0.875rem 0.375rem;
		}

		.cw-ab__layer .cw-ab__layer-label {
			padding: 0 0 var(--cw-space-1);
		}

		.cw-ab__level span {
			right: 0.875rem;
		}

		.cw-ab__metrics {
			grid-template-columns: minmax(0, 1fr);
		}

		.cw-ab__metric {
			grid-template-columns: minmax(0, 1fr) auto;
			grid-template-areas: 'head value' 'bar bar' 'foot foot';
			column-gap: var(--cw-space-2);
			row-gap: 0.375rem;
			padding: 0.625rem 0;
		}

		.cw-ab__metric + .cw-ab__metric {
			border-top: 1px solid var(--cw-ab-divider);
			border-left: 0;
		}

		.cw-ab__metric-label {
			font-size: var(--cw-text-sm);
		}

		.cw-ab__metric-status {
			margin-left: 0;
		}

		.cw-ab__metric-value {
			align-self: center;
			gap: 0.1875rem;
		}

		.cw-ab__metric-number {
			font-size: var(--cw-text-xl);
		}

		.cw-ab__metric-unit {
			font-size: var(--cw-text-xs);
		}

		.cw-ab__metric-foot {
			display: flex;
			flex-wrap: wrap;
			justify-content: space-between;
			gap: 0.125rem var(--cw-space-3);
		}

		.cw-ab__stats {
			justify-content: flex-start;
			gap: 0 0.625rem;
		}

		.cw-ab__dn {
			flex: 1 0 100%;
			margin-top: 0.125rem;
			padding-top: 0.375rem;
			border-top-style: dashed;
		}
	}
</style>
