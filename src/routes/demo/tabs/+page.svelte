<script lang="ts">
	import { page } from '$app/state';
	import { CwCard, CwChip, CwSwitch, CwTabs } from '$lib/index.js';
	import DemoCodeExample from '../_components/DemoCodeExample.svelte';

	let open = $state('readings');
	let openBadge = $state('readings');
	let alertsDisabled = $state(false);

	// One-colour icons as data URLs; the tabs draw them in the colour of their text.
	const iconUrl = (path: string) =>
		`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"><path d="${path}"/></svg>`)}`;
	const receiptIcon = iconUrl(
		'M240-80q-50 0-85-35t-35-85v-120h120v-560l60 60 60-60 60 60 60-60 60 60 60-60 60 60 60-60 60 60 60-60v680q0 50-35 85t-85 35H240Zm480-80q17 0 28.5-11.5T760-200v-560H320v440h360v120q0 17 11.5 28.5T720-160ZM360-600v-80h240v80H360Zm0 120v-80h240v80H360Zm320-120q-17 0-28.5-11.5T640-640q0-17 11.5-28.5T680-680q17 0 28.5 11.5T720-640q0 17-11.5 28.5T680-600Zm0 120q-17 0-28.5-11.5T640-520q0-17 11.5-28.5T680-560q17 0 28.5 11.5T720-520q0 17-11.5 28.5T680-480ZM240-160h360v-80H200v40q0 17 11.5 28.5T240-160Zm-40 0v-80 80Z'
	);
	const historyIcon = iconUrl(
		'M480-120q-138 0-240.5-91.5T122-440h82q14 104 92.5 172T480-200q117 0 198.5-81.5T760-480q0-117-81.5-198.5T480-760q-69 0-129 32t-101 88h110v80H120v-240h80v94q51-64 124.5-99T480-840q75 0 140.5 28.5t114 77q48.5 48.5 77 114T840-480q0 75-28.5 140.5t-77 114q-48.5 48.5-114 77T480-120Zm112-192L440-464v-216h80v184l128 128-56 56Z'
	);
	const groupIcon = iconUrl(
		'M40-160v-112q0-34 17.5-62.5T104-378q62-31 126-46.5T360-440q66 0 130 15.5T616-378q29 15 46.5 43.5T680-272v112H40Zm720 0v-120q0-44-24.5-84.5T666-434q51 6 96 20.5t84 35.5q36 20 55 44.5t19 53.5v120H760ZM247-527q-47-47-47-113t47-113q47-47 113-47t113 47q47 47 47 113t-47 113q-47 47-113 47t-113-47Zm466 0q-47 47-113 47-11 0-28-2.5t-28-5.5q27-32 41.5-71t14.5-81q0-42-14.5-81T544-792q14-5 28-6.5t28-1.5q66 0 113 47t47 113q0 66-47 113ZM120-240h480v-32q0-11-5.5-20T580-306q-54-27-109-40.5T360-360q-56 0-111 13.5T140-306q-9 5-14.5 14t-5.5 20v32Zm296.5-343.5Q440-607 440-640t-23.5-56.5Q393-720 360-720t-56.5 23.5Q280-673 280-640t23.5 56.5Q327-560 360-560t56.5-23.5ZM360-240Zm0-400Z'
	);

	const pages = [
		{ id: 'customers', label: 'Billing customers', icon: receiptIcon, href: '?page=customers' },
		{ id: 'audit', label: 'Audit log', icon: historyIcon, href: '?page=audit' },
		{ id: 'users', label: 'Users', icon: groupIcon, href: '?page=users' }
	];
	const openPage = $derived(page.url.searchParams.get('page') ?? 'customers');

	const months = Array.from({ length: 12 }, (_, month) => {
		const label = new Date(2026, month).toLocaleString('en', { month: 'long' });
		return { id: label, label };
	});

	const snippetExample = `{#snippet readings()}<Readings />{/snippet}
{#snippet alerts()}<Alerts />{/snippet}
{#snippet settings()}<Settings />{/snippet}

<CwTabs
\tlabel="Sensor"
\ttabs={[
\t\t{ id: 'readings', label: 'Readings', content: readings },
\t\t{ id: 'alerts', label: 'Alerts', content: alerts },
\t\t{ id: 'settings', label: 'Settings', content: settings }
\t]}
/>`;

	const badgeExample = `{#snippet alertCount()}<CwChip label="3" tone="danger" size="sm" />{/snippet}

<CwTabs
\tlabel="Sensor"
\ttabs={[
\t\t{ id: 'readings', label: 'Readings', content: readings },
\t\t{ id: 'alerts', label: 'Alerts', content: alerts, badge: alertCount, disabled: false },
\t\t{ id: 'export', label: 'Export', content: exports, disabled: true }
\t]}
/>`;

	const pagesExample = `<!-- src/routes/admin/+layout.svelte -->
<script lang="ts">
\timport { resolve } from '$app/paths';
\timport { page } from '$app/state';
\timport { CwTabs } from '@cropwatchdevelopment/cwui';
\timport GROUP_ICON from '$lib/icons/group.svg';
\timport HISTORY_ICON from '$lib/icons/history.svg';
\timport RECEIPT_ICON from '$lib/icons/receipt.svg';

\tlet { children } = $props();

\tconst tabs = [
\t\t{ id: 'billing', label: 'Billing customers', icon: RECEIPT_ICON, href: resolve('/admin/billing') },
\t\t{ id: 'audit', label: 'Audit log', icon: HISTORY_ICON, href: resolve('/admin/audit') },
\t\t{ id: 'users', label: 'Users', icon: GROUP_ICON, href: resolve('/admin/users') }
\t];
<\/script>

<!-- children is the open page, handed to the tabs as a snippet. -->
<CwTabs label="Admin" {tabs} value={page.route.id?.split('/')[2]} {children} />`;
</script>

{#snippet readings()}
	<CwCard title="Readings"><p>23.4 °C and 61 % humidity, 4 minutes ago.</p></CwCard>
{/snippet}

{#snippet alerts()}
	<CwCard title="Alerts"><p>Too warm from 13:20 to 14:05.</p></CwCard>
{/snippet}

{#snippet settings()}
	<CwCard title="Settings">
		<CwTabs
			variant="pill"
			label="Settings"
			tabs={[
				{ id: 'name', label: 'Name', content: name },
				{ id: 'interval', label: 'Interval', content: interval }
			]}
		/>
	</CwCard>
{/snippet}

{#snippet exports()}
	<CwCard title="Export"><p>Download the readings as a CSV file.</p></CwCard>
{/snippet}

{#snippet alertCount()}<CwChip label="3" tone="danger" size="sm" />{/snippet}
{#snippet exportCount()}12{/snippet}

{#snippet name()}<p>Greenhouse 2, north side.</p>{/snippet}
{#snippet interval()}<p>One reading every 10 minutes.</p>{/snippet}

<h2>CwTabs</h2>
<p class="demo-desc">
	A row of tabs with the open tab's content below it. What a tab shows is a snippet, so each tab's
	content can be a component of its own.
</p>

<section class="demo-section">
	<h3>Content as snippets</h3>
	<p class="demo-hint">
		Settings has tabs inside the tab, with <code>variant="pill"</code>. The arrow keys, Home and End
		move between the tabs.
	</p>
	<CwTabs
		label="Sensor"
		tabs={[
			{ id: 'readings', label: 'Readings', content: readings },
			{ id: 'alerts', label: 'Alerts', content: alerts },
			{ id: 'settings', label: 'Settings', content: settings }
		]}
		bind:value={open}
	/>
	<p class="demo-event" aria-live="polite">Bound value: {open}</p>
	<DemoCodeExample code={snippetExample} title="Tabs with snippets" />
</section>

<section class="demo-section">
	<h3>Badges and disabled tabs</h3>
	<p class="demo-hint">
		<code>badge</code> is a snippet to the right of the label, here a <code>CwChip</code> and a plain
		number. A tab with <code>disabled: true</code> stays in the row, but it cannot be opened and the
		arrow keys pass over it. When the open tab is disabled, the first enabled tab is shown.
	</p>
	<div class="demo-hint">
		<CwSwitch label="Disable Alerts" bind:checked={alertsDisabled} />
	</div>
	<CwTabs
		label="Sensor with badges"
		tabs={[
			{ id: 'readings', label: 'Readings', content: readings },
			{
				id: 'alerts',
				label: 'Alerts',
				content: alerts,
				badge: alertCount,
				disabled: alertsDisabled
			},
			{ id: 'export', label: 'Export', content: exports, badge: exportCount, disabled: true }
		]}
		bind:value={openBadge}
	/>
	<p class="demo-event" aria-live="polite">Bound value: {openBadge}</p>
	<DemoCodeExample code={badgeExample} title="A badge and a disabled tab" />
</section>

<section class="demo-section">
	<h3>Pages as tabs</h3>
	<p class="demo-hint">
		With an <code>href</code> each tab is a link: every page keeps its own address, and Back and
		Reload work. The open page goes inside <code>&lt;CwTabs&gt;</code>. The <code>icon</code> before
		the label is optional: the URL of a one-colour SVG, or a snippet.
	</p>
	<CwTabs label="Admin" tabs={pages} value={openPage}>
		<CwCard title={pages.find((each) => each.id === openPage)?.label}>
			<p>This page has the address <code>?page={openPage}</code>.</p>
		</CwCard>
	</CwTabs>
	<DemoCodeExample code={pagesExample} title="A SvelteKit layout" />
</section>

<section class="demo-section">
	<h3>More tabs than fit</h3>
	<p class="demo-hint">The row scrolls sideways and keeps the open tab in sight.</p>
	<div class="demo-narrow">
		<CwTabs label="Month" tabs={months} value="July">
			<p>One content for all tabs also goes inside.</p>
		</CwTabs>
	</div>
</section>

<style>
	.demo-hint {
		margin-bottom: var(--cw-space-3);
	}

	.demo-narrow {
		max-width: 26rem;
	}
</style>
