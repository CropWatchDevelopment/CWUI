<script lang="ts">
	/**
	 * The example CwRuleCondition shows under one limit: sample readings drawn
	 * by CwLineChart with the alert line, the shaded alert zone, the reset line
	 * and the four moments that matter, explained under the chart. Internal; it
	 * gets its text already filled in.
	 */
	import type { CwLineChartAlertSeverity } from '../../types/index.js';
	import CwLineChart from '../CwLineChart.svelte';
	import { ruleExampleReadings } from '../cwRuleCondition.js';

	interface Props {
		/** Which side of the alert value alerts. */
		direction: 'below' | 'above';
		/** The alert and reset values, in the unit shown. */
		alert: number;
		reset: number;
		/** The reading's name ("Temperature") and unit ("°C", "%"). */
		readingName: string;
		unit: string;
		locale?: string;
		title: string;
		note: string;
		/** Names of the two lines ("Alert value", "Reset value"). */
		alertLine: string;
		resetLine: string;
		/** Text inside the shaded alert zone. */
		zone: string;
		/** What the chart shows, for screen readers. */
		aria: string;
		/** Tooltip heading of the alert markers ("Alert sent"). */
		alertSent: string;
		/** Screen-reader summary and keyboard hint of the chart. */
		summary: string;
		keyboardHint: string;
		/** The four numbered steps under the chart. */
		steps: { title: string; text: string }[];
	}

	let {
		direction,
		alert,
		reset,
		readingName,
		unit,
		locale,
		title,
		note,
		alertLine,
		resetLine,
		zone,
		aria,
		alertSent,
		summary,
		keyboardHint,
		steps
	}: Props = $props();

	/** Step 1 and 4 alert, step 2 changes nothing, step 3 resets. */
	const STEP_KINDS = ['alert', 'quiet', 'reset', 'alert'] as const;
	const SEVERITY: Record<(typeof STEP_KINDS)[number], CwLineChartAlertSeverity> = {
		alert: 'critical',
		quiet: 'neutral',
		reset: 'info'
	};

	// Sample readings from 6:00 today, so the tooltip shows today's date.
	const example = $derived(ruleExampleReadings(alert, reset, new Date(new Date().setHours(6, 0, 0, 0))));
	const thresholds = $derived([
		{
			id: 'alert',
			name: alertLine,
			value: alert,
			color: 'var(--cw-rule-alert, var(--cw-status-alarm))',
			zone: direction,
			zoneLabel: zone
		},
		{ id: 'reset', name: resetLine, value: reset, color: 'var(--cw-rule-reset, var(--cw-info-500))' }
	]);
	const markers = $derived(
		example.steps.map((step, index) => ({
			id: `step-${index + 1}`,
			timestamp: step.timestamp,
			value: step.value,
			label: String(index + 1),
			severity: SEVERITY[STEP_KINDS[index]],
			message: steps[index]?.title ?? ''
		}))
	);
</script>

<figure class="cw-rule-example">
	<figcaption class="cw-rule-example__caption">
		<span class="cw-rule-example__title">{title}</span>
		<span class="cw-rule-example__note">{note}</span>
	</figcaption>

	<div class="cw-rule-example__chart">
		<CwLineChart
			data={example.readings}
			{thresholds}
			alertPoints={markers}
			primaryLabel={readingName}
			primaryColor="var(--cw-text-secondary)"
			primaryUnit={unit}
			height={260}
			decimals={2}
			{locale}
			ariaLabel={aria}
			labels={{ criticalAlert: alertSent, seriesSummary: summary, keyboardHint }}
		/>
	</div>

	<ol class="cw-rule-example__steps">
		{#each steps as step, index (index)}
			<li class="cw-rule-example__step">
				<span
					class="cw-rule-example__badge cw-rule-example__badge--{STEP_KINDS[index]}"
					aria-hidden="true"
				>
					{index + 1}
				</span>
				<span class="cw-rule-example__step-text">
					<strong>{step.title}</strong>
					{step.text}
				</span>
			</li>
		{/each}
	</ol>
</figure>

<style>
	.cw-rule-example {
		--_surface: var(--cw-chart-card-bg, var(--cw-bg-surface));
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--cw-space-3);
		margin: 0;
		padding: var(--cw-space-4);
		background-color: var(--_surface);
		border: 1px solid var(--cw-chart-card-border, var(--cw-border-muted));
		border-radius: var(--cw-card-radius);
	}

	.cw-rule-example__caption {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--cw-space-1) var(--cw-space-4);
	}

	.cw-rule-example__title {
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-semibold);
		color: var(--cw-text-primary);
	}

	.cw-rule-example__note {
		font-size: var(--cw-text-xs);
		color: var(--cw-text-muted);
	}

	/* The chart sits on the example's own card. */
	.cw-rule-example__chart {
		min-width: 0;
	}

	.cw-rule-example__steps {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--cw-space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	@container (min-width: 40rem) {
		.cw-rule-example__steps {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: var(--cw-space-4);
		}
	}

	.cw-rule-example__step {
		display: flex;
		align-items: flex-start;
		gap: 0.625rem;
	}

	.cw-rule-example__badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		box-sizing: border-box;
		width: 1.375rem;
		height: 1.375rem;
		font-size: var(--cw-text-xs);
		font-weight: var(--cw-font-bold);
		border-radius: var(--cw-radius-full);
	}

	/* The same colours as the chart's markers (CwLineChart critical, info, neutral). */
	.cw-rule-example__badge--alert {
		color: var(--cw-tone-danger-solid-text);
		background-color: var(--cw-tone-danger-solid-bg);
	}

	.cw-rule-example__badge--reset {
		color: var(--cw-tone-info-solid-text);
		background-color: var(--cw-tone-info-solid-bg);
	}

	.cw-rule-example__badge--quiet {
		color: var(--cw-text-primary);
		border: 2px solid var(--cw-text-secondary);
	}

	.cw-rule-example__step-text {
		font-size: var(--cw-text-xs);
		line-height: 1.45;
		color: var(--cw-text-secondary);
	}

	.cw-rule-example__step-text strong {
		display: block;
		font-size: 0.8125rem;
		font-weight: var(--cw-font-semibold);
		color: var(--cw-text-primary);
	}
</style>
