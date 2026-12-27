<!--
	@component
	Two sensors or two periods in one table: the name of each measurement on the
	left, the two values big and next to each other on the right, then the
	difference with an arrow up, an arrow down or an equals sign. The difference is
	the second side compared with the first. On a narrow screen the units move from
	the numbers to under the names.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type {
		CwCompareDifferenceKind,
		CwComparePair,
		CwCompareSide
	} from './cwCompare.js';

	export interface CwCompareRow {
		id: string;
		label: string;
		values: CwComparePair;
		/** After the numbers, such as "°C". */
		unit?: string;
		/** Always under the name: a long unit ("mol/m²") or an explanation. */
		note?: string;
		/** Decimals. Default 1. */
		digits?: number;
		/** Default `absolute`. */
		difference?: CwCompareDifferenceKind;
		/** Unit of an absolute difference, when it is not `unit`: "pts" for percentages. */
		differenceUnit?: string;
		/** Differences smaller than this count as the same. Default 0. */
		same?: number;
	}

	export interface CwCompareGroup {
		id: string;
		title?: string;
		icon?: Snippet;
		rows: CwCompareRow[];
	}
</script>

<script lang="ts">
	import {
		cwCompareDifference,
		formatCompareValue,
		formatCwCompareDifference
	} from './cwCompare.js';
	import { cwCompareText, type CwCompareLabels } from './cwCompareText.js';

	interface Props {
		sides: readonly [CwCompareSide, CwCompareSide];
		groups: CwCompareGroup[];
		/** Name of the table for screen readers. */
		label: string;
		/** BCP 47 locale of the numbers and the built-in text. */
		locale?: string;
		labels?: Partial<CwCompareLabels>;
		id?: string;
		class?: string;
	}

	let { sides, groups, label, locale, labels, id, class: className = '' }: Props = $props();

	const text = $derived(cwCompareText(locale, labels));
	const MARKS = {
		up: 'M8 12V4.5M4.75 7.75 8 4.5l3.25 3.25',
		down: 'M8 4v7.5M4.75 8.25 8 11.5l3.25-3.25',
		same: 'M4.75 6.5h6.5M4.75 9.5h6.5'
	};
	const DIRECTIONS = $derived({ up: text.higher, down: text.lower, same: text.same });
</script>

{#snippet value(row: CwCompareRow, side: 0 | 1)}
	<td class="cw-compare__value cw-compare__side--{side + 1}">
		{formatCompareValue(row.values[side], row.digits ?? 1, locale)}{#if row.unit && row.values[side] !== null}<span
				class="cw-compare__unit">&nbsp;{row.unit}</span
			>{/if}
	</td>
{/snippet}

<div {id} class="cw-compare {className}">
	<table class="cw-compare__table" aria-label={label}>
		<thead>
			<tr>
				<td class="cw-compare__corner"></td>
				{#each sides as side, i (i)}
					<th scope="col" class="cw-compare__head cw-compare__side--{i + 1}">
						{side.name}
						{#if side.detail}<span class="cw-compare__detail">{side.detail}</span>{/if}
					</th>
				{/each}
				<th scope="col" class="cw-compare__head cw-compare__head--difference">
					<span class="cw-compare__long">{text.difference}</span>
					<span class="cw-compare__short">{text.differenceShort}</span>
				</th>
			</tr>
		</thead>
		{#each groups as group (group.id)}
			<tbody>
				{#if group.title}
					<tr class="cw-compare__group">
						<th scope="rowgroup" colspan="4">
							<span class="cw-compare__group-title">
								{#if group.icon}
									<span class="cw-compare__icon" aria-hidden="true">{@render group.icon()}</span>
								{/if}
								{group.title}
							</span>
						</th>
					</tr>
				{/if}
				{#each group.rows as row (row.id)}
					{@const digits = row.digits ?? 1}
					{@const difference = cwCompareDifference(row.values, {
						digits,
						kind: row.difference,
						same: row.same
					})}
					{@const unit = row.differenceUnit ?? row.unit}
					<tr>
						<th scope="row" class="cw-compare__name">
							{row.label}
							{#if row.note}<span class="cw-compare__note">{row.note}</span>
							{:else if row.unit}<span class="cw-compare__note cw-compare__short">{row.unit}</span
								>{/if}
						</th>
						{@render value(row, 0)}
						{@render value(row, 1)}
						<td class="cw-compare__difference">
							{#if difference}
								<span class="cw-compare__change">
									<span>
										{#if difference.kind === 'percent'}{formatCwCompareDifference(
												difference.value,
												0,
												locale
											)}<span class="cw-compare__unit">&nbsp;</span>%{:else}{formatCwCompareDifference(
												difference.value,
												digits,
												locale
											)}{#if unit}<span class="cw-compare__unit">&nbsp;{unit}</span>{/if}{/if}
									</span>
									<svg
										class="cw-compare__mark cw-compare__mark--{difference.direction}"
										viewBox="0 0 16 16"
										role="img"
										aria-label={DIRECTIONS[difference.direction]}
									>
										<circle cx="8" cy="8" r="7.5" />
										<path d={MARKS[difference.direction]} />
									</svg>
								</span>
							{:else}
								—
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		{/each}
	</table>
</div>

<style>
	.cw-compare {
		--_side-1: var(--cw-compare-1, var(--cw-chart-cat-1));
		--_side-2: var(--cw-compare-2, var(--cw-chart-cat-2));
		container-type: inline-size;
		min-width: 0;
		color: var(--cw-text-primary);
		font-family: var(--cw-font-family);
	}

	.cw-compare__table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 0;
		table-layout: fixed;
		font-variant-numeric: tabular-nums;
	}

	th,
	td {
		box-sizing: border-box;
		padding: 0.5rem 0.875rem;
		text-align: right;
		vertical-align: middle;
	}

	.cw-compare__side--1 {
		--_side: var(--_side-1);
	}

	.cw-compare__side--2 {
		--_side: var(--_side-2);
	}

	.cw-compare__side--1,
	.cw-compare__side--2 {
		background-color: color-mix(in srgb, var(--_side) 13%, transparent);
	}

	.cw-compare__corner {
		padding: 0;
	}

	.cw-compare__head {
		width: 8.25rem;
		font-size: var(--cw-text-base);
		font-weight: var(--cw-font-bold);
		line-height: 1.25;
		vertical-align: top;
		overflow-wrap: anywhere;
		border-top: 4px solid var(--_side, transparent);
	}

	.cw-compare__head--difference {
		width: 10.125rem;
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-semibold);
	}

	.cw-compare__detail {
		display: block;
		margin-top: 0.125rem;
		font-size: var(--cw-text-xs);
		font-weight: var(--cw-font-medium);
		color: var(--cw-text-muted);
	}

	.cw-compare__group > th {
		padding: 1rem 0 0.625rem;
		text-align: left;
	}

	.cw-compare__group-title {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-semibold);
	}

	.cw-compare__icon {
		display: inline-flex;
		width: 1rem;
		height: 1rem;
	}

	.cw-compare__icon > :global(svg) {
		width: 100%;
		height: 100%;
	}

	/* On paper a group stays together with its title. */
	tbody {
		break-inside: avoid;
	}

	tbody > tr:not(.cw-compare__group) > * {
		border-top: 1px solid var(--cw-border-muted);
	}

	.cw-compare__name {
		padding-left: 0;
		text-align: left;
		font-size: var(--cw-text-base);
		font-weight: var(--cw-font-medium);
		line-height: 1.25;
		overflow-wrap: break-word;
	}

	.cw-compare__note {
		display: block;
		margin-top: 0.125rem;
		font-size: var(--cw-text-xs);
		font-weight: var(--cw-font-normal);
		color: var(--cw-text-muted);
	}

	.cw-compare__value {
		font-size: var(--cw-compare-value-size, 1.5rem);
		font-weight: var(--cw-font-bold);
		line-height: 1.4;
		white-space: nowrap;
	}

	.cw-compare__difference {
		font-size: var(--cw-text-xl);
		font-weight: var(--cw-font-medium);
		white-space: nowrap;
	}

	.cw-compare__change {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
	}

	.cw-compare__mark {
		flex: none;
		width: 1.375rem;
		height: 1.375rem;
	}

	.cw-compare__mark > circle {
		fill: var(--cw-text-primary);
		stroke: var(--cw-text-primary);
	}

	.cw-compare__mark > path {
		fill: none;
		stroke: var(--cw-bg-surface);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* The equals sign is the quiet one: nothing to look at. */
	.cw-compare__mark--same > circle {
		fill: transparent;
		stroke: var(--cw-border-strong);
	}

	.cw-compare__mark--same > path {
		stroke: var(--cw-text-secondary);
	}

	.cw-compare__short {
		display: none;
	}

	@container (width < 52rem) {
		.cw-compare__head {
			width: 7.75rem;
		}

		.cw-compare__head--difference {
			width: 9.5rem;
		}

		.cw-compare__value {
			font-size: var(--cw-compare-value-size, 1.375rem);
		}

		.cw-compare__difference {
			font-size: var(--cw-text-lg);
		}
	}

	@container (width < 35rem) {
		th,
		td {
			padding: 0.5rem 0.375rem;
		}

		.cw-compare__head {
			width: 3.875rem;
		}

		.cw-compare__head--difference {
			width: 5.375rem;
			padding-right: 0;
		}

		.cw-compare__detail {
			font-size: 0.6875rem;
		}

		.cw-compare__name {
			font-size: 0.9375rem;
		}

		.cw-compare__value {
			font-size: 1.0625rem;
		}

		.cw-compare__difference {
			padding-right: 0;
			font-size: 0.9375rem;
		}

		.cw-compare__change {
			gap: 0.25rem;
		}

		.cw-compare__mark {
			width: 1.125rem;
			height: 1.125rem;
		}

		.cw-compare__unit,
		.cw-compare__long {
			display: none;
		}

		.cw-compare__short {
			display: inline;
		}

		.cw-compare__note.cw-compare__short {
			display: block;
		}
	}

	@media (forced-colors: active) {
		.cw-compare__mark > circle {
			fill: Canvas;
			stroke: CanvasText;
		}

		.cw-compare__mark > path {
			stroke: CanvasText;
		}
	}
</style>
