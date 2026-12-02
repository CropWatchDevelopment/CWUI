<script lang="ts">
	import { CwCard, CwInput, CwSegmentedControl } from '$lib/index.js';
	import DemoCodeExample from '../_components/DemoCodeExample.svelte';

	let unit = $state<'C' | 'F'>('C');
	let range = $state('24h');
	let view = $state('table');
	let size = $state<'sm' | 'md' | 'lg'>('md');
	let phoneRange = $state('7d');
	let celsius = $state('30');
	const shown = $derived(
		unit === 'C' ? celsius : String(Math.round(((Number(celsius) * 9) / 5 + 32) * 10) / 10)
	);

	const example = `<script lang="ts">
\timport { CwInput, CwSegmentedControl } from '@cropwatchdevelopment/cwui';

\tlet unit = $state<'C' | 'F'>('C');
<\/script>

<CwSegmentedControl
\tlabel="Unit"
\toptions={[
\t\t{ label: '°C', value: 'C', ariaLabel: 'Celsius' },
\t\t{ label: '°F', value: 'F', ariaLabel: 'Fahrenheit' }
\t]}
\tbind:value={unit}
/>

<!-- Phones: full width, equal columns -->
<CwSegmentedControl label="Period" size="lg" fill options={periods} bind:value={period} />

<!-- Inside a field: inset, no border of its own -->
<CwInput label="Alert value" type="numeric">
\t{#snippet rightSlot()}
\t\t<CwSegmentedControl inset size="sm" label="Unit" options={units} bind:value={unit} />
\t{/snippet}
</CwInput>`;
</script>

<h2>CwSegmentedControl</h2>
<p class="demo-desc">
	A short row of buttons that picks one of a few options. Each option is a toggle button in a group
	named by <code>label</code>. CwRuleCondition and CwAlertLevels use it for their °C / °F switch.
</p>

<section class="demo-section">
	<h3>On its own</h3>
	<CwCard>
		<div class="demo-row">
			<CwSegmentedControl
				label="Unit"
				options={[
					{ label: '°C', value: 'C', ariaLabel: 'Celsius' },
					{ label: '°F', value: 'F', ariaLabel: 'Fahrenheit' }
				]}
				bind:value={unit}
			/>
			<CwSegmentedControl
				label="Period"
				options={[
					{ label: '24 h', value: '24h' },
					{ label: '7 days', value: '7d' },
					{ label: '30 days', value: '30d' },
					{ label: 'Year', value: 'year', disabled: true }
				]}
				bind:value={range}
			/>
			<CwSegmentedControl
				label="View"
				options={[
					{ label: 'Table', value: 'table' },
					{ label: 'Cards', value: 'cards' }
				]}
				bind:value={view}
				disabled
			/>
		</div>
	</CwCard>
	<div class="demo-output">
		<h3>Bound values</h3>
		<pre>{JSON.stringify({ unit, range, view })}</pre>
	</div>
</section>

<section class="demo-section">
	<h3>Sizes and full width</h3>
	<p class="demo-hint">
		<code>size</code> gives the same height as a CwButton or CwInput of that size: 2rem, 2.5rem or 3rem.
		<code>fill</code> spreads the options in equal columns, for phones.
	</p>
	<CwCard>
		<div class="demo-sizes">
			{#each ['sm', 'md', 'lg'] as const as each (each)}
				<CwSegmentedControl
					label="Size {each}"
					size={each}
					options={[
						{ label: 'sm', value: 'sm' },
						{ label: 'md', value: 'md' },
						{ label: 'lg', value: 'lg' }
					]}
					bind:value={size}
				/>
			{/each}
			<div class="demo-phone">
				<CwSegmentedControl
					label="Period"
					size="lg"
					fill
					options={[
						{ label: '24 h', value: '24h' },
						{ label: '7 days', value: '7d' },
						{ label: '30 days', value: '30d' }
					]}
					bind:value={phoneRange}
				/>
			</div>
		</div>
	</CwCard>
</section>

<section class="demo-section">
	<h3>Inside a field</h3>
	<p class="demo-hint">
		With <code>inset</code> and <code>size="sm"</code> it sits in a CwInput's <code>rightSlot</code> without a
		border of its own.
	</p>
	<div class="demo-field">
		<CwInput
			label="Alert value"
			type="numeric"
			value={shown}
			oninput={(event) => {
				const typed = Number((event.target as HTMLInputElement).value);
				celsius = String(unit === 'C' ? typed : Math.round((((typed - 32) * 5) / 9) * 10) / 10);
			}}
		>
			{#snippet rightSlot()}
				<CwSegmentedControl
					inset
					size="sm"
					label="Unit"
					options={[
						{ label: '°C', value: 'C', ariaLabel: 'Celsius' },
						{ label: '°F', value: 'F', ariaLabel: 'Fahrenheit' }
					]}
					bind:value={unit}
				/>
			{/snippet}
		</CwInput>
	</div>
	<DemoCodeExample code={example} title="CwSegmentedControl example" />
</section>

<style>
	.demo-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--cw-space-4);
	}

	.demo-sizes {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--cw-space-3);
	}

	.demo-phone {
		width: min(100%, 22rem);
	}

	.demo-field {
		max-width: 22rem;
	}

	/* The switch is wider than the room CwInput keeps for its right side. */
	.demo-field :global(.cw-input__field) {
		padding-right: 8.75rem;
	}
</style>
