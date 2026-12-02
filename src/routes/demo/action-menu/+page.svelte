<script lang="ts">
	import { CwActionMenu, CwButton } from '$lib/index.js';
	import type { CwActionMenuItem } from '$lib/index.js';
	import DemoCodeExample from '../_components/DemoCodeExample.svelte';

	// A one-colour icon as a data URL; the menu paints it in the item's text colour.
	const trashSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"><path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360Z"/></svg>`;
	const trashIcon = `data:image/svg+xml,${encodeURIComponent(trashSvg)}`;

	let lastEvent = $state('none yet');

	const rows = [
		{ id: 1, name: 'Cold room 1', owner: 'Farm A' },
		{ id: 2, name: 'Greenhouse north', owner: 'Farm B' }
	];

	function rowItems(name: string): CwActionMenuItem[] {
		return [
			{ id: 'duplicate', label: 'Duplicate', onSelect: () => (lastEvent = `Duplicate ${name}`) },
			{ id: 'archive', label: 'Archive', disabled: true, onSelect: () => {} },
			{
				id: 'delete',
				label: 'Delete',
				icon: trashIcon,
				tone: 'danger',
				onSelect: () => (lastEvent = `Delete ${name}`)
			}
		];
	}

	const example = `<CwActionMenu
\tid="rule-7-more"
\tlocale="en"
\titems={[
\t\t{ id: 'delete', label: 'Delete', icon: TRASH_ICON, tone: 'danger', onSelect: () => (deleteOpen = true) }
\t]}
/>`;
</script>

<h2>CwActionMenu</h2>
<p class="demo-desc">
	A ⋮ button that opens a short list of actions. Use it for row actions that are rare or
	destructive, so a stray click on a crowded row cannot start them. The list is fixed to the
	screen, so a scrolling table or card never clips it. Arrow keys, Home and End move between
	items, Escape closes the list and returns focus to the button.
</p>

<section class="demo-section">
	<h3>In a table row</h3>
	<p class="demo-hint">Frequent actions stay as buttons; delete sits behind the ⋮.</p>
	<div class="action-menu-demo">
		{#each rows as row (row.id)}
			<div class="action-menu-demo__row">
				<span class="action-menu-demo__name">{row.name}</span>
				<span class="action-menu-demo__owner">{row.owner}</span>
				<span class="action-menu-demo__actions">
					<CwButton variant="secondary" size="sm">Edit</CwButton>
					<CwActionMenu id={`demo-row-${row.id}-more`} items={rowItems(row.name)} />
				</span>
			</div>
		{/each}
	</div>
	<p class="demo-hint">Last action: <strong>{lastEvent}</strong></p>
	<DemoCodeExample code={example} title="CwActionMenu example" />
</section>

<section class="demo-section">
	<h3>Japanese built-in text</h3>
	<p class="demo-hint">The ⋮ button's accessible name follows <code>locale</code>.</p>
	<div class="demo-row">
		<CwActionMenu locale="ja-JP" items={rowItems('JA demo')} />
	</div>
</section>

<style>
	.action-menu-demo {
		display: grid;
		border: 1px solid var(--cw-border-default);
		border-radius: var(--cw-radius-lg);
		overflow: hidden;
	}

	.action-menu-demo__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--cw-space-3);
		padding: var(--cw-space-2) var(--cw-space-3);
		border-bottom: 1px solid var(--cw-border-muted);
	}

	.action-menu-demo__row:last-child {
		border-bottom: none;
	}

	.action-menu-demo__name {
		font-weight: var(--cw-font-medium);
	}

	.action-menu-demo__owner {
		color: var(--cw-text-secondary);
	}

	.action-menu-demo__actions {
		display: flex;
		gap: var(--cw-space-1);
	}
</style>
