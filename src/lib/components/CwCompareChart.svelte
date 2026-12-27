<!-- Internal: the two lines of CwCompareDays and CwCompareHours, with a crosshair and a tooltip. -->
<script lang="ts">
	import {
		cwCompareAreas,
		cwCompareRuns,
		cwCompareTextWidth,
		type CwCompareScale
	} from './cwCompare.js';

	type Values = readonly (number | null)[];

	interface Props {
		label: string;
		series: readonly [Values, Values];
		/** Names of the two lines at a position, for the tooltip. */
		names: (index: number) => readonly [string, string];
		/** Title of the tooltip at a position. */
		title: (index: number) => string;
		format: (value: number | null) => string;
		scale: CwCompareScale;
		formatTick: (value: number) => string;
		/** A green band behind the lines. */
		band?: { min: number | null; max: number | null };
		/** Marks under the chart. */
		marks?: { at: number; label: string }[];
		height: number;
		/** Tints the area between the lines in the colour of the higher one. */
		shade?: boolean;
		/** Names at the ends of the lines. */
		ends?: readonly [string, string];
		/** The position pointed at. Bindable, so charts under each other share it. */
		active?: number | null;
	}

	let {
		label,
		series,
		names,
		title,
		format,
		scale,
		formatTick,
		band,
		marks,
		height,
		shade = false,
		ends,
		active = $bindable(null)
	}: Props = $props();

	const TOP = 8;
	const LEFT = 30;
	const AXIS = 20;
	/** Until the first measurement, and when rendered on the server. */
	const DEFAULT_WIDTH = 520;
	let measured = $state(DEFAULT_WIDTH);
	const width = $derived(measured || DEFAULT_WIDTH);
	let pointed = $state(false);

	const count = $derived(Math.max(series[0].length, series[1].length));
	const endWidth = $derived(
		ends ? Math.min(width * 0.3, Math.max(...ends.map(cwCompareTextWidth)) + 14) : 0
	);
	const right = $derived(Math.max(LEFT + 20, width - 8 - endWidth));
	const inset = $derived(ends || shade ? 0 : 6);
	const x = $derived(
		(index: number) =>
			LEFT + inset + (count > 1 ? ((right - LEFT - 2 * inset) * index) / (count - 1) : 0)
	);
	const y = $derived(
		(value: number) =>
			TOP + ((height - 2 * TOP) * (scale.max - value)) / (scale.max - scale.min || 1)
	);
	const clampY = $derived((value: number) => Math.min(height - TOP, Math.max(TOP, y(value))));

	const lines = $derived(
		([1, 0] as const).map((side) => {
			const values = series[side];
			const runs = cwCompareRuns(values);
			const at = (index: number) => ({ x: x(index), y: y(values[index]!) });
			const last = runs.at(-1)?.at(-1);
			return {
				side,
				paths: runs
					.filter((run) => run.length > 1)
					.map((run) => 'M' + run.map((i) => `${at(i).x.toFixed(1)},${at(i).y.toFixed(1)}`).join('L')),
				gaps: runs.slice(1).map((run, i) => ({ from: at(runs[i].at(-1)!), to: at(run[0]) })),
				dots: [
					...new Set([
						...runs.filter((run) => run.length === 1).map((run) => run[0]),
						...(last === undefined ? [] : [last])
					])
				].map(at),
				end: last === undefined ? null : at(last)
			};
		})
	);

	/** The names at the ends, moved apart when the lines end close together. */
	const endLabels = $derived.by(() => {
		if (!ends) return [];
		const found = lines
			.flatMap(({ side, end }) => (end ? [{ side, y: end.y, text: ends[side] }] : []))
			.sort((a, b) => a.y - b.y);
		if (found.length === 2 && found[1].y - found[0].y < 16) {
			const middle = Math.max(TOP + 8, (found[0].y + found[1].y) / 2);
			found[0].y = middle - 8;
			found[1].y = middle + 8;
		}
		return found;
	});

	function point(event: PointerEvent) {
		const box = (event.currentTarget as Element).getBoundingClientRect();
		const position = ((event.clientX - box.left) * width) / (box.width || width);
		const step = (right - LEFT - 2 * inset) / Math.max(1, count - 1);
		active = Math.min(count - 1, Math.max(0, Math.round((position - LEFT - inset) / step)));
		pointed = true;
	}

	function leave() {
		active = null;
		pointed = false;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') return leave();
		const from = active ?? -1;
		const next =
			event.key === 'ArrowRight'
				? Math.min(count - 1, from + 1)
				: event.key === 'ArrowLeft'
					? Math.max(0, from - 1)
					: event.key === 'Home'
						? 0
						: event.key === 'End'
							? count - 1
							: null;
		if (next === null) return;
		event.preventDefault();
		active = next;
		pointed = true;
	}
</script>

<div class="cw-compare-chart" bind:clientWidth={measured}>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<svg
		role="img"
		aria-label={label}
		tabindex="0"
		viewBox="0 0 {width} {height + (marks ? AXIS : 0)}"
		height={height + (marks ? AXIS : 0)}
		onpointermove={point}
		onpointerdown={point}
		onpointerleave={leave}
		onkeydown={handleKeydown}
		onblur={leave}
	>
		{#if band && (band.min !== null || band.max !== null)}
			{@const top = clampY(band.max ?? scale.max)}
			<rect
				class="cw-compare-chart__band"
				x={LEFT}
				y={top}
				width={right - LEFT}
				height={Math.max(0, clampY(band.min ?? scale.min) - top)}
			/>
		{/if}
		{#each scale.ticks as tick (tick)}
			<line class="cw-compare-chart__grid" x1={LEFT} x2={right} y1={y(tick)} y2={y(tick)} />
			<text x={LEFT - 6} y={y(tick) + 4} text-anchor="end">{formatTick(tick)}</text>
		{/each}
		{#if shade}
			{#each cwCompareAreas(series[0], series[1], x, y) as area, i (i)}
				<polygon
					class="cw-compare-chart__area cw-compare-chart__side--{area.higher + 1}"
					points={area.points.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ')}
				/>
			{/each}
		{/if}
		{#if active !== null && active < count}
			<line
				class="cw-compare-chart__crosshair"
				x1={x(active)}
				x2={x(active)}
				y1={TOP}
				y2={height - TOP}
			/>
		{/if}
		{#each lines as line (line.side)}
			<g class="cw-compare-chart__side--{line.side + 1}">
				{#each line.gaps as gap, i (i)}
					<line
						class="cw-compare-chart__gap"
						x1={gap.from.x}
						y1={gap.from.y}
						x2={gap.to.x}
						y2={gap.to.y}
					/>
				{/each}
				{#each line.paths as d, i (i)}
					<path class="cw-compare-chart__line" {d} />
				{/each}
				{#each line.dots as dot, i (i)}
					<circle class="cw-compare-chart__dot" cx={dot.x} cy={dot.y} r="4" />
				{/each}
				{#if active !== null && typeof series[line.side][active] === 'number'}
					<circle
						class="cw-compare-chart__dot"
						cx={x(active)}
						cy={y(series[line.side][active]!)}
						r="5"
					/>
				{/if}
			</g>
		{/each}
		{#each endLabels as end (end.side)}
			<foreignObject x={right + 9} y={end.y - 9} width={Math.max(0, endWidth - 1)} height="18">
				<div class="cw-compare-chart__end">{end.text}</div>
			</foreignObject>
		{/each}
		{#each marks ?? [] as mark, i (mark.at)}
			<text
				x={x(mark.at)}
				y={height + 14}
				text-anchor={i === 0 && x(mark.at) < LEFT + 20 ? 'start' : 'middle'}>{mark.label}</text
			>
		{/each}
	</svg>
	{#if pointed && active !== null}
		<div
			class="cw-compare-chart__tip"
			class:cw-compare-chart__tip--left={x(active) > width / 2}
			style:left="{x(active)}px"
			role="status"
		>
			<strong>{title(active)}</strong>
			{#each names(active) as name, side (side)}
				<span class="cw-compare-chart__side--{side + 1}">
					<i aria-hidden="true"></i>{name}<b>{format(series[side][active] ?? null)}</b>
				</span>
			{/each}
		</div>
	{/if}
</div>

<style>
	.cw-compare-chart {
		position: relative;
		min-width: 0;
		width: 100%;
	}

	svg {
		display: block;
		width: 100%;
		touch-action: pan-y;
	}

	svg:focus-visible {
		outline: var(--cw-focus-ring-width) solid var(--cw-focus-ring-color);
		outline-offset: 2px;
		border-radius: var(--cw-radius-sm);
	}

	text {
		font-family: var(--cw-font-family);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
		fill: var(--cw-text-muted);
	}

	.cw-compare-chart__side--1 {
		--_side: var(--cw-compare-1, var(--cw-chart-cat-1));
	}

	.cw-compare-chart__side--2 {
		--_side: var(--cw-compare-2, var(--cw-chart-cat-2));
	}

	.cw-compare-chart__band {
		fill: var(--cw-tone-success-bg-subtle);
	}

	.cw-compare-chart__grid {
		stroke: var(--cw-border-muted);
		opacity: 0.6;
	}

	.cw-compare-chart__crosshair {
		stroke: var(--cw-border-strong);
	}

	.cw-compare-chart__area {
		fill: var(--_side);
		opacity: 0.22;
	}

	.cw-compare-chart__line {
		fill: none;
		stroke: var(--_side);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.cw-compare-chart__gap {
		stroke: var(--_side);
		stroke-width: 1.5;
		stroke-dasharray: 1 5;
		stroke-linecap: round;
	}

	.cw-compare-chart__dot {
		fill: var(--_side);
		stroke: var(--cw-bg-surface);
		stroke-width: 2;
	}

	.cw-compare-chart__end {
		overflow: hidden;
		font-family: var(--cw-font-family);
		font-size: 12px;
		font-weight: var(--cw-font-bold);
		line-height: 18px;
		color: var(--cw-text-primary);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.cw-compare-chart__tip {
		position: absolute;
		z-index: 2;
		bottom: calc(100% - 0.5rem);
		display: grid;
		gap: 0.125rem;
		margin-left: 0.5rem;
		padding: 0.5rem 0.75rem;
		font-size: var(--cw-text-xs);
		color: var(--cw-text-secondary);
		white-space: nowrap;
		background-color: var(--cw-bg-surface-elevated);
		border: 1px solid var(--cw-border-default);
		border-radius: var(--cw-radius-md);
		box-shadow: var(--cw-shadow-md);
		pointer-events: none;
	}

	.cw-compare-chart__tip--left {
		margin-left: -0.5rem;
		transform: translateX(-100%);
	}

	.cw-compare-chart__tip > span {
		display: flex;
		align-items: center;
		gap: 0.375rem;
	}

	.cw-compare-chart__tip i {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background-color: var(--_side);
	}

	.cw-compare-chart__tip b {
		margin-left: auto;
		padding-left: 0.75rem;
		font-variant-numeric: tabular-nums;
		color: var(--cw-text-primary);
	}
</style>
