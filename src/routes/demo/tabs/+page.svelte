<script lang="ts">
	import { page } from '$app/state';
	import { CwCard, CwTabs } from '$lib/index.js';
	import DemoCodeExample from '../_components/DemoCodeExample.svelte';

	let open = $state('readings');

	const pages = [
		{ id: 'customers', label: 'Billing customers', href: '?page=customers' },
		{ id: 'audit', label: 'Audit log', href: '?page=audit' },
		{ id: 'users', label: 'Users', href: '?page=users' }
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

	const pagesExample = `<!-- src/routes/admin/+layout.svelte -->
<script lang="ts">
\timport { resolve } from '$app/paths';
\timport { page } from '$app/state';
\timport { CwTabs } from '@cropwatchdevelopment/cwui';

\tlet { children } = $props();

\tconst tabs = [
\t\t{ id: 'billing', label: 'Billing customers', href: resolve('/admin/billing') },
\t\t{ id: 'audit', label: 'Audit log', href: resolve('/admin/audit') },
\t\t{ id: 'users', label: 'Users', href: resolve('/admin/users') }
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
	<h3>Pages as tabs</h3>
	<p class="demo-hint">
		With an <code>href</code> each tab is a link: every page keeps its own address, and Back and
		Reload work. The open page goes inside <code>&lt;CwTabs&gt;</code>.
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
