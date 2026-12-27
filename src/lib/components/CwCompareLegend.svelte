<!-- Internal: the legend of the compare charts. -->
<script lang="ts" module>
	export interface CwCompareLegendItem {
		kind: 'line' | 'area' | 'band' | 'gap';
		side?: 1 | 2;
		text: string;
	}
</script>

<script lang="ts">
	let { items, label }: { items: CwCompareLegendItem[]; label: string } = $props();
</script>

<ul aria-label={label}>
	{#each items as item (`${item.kind}${item.side}`)}
		<li class={item.side ? `side-${item.side}` : undefined}>
			<span class="key key--{item.kind}" aria-hidden="true"></span>{item.text}
		</li>
	{/each}
</ul>

<style>
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 0.8125rem;
		font-weight: var(--cw-font-normal);
		color: var(--cw-text-muted);
	}

	li {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
	}

	.side-1 {
		--_side: var(--cw-compare-1, var(--cw-chart-cat-1));
	}

	.side-2 {
		--_side: var(--cw-compare-2, var(--cw-chart-cat-2));
	}

	.key {
		flex: none;
		width: 1rem;
		height: 0.625rem;
		border-radius: 2px;
	}

	.key--line {
		height: 3px;
		background-color: var(--_side);
	}

	.key--area {
		background-color: color-mix(in srgb, var(--_side) 22%, transparent);
	}

	.key--band {
		background-color: var(--cw-tone-success-bg-subtle);
	}

	.key--gap {
		height: 0;
		border-top: 2px dotted var(--cw-text-muted);
		border-radius: 0;
	}
</style>
