<script lang="ts">
	import { CwListBox } from '$lib/index.js';
	import type { CwListBoxItem } from '$lib/index.js';
	import DemoCodeExample from '../_components/DemoCodeExample.svelte';

	// Groups (like the screenshot sidebar)
	const groups: CwListBoxItem<string>[] = [
		{ value: 'all', label: 'All groups', badge: 'ALL', badgeTone: 'secondary', endText: '196' },
		{ value: 'ungrouped', label: 'Ungrouped', badge: 'UNG', badgeTone: 'secondary', endText: '91' },
		{ value: 'seagaia', label: 'Seagaia', badge: 'SEA', badgeTone: 'success', endText: '41' },
		{ value: 'sa', label: 'SA', badge: 'SA', badgeTone: 'info', endText: '11' },
		{ value: 'kokokara', label: 'Kokokara', badge: 'KOK', badgeTone: 'warning', endText: '2' },
		{ value: 'toyota', label: 'Toyota', badge: 'TOY', badgeTone: 'danger', endText: '2' },
		{ value: 'tk-ebisu', label: 'TK-Ebisu', badge: 'TK-', badgeTone: 'primary', endText: '49' }
	];

	const locations: CwListBoxItem<string>[] = [
		{ value: 'all-loc', label: 'All locations', endText: '196' },
		{ value: 'miyazaki', label: 'Miyazaki House', endText: '7' },
		{ value: 'npo', label: 'NPO法人 東米良創生会', endText: '1' },
		{ value: 'pine1', label: 'パインテラス 1 階', endText: '26' },
		{ value: 'pine-b1', label: 'パインテラス地下 1 階', endText: '6' },
		{ value: 'sa-farm', label: 'SA西都農場', endText: '3' },
		{ value: 'kawagoe', label: '川越農産', endText: '3' },
		{ value: 'takama', label: '高間ハウス', endText: '3' },
		{ value: 'toyotama', label: 'とよたま 2 階', endText: '9' }
	];

	let selectedGroup = $state<string | null>('all');
	let selectedLocation = $state<string | null>('all-loc');

	// Simple list with icons
	const navItems: CwListBoxItem<string>[] = [
		{ value: 'home', label: 'Home', endText: '↗' },
		{ value: 'locations', label: 'Locations', endText: '↗' },
		{ value: 'rules', label: 'Rules', endText: '↗' },
		{ value: 'reports', label: 'Reports', endText: '↗' },
		{ value: 'gateways', label: 'Gateways', endText: '↗' }
	];

	let selectedNav = $state<string | null>('home');
	let lastEvent = $state('none yet');

	const statusItems: CwListBoxItem<string>[] = [
		{ value: 'active', label: 'Active sensors', endText: '182' },
		{ value: 'archived', label: 'Archived (read-only)', endText: '14', disabled: true },
		{ value: 'pending', label: 'Pending setup', endText: '3' }
	];
	let selectedStatus = $state<string | null>('active');
	const SCRIPT_CLOSE = '</' + 'script>';
	const listBoxExample = `<script lang="ts">
	import { CwListBox } from '$lib/index.js';
	import type { CwListBoxItem } from '$lib/index.js';

	const groups: CwListBoxItem<string>[] = [
		{ value: 'all', label: 'All groups', badge: 'ALL', badgeTone: 'secondary', endText: '196' },
		{ value: 'ungrouped', label: 'Ungrouped', badge: 'UNG', badgeTone: 'secondary', endText: '91' },
		{ value: 'seagaia', label: 'Seagaia', badge: 'SEA', badgeTone: 'success', endText: '41' },
		{ value: 'sa', label: 'SA', badge: 'SA', badgeTone: 'info', endText: '11' },
		{ value: 'kokokara', label: 'Kokokara', badge: 'KOK', badgeTone: 'warning', endText: '2' },
		{ value: 'toyota', label: 'Toyota', badge: 'TOY', badgeTone: 'danger', endText: '2' },
		{ value: 'tk-ebisu', label: 'TK-Ebisu', badge: 'TK-', badgeTone: 'primary', endText: '49' }
	];

	const locations: CwListBoxItem<string>[] = [
		{ value: 'all-loc', label: 'All locations', endText: '196' },
		{ value: 'miyazaki', label: 'Miyazaki House', endText: '7' },
		{ value: 'npo', label: 'NPO法人 東米良創生会', endText: '1' },
		{ value: 'pine1', label: 'パインテラス 1 階', endText: '26' },
		{ value: 'pine-b1', label: 'パインテラス地下 1 階', endText: '6' },
		{ value: 'sa-farm', label: 'SA西都農場', endText: '3' },
		{ value: 'kawagoe', label: '川越農産', endText: '3' },
		{ value: 'takama', label: '高間ハウス', endText: '3' },
		{ value: 'toyotama', label: 'とよたま 2 階', endText: '9' }
	];

	const navItems: CwListBoxItem<string>[] = [
		{ value: 'home', label: 'Home', endText: '↗' },
		{ value: 'locations', label: 'Locations', endText: '↗' },
		{ value: 'rules', label: 'Rules', endText: '↗' },
		{ value: 'reports', label: 'Reports', endText: '↗' },
		{ value: 'gateways', label: 'Gateways', endText: '↗' }
	];

	let selectedGroup = $state<string | null>('all');
	let selectedLocation = $state<string | null>('all-loc');
	let selectedNav = $state<string | null>('home');
${SCRIPT_CLOSE}

<div class="demo-columns">
	<div class="demo-sidebar">
		<CwListBox
			heading="Groups"
			items={groups}
			bind:value={selectedGroup}
		/>

		<CwListBox
			heading="Locations"
			items={locations}
			bind:value={selectedLocation}
		/>
	</div>

	<div class="demo-sidebar">
		<CwListBox
			heading="Navigation"
			items={navItems}
			bind:value={selectedNav}
		/>

		<div class="demo-sidebar__footer">
			<p>Selected group: <strong>{selectedGroup}</strong></p>
			<p>Selected location: <strong>{selectedLocation}</strong></p>
		</div>
	</div>
</div>`;
</script>

<h2>CwListBox</h2>
<p class="demo-desc">
	Selectable list with left badge, label, and right-aligned count/icon. Matches the sidebar
	pattern. Use the arrow keys, Home and End to move between items.
</p>

<section class="demo-section">
	<h3>Status bar</h3>
	<p class="demo-hint">
		A status draws a box around the list with the same status bar as CwInput: red for <code>error</code>, green for <code>valid</code> (with
		<code>true</code> or its own message), blue for <code>info</code>. Hover the bar, or tap it on a
		phone, for the message. An error flashes the side red when it first appears.
	</p>
	<div class="demo-columns">
		<div class="demo-sidebar">
			<CwListBox heading="Error" items={statusItems} error="Pick a status to continue" />
		</div>
		<div class="demo-sidebar">
			<CwListBox heading="Valid" items={statusItems} value="active" valid />
		</div>
		<div class="demo-sidebar">
			<CwListBox heading="Info" items={statusItems} value="active" info="Only active sensors send alerts" />
		</div>
	</div>
</section>

<section class="demo-section">
	<h3>Sidebar lists</h3>

<div class="demo-columns">
	<div class="demo-sidebar">
		<CwListBox
			heading="Groups"
			items={groups}
			bind:value={selectedGroup}
			onselect={(item) => (lastEvent = `group → ${item.value}`)}
		/>

		<CwListBox
			heading="Locations"
			items={locations}
			bind:value={selectedLocation}
			onselect={(item) => (lastEvent = `location → ${item.value}`)}
		/>
	</div>

	<div class="demo-sidebar">
		<CwListBox
			heading="Navigation"
			items={navItems}
			bind:value={selectedNav}
		/>

		<div class="demo-sidebar__footer">
			<p>Selected group: <strong>{selectedGroup}</strong></p>
			<p>Selected location: <strong>{selectedLocation}</strong></p>
		</div>
	</div>
</div>
<p class="demo-event" aria-live="polite">Last event: {lastEvent}</p>
</section>

<section class="demo-section">
	<h3>Disabled items &amp; empty list</h3>
	<div class="demo-columns">
		<div class="demo-sidebar">
			<CwListBox heading="Status" items={statusItems} bind:value={selectedStatus} />
		</div>
		<div class="demo-sidebar">
			<CwListBox
				heading="Favourites"
				items={[]}
				emptyText="No favourites yet. Star a location to pin it here."
			/>
		</div>
	</div>
</section>

<DemoCodeExample code={listBoxExample} title="CwListBox example" />

<style>
	.demo-columns { display: flex; gap: var(--cw-space-6); flex-wrap: wrap; }
	.demo-sidebar {
		width: min(16rem, 100%);
		padding: var(--cw-space-3);
		background: var(--cw-bg-elevated);
		border: 1px solid var(--cw-border-muted);
		border-radius: var(--cw-radius-lg);
		display: flex;
		flex-direction: column;
		gap: var(--cw-space-4);
	}
	.demo-sidebar__footer {
		padding: var(--cw-space-2) var(--cw-space-3);
		border-top: 1px solid var(--cw-border-muted);
	}
	.demo-sidebar__footer p {
		font-size: var(--cw-text-xs);
		color: var(--cw-text-muted);
	}
	strong { color: var(--cw-accent-text); }
</style>
