<script lang="ts">
	import { CwButton, CwMultiSelect } from '$lib/index.js';
	import DemoCodeExample from '../_components/DemoCodeExample.svelte';

	const options = [
		{ label: 'Apple', value: 'apple' },
		{ label: 'Banana', value: 'banana' },
		{ label: 'Cherry', value: 'cherry' },
		{ label: 'Disabled Item', value: 'none', disabled: true },
		{ label: 'Dragonfruit', value: 'dragonfruit' },
		{ label: 'Elderberry', value: 'elderberry' },
		{ label: 'Fig', value: 'fig' },
		{ label: 'Grape', value: 'grape' }
	];

	// Grouped by string key
	const groupedByCategory = [
		{ label: 'Apple', value: 'apple', group: 'pome' },
		{ label: 'Pear', value: 'pear', group: 'pome' },
		{ label: 'Banana', value: 'banana', group: 'tropical' },
		{ label: 'Mango', value: 'mango', group: 'tropical' },
		{ label: 'Dragonfruit', value: 'dragonfruit', group: 'tropical' },
		{ label: 'Cherry', value: 'cherry', group: 'stone' },
		{ label: 'Peach', value: 'peach', group: 'stone' },
		{ label: 'Plum', value: 'plum', group: 'stone' },
		{ label: 'Blueberry', value: 'blueberry', group: 'berry' },
		{ label: 'Raspberry', value: 'raspberry', group: 'berry' }
	];
	const categoryGroups = [
		{ value: 'pome', label: 'Pome Fruits' },
		{ value: 'stone', label: 'Stone Fruits' },
		{ value: 'tropical', label: 'Tropical' },
		{ value: 'berry', label: 'Berries' }
	];

	// Grouped by number key
	const sensors = [
		{ label: 'Greenhouse A — Temp', value: 'gh-a-temp', group: 1 },
		{ label: 'Greenhouse A — Humidity', value: 'gh-a-hum', group: 1 },
		{ label: 'Greenhouse B — Temp', value: 'gh-b-temp', group: 2 },
		{ label: 'Greenhouse B — Soil', value: 'gh-b-soil', group: 2 },
		{ label: 'Greenhouse C — Temp', value: 'gh-c-temp', group: 3 },
		{ label: 'Unassigned probe', value: 'probe-x' }
	];
	const sensorGroups = [
		{ value: 1, label: 'Site #1' },
		{ value: 2, label: 'Site #2' },
		{ value: 3, label: 'Site #3' }
	];

	let val1 = $state<{ id: string; label: string }[]>([]);
	let val2 = $state<{ id: string; label: string }[]>([
		{ id: 'banana', label: 'Banana' },
		{ id: 'cherry', label: 'Cherry' }
	]);
	let errVal = $state<{ id: string; label: string }[]>([]);
	let prefilled = $state<{ id: string; label: string }[]>([
		{ id: 'apple', label: 'Apple' },
		{ id: 'banana', label: 'Banana' },
		{ id: 'cherry', label: 'Cherry' },
		{ id: 'dragonfruit', label: 'Dragonfruit' },
		{ id: 'elderberry', label: 'Elderberry' }
	]);
	let groupedVal = $state<{ id: string; label: string }[]>([]);
	let sensorVal = $state<{ id: string; label: string }[]>([]);
	let tallSensorVal = $state<{ id: string; label: string }[]>([]);
	let noSearchVal = $state<{ id: string; label: string }[]>([]);
	let actionVal = $state<{ id: string; label: string }[]>([{ id: 'apple', label: 'Apple' }]);
	let slotVal = $state<{ id: string; label: string }[]>([]);
	let lastAction = $state('none yet');

	const actionsExample = `<!-- Icon buttons: a label (also the tooltip), an icon and what to do. -->
<CwMultiSelect
	{options}
	label="Crops"
	bind:value={selected}
	actions={[
		{ label: 'Edit the list', icon: editIcon, onclick: () => editList() },
		{ label: 'Add a crop', icon: addIcon, onclick: () => addCrop() }
	]}
/>

<!-- Or any components: they sit just left of the arrow. -->
<CwMultiSelect {options} label="Crops" bind:value={selected}>
	{#snippet rightSlot()}
		<CwButton variant="secondary" size="sm" onclick={() => save(selected)}>Save</CwButton>
	{/snippet}
</CwMultiSelect>`;

	const multiSelectExample = `<script lang="ts">
\timport { CwMultiSelect } from '@cropwatchdevelopment/cwui';

\tconst options = [
\t\t{ label: 'Apple', value: 'apple' },
\t\t{ label: 'Banana', value: 'banana' },
\t\t{ label: 'Cherry', value: 'cherry' }
\t];

\tlet selected = $state<{ id: string; label: string }[]>([]);
<\/script>

<CwMultiSelect
\toptions={options}
\tlabel="Fruit"
\tplaceholder="Choose one or more…"
\tbind:value={selected}
/>

<!-- selected => [{ id: 'apple', label: 'Apple' }, ...] -->`;

	const groupedExample = `<script lang="ts">
\timport { CwMultiSelect } from '@cropwatchdevelopment/cwui';

\t// Each option carries a \`group\` key (string or number).
\tconst options = [
\t\t{ label: 'Apple', value: 'apple', group: 'pome' },
\t\t{ label: 'Pear', value: 'pear', group: 'pome' },
\t\t{ label: 'Cherry', value: 'cherry', group: 'stone' },
\t\t{ label: 'Peach', value: 'peach', group: 'stone' },
\t\t{ label: 'Mango', value: 'mango', group: 'tropical' }
\t];

\t// Groups define render order and the visible heading label.
\tconst groups = [
\t\t{ value: 'pome', label: 'Pome Fruits' },
\t\t{ value: 'stone', label: 'Stone Fruits' },
\t\t{ value: 'tropical', label: 'Tropical' }
\t];

\tlet selected = $state<{ id: string; label: string }[]>([]);
<\/script>

<CwMultiSelect
\t{options}
\t{groups}
\tlabel="Fruit by category"
\tbind:value={selected}
/>

<!-- Group keys can also be numbers, e.g. site IDs.
\t Options whose \`group\` key isn't in \`groups\` render ungrouped at the end. -->`;

	const searchAndHeightExample = `<script lang="ts">
\timport { CwMultiSelect } from '@cropwatchdevelopment/cwui';

\tlet selected = $state<{ id: string; label: string }[]>([]);
<\/script>

<!-- \`dropdownHeight\` overrides the listbox max-height (default 15rem).
\t The search field is on by default — typing filters by option label
\t OR group label, so typing a group name reveals every option in it. -->
<CwMultiSelect
\t{options}
\t{groups}
\tlabel="Sensors"
\tplaceholder="Pick sensors…"
\tdropdownHeight="24rem"
\tsearchPlaceholder="Filter by sensor or site…"
\tbind:value={selected}
/>

<!-- Opt out of the search field with \`searchable={false}\`. -->`;
</script>

<h2>CwMultiSelect</h2>
<p class="demo-desc">
	Same look and behavior as <code>CwDropdown</code>, but with multi-selection. The bound value is an array
	of <code>&#123; id, label &#125;</code> entries — easy to send straight to a backend or render as chips.
	Options can also be grouped by tagging each one with a <code>group</code> key (string or number) and
	passing a <code>groups</code> array that supplies each group's heading label and render order.
	A search field appears at the top of the open dropdown by default — typing filters by option label
	<em>or</em> group label (so typing a group name reveals every option in it). Set
	<code>dropdownHeight</code> to change the listbox max-height, or pass <code>searchable=&#123;false&#125;</code>
	to hide the filter.
</p>

<div class="demo-grid">
	<CwMultiSelect {options} label="Default" placeholder="Choose fruits…" bind:value={val1} />
	<CwMultiSelect {options} label="Pre-selected" bind:value={val2} />
	<CwMultiSelect
		{options}
		label="With Error"
		bind:value={errVal}
		error="Pick at least one option"
	/>
	<CwMultiSelect
		{options}
		label="Disabled"
		value={[{ id: 'cherry', label: 'Cherry' }]}
		disabled
	/>
	<CwMultiSelect
		{options}
		label="Overflow chips (maxVisibleChips=2)"
		maxVisibleChips={2}
		bind:value={prefilled}
	/>
	<CwMultiSelect
		{options}
		label="Show all selected items"
		showAllSelectedItems
		bind:value={prefilled}
	/>
	<CwMultiSelect
		{options}
		label="Not clearable"
		clearable={false}
		bind:value={prefilled}
	/>
	<CwMultiSelect
		options={groupedByCategory}
		groups={categoryGroups}
		label="Grouped by string key"
		placeholder="Pick some fruits…"
		bind:value={groupedVal}
	/>
	<CwMultiSelect
		options={sensors}
		groups={sensorGroups}
		label="Grouped by number key"
		placeholder="Pick sensors…"
		bind:value={sensorVal}
	/>
	<CwMultiSelect
		options={sensors}
		groups={sensorGroups}
		label="Taller dropdown + search (type a sensor or site)"
		placeholder="Pick sensors…"
		dropdownHeight="24rem"
		searchPlaceholder="Filter by sensor or site…"
		bind:value={tallSensorVal}
	/>
	<CwMultiSelect
		{options}
		label="Search disabled"
		searchable={false}
		bind:value={noSearchVal}
	/>
</div>

<!-- Inline SVG follows the theme's text colour; an image file would not. -->
{#snippet editIcon()}
	<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
		<path d="M11 2.5l2.5 2.5L5.5 13H3v-2.5L11 2.5z" />
	</svg>
{/snippet}

{#snippet addIcon()}
	<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
		<path d="M8 3.5v9M3.5 8h9" />
	</svg>
{/snippet}

<section class="demo-section">
	<h3>Status bar</h3>
	<p class="demo-hint">
		The same status bar as CwInput: red for <code>error</code>, green for <code>valid</code> (with
		<code>true</code> or its own message), blue for <code>info</code>. Hover the bar, or tap it on a
		phone, for the message. An error flashes the side red when it first appears.
	</p>
	<div class="demo-grid">
		<CwMultiSelect {options} label="Error" error="Pick at least one option" />
		<CwMultiSelect
			{options}
			label="Valid"
			value={[{ id: options[0].value, label: options[0].label }]}
			valid="Ready to save"
		/>
		<CwMultiSelect
			{options}
			label="Info"
			value={[
				{ id: options[1].value, label: options[1].label },
				{ id: options[2].value, label: options[2].label }
			]}
			info="Each crop gets its own targets"
		/>
	</div>
</section>

<section class="demo-section demo-section--spaced">
	<h3>Actions inside the box</h3>
	<div class="demo-grid">
		<CwMultiSelect
			{options}
			label="Crops (action buttons)"
			placeholder="Choose crops…"
			bind:value={actionVal}
			actions={[
				{ label: 'Edit the list', icon: editIcon, onclick: () => (lastAction = 'Edit the list') },
				{ label: 'Add a crop', icon: addIcon, onclick: () => (lastAction = 'Add a crop') }
			]}
		/>
		<CwMultiSelect {options} label="Crops (any components)" placeholder="Choose crops…" bind:value={slotVal}>
			{#snippet rightSlot()}
				<CwButton
					variant="secondary"
					size="sm"
					disabled={slotVal.length === 0}
					onclick={() => (lastAction = `Save ${slotVal.map((item) => item.label).join(', ')}`)}
				>
					Save
				</CwButton>
			{/snippet}
		</CwMultiSelect>
	</div>
	<p class="demo-event" aria-live="polite">Last action: {lastAction}</p>
	<p class="demo-hint">
		The actions sit just left of the arrow. Pressing one never opens the list.
	</p>
	<DemoCodeExample code={actionsExample} title="Actions and other components in the box" />
</section>

<section class="demo-section demo-section--spaced">
	<h3>Sizes, hint &amp; required</h3>
	<div class="demo-grid">
		<CwMultiSelect {options} label="Small" size="sm" placeholder="Choose fruits…" />
		<CwMultiSelect
			{options}
			label="Harvest crops"
			required
			hint="Select every crop grown in this block."
			placeholder="Choose fruits…"
		/>
		<CwMultiSelect {options} label="Large" size="lg" placeholder="Choose fruits…" />
		<CwMultiSelect
			options={[]}
			label="Empty options"
			placeholder="Nothing to pick"
			labels={{ empty: 'No crops configured for this site' }}
		/>
	</div>
</section>

<div class="demo-output">
	<h3>Bound value (Default)</h3>
	<pre>{JSON.stringify(val1, null, 2)}</pre>
</div>

<div class="demo-output">
	<h3>Bound value (Grouped — by site #)</h3>
	<pre>{JSON.stringify(sensorVal, null, 2)}</pre>
</div>

<DemoCodeExample code={multiSelectExample} title="CwMultiSelect example" />

<DemoCodeExample code={groupedExample} title="Grouped options example" />

<DemoCodeExample
	code={searchAndHeightExample}
	title="Search + dropdownHeight example"
/>

<style>
	.demo-section--spaced {
		margin-top: var(--cw-space-8);
	}

	.demo-output {
		margin-top: var(--cw-space-4);
		padding: var(--cw-space-3);
		background: var(--cw-bg-elevated);
		border: 1px solid var(--cw-border-muted);
		border-radius: var(--cw-radius-md);
	}

	.demo-output h3 {
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-semibold);
		color: var(--cw-text-secondary);
		margin: 0 0 var(--cw-space-2) 0;
	}

	.demo-output pre {
		margin: 0;
		font-family: var(--cw-font-mono);
		font-size: var(--cw-text-xs);
		color: var(--cw-text-primary);
	}
</style>
