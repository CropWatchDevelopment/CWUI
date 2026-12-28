<script lang="ts">
	import { CwCard, CwDataTable, CwButton, CwDuration } from '$lib/index.js';
	import type { CwColumnDef, CwTableQuery, CwTableResult } from '$lib/index.js';
	import DemoCodeExample from '../_components/DemoCodeExample.svelte';

	const DEVICE_STATUSES = ['online', 'offline', 'warning'] as const;
	const DEVICE_GROUPS = [
		'Propagation Bay',
		'East Greenhouse',
		'North Irrigation',
		'Packout'
	] as const;
	type DeviceStatus = (typeof DEVICE_STATUSES)[number];
	type DeviceGroup = (typeof DEVICE_GROUPS)[number];

	interface Device {
		id: string;
		name: string;
		eui: string;
		group: DeviceGroup;
		status: DeviceStatus;
		lastSeen: string;
		textSize: string;
		cwloading?: boolean;
	}

	const mockDevices: Device[] = Array.from({ length: 47 }, (_, i) => ({
		id: `dev-${i + 1}`,
		name: `Sensor ${String(i + 1).padStart(3, '0')}`,
		eui: Array.from({ length: 8 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0')).join(':'),
		group: DEVICE_GROUPS[Math.floor(i / 12) % DEVICE_GROUPS.length],
		status: DEVICE_STATUSES[i % DEVICE_STATUSES.length],
		lastSeen: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
		textSize: i % 3 === 0 ? '0.75rem' : i % 3 === 1 ? '0.875rem' : '1rem'
	}));

	const virtualDevices: Device[] = Array.from({ length: 2500 }, (_, i) => ({
		id: `virtual-dev-${i + 1}`,
		name: `Virtual Sensor ${String(i + 1).padStart(4, '0')}`,
		eui: Array.from({ length: 8 }, (_, segment) =>
			((i * 17 + segment * 31) % 256).toString(16).padStart(2, '0')
		).join(':'),
		group: DEVICE_GROUPS[Math.floor(i / 180) % DEVICE_GROUPS.length],
		status: DEVICE_STATUSES[i % DEVICE_STATUSES.length],
		lastSeen: new Date(Date.now() - i * 600000).toISOString(),
		textSize: '0.875rem'
	}));

	const columns: CwColumnDef<Device>[] = [
		{ key: 'name', header: 'Device Name', sortable: true },
		{ key: 'eui', header: 'DevEUI', width: '12rem', hideBelow: 'sm' },
		{ key: 'status', header: 'Status', sortable: true },
		{ key: 'lastSeen', header: 'Last Seen', sortable: true, hideBelow: 'md', cell: (row) => new Date(row.lastSeen).toLocaleString() }
	];
	const demoGridIds = {
		main: 'demo_datatable_main_grid',
		phone: 'demo_datatable_phone_grid',
		grouped: 'demo_datatable_grouped_grid',
		fillParent: 'demo_datatable_fill_parent_grid',
		virtual: 'demo_datatable_virtual_grid',
		rowLoading: 'demo_datatable_row_loading_grid',
		readings: 'demo_datatable_readings_grid',
		empty: 'demo_datatable_empty_grid',
		error: 'demo_datatable_error_grid'
	} as const;

	interface Reading {
		id: string;
		device: string;
		location: string;
		temperature: number;
		humidity: number;
		battery: number;
	}

	const LOCATIONS = [
		'North field, row 12, near the east irrigation valve',
		'Greenhouse 1, bench C',
		'Orchard block 4',
		'Packing shed cold room'
	];

	const readings: Reading[] = Array.from({ length: 40 }, (_, i) => ({
		id: `reading-${i + 1}`,
		device: `Sensor ${String(i + 1).padStart(3, '0')}`,
		location: LOCATIONS[i % LOCATIONS.length],
		temperature: Math.round((14 + Math.sin(i / 3) * 9) * 100) / 100,
		humidity: Math.round((55 + Math.cos(i / 4) * 25) * 10) / 10,
		battery: 100 - ((i * 7) % 60)
	}));

	const readingColumns: CwColumnDef<Reading>[] = [
		{ key: 'device', header: 'Device', sortable: true },
		{ key: 'location', header: 'Location', truncate: true, width: '14rem', align: 'left' },
		{ key: 'temperature', header: 'Temp (°C)', numeric: true, decimals: 1, sortable: true },
		{ key: 'humidity', header: 'Humidity (%)', numeric: true, decimals: 1 },
		{ key: 'battery', header: 'Battery (%)', numeric: true, decimals: 0, hideBelow: 'sm' }
	];

	async function loadReadings(query: CwTableQuery): Promise<CwTableResult<Reading>> {
		await delay(300);
		let items = [...readings];
		if (query.search) {
			const term = query.search.toLowerCase();
			items = items.filter((row) => row.device.toLowerCase().includes(term));
		}
		if (query.sort) {
			const key = query.sort.column as keyof Reading;
			const dir = query.sort.direction === 'asc' ? 1 : -1;
			items.sort((a, b) =>
				typeof a[key] === 'number'
					? ((a[key] as number) - (b[key] as number)) * dir
					: String(a[key]).localeCompare(String(b[key])) * dir
			);
		}
		const start = (query.page - 1) * query.pageSize;
		return { rows: items.slice(start, start + query.pageSize), total: items.length };
	}

	async function loadNothing(): Promise<CwTableResult<Device>> {
		await delay(300);
		return { rows: [], total: 0 };
	}

	async function loadFailure(): Promise<CwTableResult<Device>> {
		await delay(300);
		throw new Error('The device service timed out. Try again in a moment.');
	}

	let lastEvent = $state('none yet');

	let mainRefreshCount = $state(0);

	function delay(ms: number) {
		return new Promise((resolve) => setTimeout(resolve, ms));
	}

	function applyDeviceQuery(items: Device[], query: CwTableQuery): Device[] {
		let nextItems = [...items];

		if (query.search) {
			const s = query.search.toLowerCase();
			nextItems = nextItems.filter((device) =>
				device.name.toLowerCase().includes(s) || device.eui.includes(s)
			);
		}

		const statusFilters = query.filters.status ?? [];
		if (statusFilters.length > 0) {
			nextItems = nextItems.filter((device) => statusFilters.includes(device.status));
		}

		if (query.sort) {
			const k = query.sort.column as keyof Device;
			nextItems.sort((a, b) => {
				const av = a[k];
				const bv = b[k];
				return query.sort!.direction === 'asc'
					? String(av).localeCompare(String(bv))
					: String(bv).localeCompare(String(av));
			});
		}

		return nextItems;
	}

	async function loadData(query: CwTableQuery): Promise<CwTableResult<Device>> {
		await delay(400);
		const items = applyDeviceQuery(mockDevices, query);
		const start = (query.page - 1) * query.pageSize;
		return { rows: items.slice(start, start + query.pageSize), total: items.length };
	}

	function createStatusFilters(status: 'all' | DeviceStatus): Record<string, string[]> {
		return status === 'all' ? {} : { status: [status] };
	}

	let virtualStatusFilter = $state<'all' | DeviceStatus>('all');
	const virtualFilters = $derived(createStatusFilters(virtualStatusFilter));

	async function loadVirtualData(query: CwTableQuery): Promise<CwTableResult<Device>> {
		await delay(160);
		const items = applyDeviceQuery(virtualDevices, query);
		const start = (query.page - 1) * query.pageSize;
		return { rows: items.slice(start, start + query.pageSize), total: items.length };
	}

	let rowLoadingDevices = $state<Device[]>(
		mockDevices.slice(0, 12).map((device) => ({ ...device }))
	);
	const ROW_UPDATE_DELAY_MS = 1800;

	function findDemoDevice(deviceId: string): Device | undefined {
		return rowLoadingDevices.find((device) => device.id === deviceId);
	}

	async function runAsyncRowUpdate(device: Device): Promise<void> {
		if (device.cwloading === true) return;
		device.cwloading = true;
		await new Promise((r) => setTimeout(r, ROW_UPDATE_DELAY_MS));
		device.cwloading = undefined;
	}

	async function triggerRowLoadingById(deviceId: string): Promise<void> {
		const device = findDemoDevice(deviceId);
		if (!device) return;
		await runAsyncRowUpdate(device);
	}

	function clearRowLoading() {
		for (const device of rowLoadingDevices) {
			device.cwloading = undefined;
		}
	}

	async function simulateBatchRowUpdate() {
		const ids = new Set(['dev-1', 'dev-2', 'dev-3']);
		const targets = rowLoadingDevices.filter((device) => ids.has(device.id));
		await Promise.all(targets.map((device) => runAsyncRowUpdate(device)));
	}

	async function loadRowLoadingDemoData(query: CwTableQuery): Promise<CwTableResult<Device>> {
		await delay(250);
		const items = applyDeviceQuery(rowLoadingDevices, query);
		const start = (query.page - 1) * query.pageSize;
		return { rows: items.slice(start, start + query.pageSize), total: items.length };
	}

	function handleEdit(device: Device) {
		lastEvent = `Edit ${device.name}`;
	}

	function handleDelete(device: Device) {
		lastEvent = `Delete ${device.name}`;
	}

	function handleMainTableRefresh() {
		mainRefreshCount += 1;
	}

	const dataTableExample = `<CwDataTable
\tcolumns={columns}
\tloadData={loadData}
\trowKey="id"
\tgridId="devices_grid"
\trowTextSizeKey="textSize"
\tsearchable
\tpageSize={10}
\tonRefresh={refreshDevices}
\trowActionsHeader="Actions"
>
\t{#snippet actionsHeader()}
\t\t<CwButton size="sm" variant="primary">+ Add Device</CwButton>
\t\t<CwButton size="sm" variant="secondary">Export</CwButton>
\t{/snippet}
\t{#snippet rowActions(row)}
\t\t<div class="row-actions">
\t\t\t<CwButton size="sm" variant="ghost" onclick={() => handleEdit(row)}>Edit</CwButton>
\t\t\t<CwButton size="sm" variant="danger" onclick={() => handleDelete(row)}>Delete</CwButton>
\t\t</div>
\t{/snippet}
\t{#snippet cell(row, col, defaultValue)}
\t\t{#if col.key === 'lastSeen'}
\t\t\t<CwDuration from={row.lastSeen} />
\t\t{:else}
\t\t\t{defaultValue}
\t\t{/if}
\t{/snippet}
</CwDataTable>`;

	const phoneViewExample = `<div class="datatable-phone-preview">
\t<CwDataTable
\t\tcolumns={columns}
\t\tloadData={loadData}
\t\trowKey="id"
\t\tgridId="devices_phone_grid"
\t\trowTextSizeKey="textSize"
\t\tsearchable
\t\tpageSize={4}
\t\trowActionsHeader="Action"
\t>
\t\t{#snippet rowActions(row)}
\t\t\t<CwButton size="sm" variant="secondary" onclick={() => handleEdit(row)}>
\t\t\t\tView
\t\t\t</CwButton>
\t\t{/snippet}
\t\t{#snippet cell(row, col, defaultValue)}
\t\t\t{#if col.key === 'lastSeen'}
\t\t\t\t<CwDuration from={row.lastSeen} />
\t\t\t{:else}
\t\t\t\t{defaultValue}
\t\t\t{/if}
\t\t{/snippet}
\t</CwDataTable>
</div>

<style>
\t.datatable-phone-preview {
\t\twidth: min(100%, 24rem);
\t\tmargin-inline: auto;
\t}
</style>`;

	const groupedTableExample = `<CwDataTable
\tcolumns={columns}
\tloadData={loadData}
\trowKey="id"
\tgridId="devices_grouped_grid"
\trowTextSizeKey="textSize"
\tgroupBy="group"
\tsearchable
\tpageSize={12}
>
\t{#snippet cell(row, col, defaultValue)}
\t\t{#if col.key === 'lastSeen'}
\t\t\t<CwDuration from={row.lastSeen} />
\t\t{:else}
\t\t\t{defaultValue}
\t\t{/if}
\t{/snippet}
</CwDataTable>`;

	const rowLoadingExample = `interface Device {
\tid: string;
\tname: string;
\tcwloading?: boolean;
}

async function updateRow(row: Device) {
\trow.cwloading = true;
\tawait api.updateDevice(row.id);
\trow.cwloading = undefined;
}

<CwDataTable columns={columns} loadData={loadData} rowKey="id" />`;

	const fillParentExample = `<div class="datatable-shell">
\t<div class="datatable-shell__body">
\t\t<CwDataTable
\t\t\tcolumns={columns}
\t\t\tloadData={loadData}
\t\t\trowKey="id"
\t\t\tgridId="devices_fill_parent_grid"
\t\t\trowTextSizeKey="textSize"
\t\t\tfillParent
\t\t\tsearchable={false}
\t\t\tpageSize={25}
\t\t/>
\t</div>
</div>

<style>
\t.datatable-shell {
\t\tdisplay: flex;
\t\tflex-direction: column;
\t\theight: clamp(18rem, 50vh, 26rem);
\t\tmin-height: 0;
\t}

\t.datatable-shell__body {
\t\tdisplay: flex;
\t\tflex: 1 1 auto;
\t\tmin-height: 0;
\t}
</style>`;

	const virtualScrollExample = `<script lang="ts">
\tlet statusFilter = $state<'all' | 'online' | 'offline' | 'warning'>('all');
\tconst filters = $derived(statusFilter === 'all' ? {} : { status: [statusFilter] });

\tasync function loadData(query: CwTableQuery): Promise<CwTableResult<Device>> {
\t\tconst rows = applyServerQuery(query);
\t\treturn {
\t\t\trows: rows.slice((query.page - 1) * query.pageSize, query.page * query.pageSize),
\t\t\ttotal: rows.length
\t\t};
\t}
<\/script>

<CwDataTable
\tcolumns={columns}
\tloadData={loadData}
\trowKey="id"
\tgridId="devices_virtual_grid"
\tfilters={filters}
\tvirtualScroll
\tvirtualScrollHeight="24rem"
\tvirtualRowHeight={52}
\tvirtualOverscan={14}
\tpageSize={75}
/>`;
</script>

<h2>CwDataTable</h2>
<p class="demo-desc">
	Async data loading, search, sort, pagination, virtual scrolling, grouping, custom cell rendering
	(e.g. <code>CwDuration</code>), toolbar actions and per-row action buttons. Loading shows skeleton
	rows while the toolbar stays in place, and empty and error states explain what happened.
</p>

<section class="demo-section">
	<h3>Full-featured table</h3>
	<CwDataTable
		{columns}
		{loadData}
		rowKey="id"
		gridId={demoGridIds.main}
		rowTextSizeKey="textSize"
		searchable
		pageSize={10}
		onRefresh={handleMainTableRefresh}
		rowActionsHeader="Actions"
	>
		{#snippet actionsHeader()}
			<CwButton size="sm" variant="primary" onclick={() => (lastEvent = 'Add device')}>+ Add device</CwButton>
			<CwButton size="sm" variant="secondary" onclick={() => (lastEvent = 'Export')}>Export</CwButton>
		{/snippet}
		{#snippet rowActions(row: Device)}
			<div class="row-actions">
				<CwButton size="sm" variant="ghost" onclick={() => handleEdit(row)}>Edit</CwButton>
				<CwButton size="sm" variant="danger" onclick={() => handleDelete(row)}>Delete</CwButton>
			</div>
		{/snippet}
		{#snippet cell(row: Device, col: CwColumnDef<Device>, defaultValue: string)}
			{#if col.key === 'lastSeen'}
				<CwDuration from={row.lastSeen} />
			{:else}
				{defaultValue}
			{/if}
		{/snippet}
	</CwDataTable>

	<p class="demo-event" aria-live="polite">
		Last event: {lastEvent} · Refreshed {mainRefreshCount} {mainRefreshCount === 1 ? 'time' : 'times'}
	</p>
	<p class="demo-hint">Column visibility is persisted per grid ID.</p>

	<DemoCodeExample code={dataTableExample} title="CwDataTable example" />
</section>

<section class="demo-section">
	<h3>Compact density, numeric columns and sticky header</h3>
	<p class="demo-hint">
		<code>density="compact"</code> tightens rows. <code>numeric</code> columns right-align with
		tabular figures and format with <code>decimals</code>; <code>truncate</code> adds an ellipsis
		with the full value in a tooltip. <code>maxHeight</code> scrolls inside the table so the header
		stays pinned.
	</p>
	<CwDataTable
		columns={readingColumns}
		loadData={loadReadings}
		rowKey="id"
		gridId={demoGridIds.readings}
		density="compact"
		maxHeight="20rem"
		searchable
		pageSize={25}
	/>
</section>

<section class="demo-section">
	<h3>Excerpt inside a card</h3>
	<p class="demo-hint">
		<code>bare</code> drops the frame, so the card is the frame;
		<code>showToolbar={false}</code> hides the search, page size and options menu.
	</p>
	<CwCard padded={false}>
		<CwDataTable
			columns={readingColumns}
			loadData={async (query) => ({
				...(await loadReadings({ ...query, page: 1, pageSize: 5 })),
				total: 5
			})}
			rowKey="id"
			gridId="demo_datatable_excerpt_grid"
			pageSize={5}
			bare
			showToolbar={false}
		/>
	</CwCard>
</section>

<section class="demo-section">
	<h3>Empty and error states</h3>
	<div class="demo-grid demo-grid--wide">
		<CwDataTable
			{columns}
			loadData={loadNothing}
			rowKey="id"
			gridId={demoGridIds.empty}
			searchable
			pageSize={5}
		/>
		<CwDataTable
			{columns}
			loadData={loadFailure}
			rowKey="id"
			gridId={demoGridIds.error}
			pageSize={5}
		/>
	</div>
	<p class="demo-hint">
		Override the copy with <code>labels</code> (for example <code>errorTitle</code> and
		<code>emptyDescription</code>) or replace them entirely with the <code>emptyState</code> and
		<code>errorState</code> snippets.
	</p>
</section>

<section class="demo-section">
	<h3>Grouped Rows</h3>
	<p class="demo-hint">
		Pass <code>groupBy</code> with a row key or callback to insert category headers in the standard paginated table. Grouping is intentionally ignored when <code>virtualScroll</code> is enabled.
	</p>
	<CwDataTable
		columns={columns}
		loadData={loadData}
		rowKey="id"
		gridId={demoGridIds.grouped}
		rowTextSizeKey="textSize"
		groupBy="group"
		searchable
		pageSize={12}
	>
		{#snippet cell(row: Device, col: CwColumnDef<Device>, defaultValue: string)}
			{#if col.key === 'lastSeen'}
				<CwDuration from={row.lastSeen} />
			{:else}
				{defaultValue}
			{/if}
		{/snippet}
	</CwDataTable>
	<DemoCodeExample code={groupedTableExample} title="Grouped datatable" />
</section>

<section class="demo-section">
	<h3>Phone View</h3>
	<p class="demo-hint">
		The table now responds to its own width, so this phone shell shows the rotated mobile fields, compact toolbar, and a single-button actions column.
	</p>
	<div class="demo-phone-preview">
		<div class="demo-phone-frame">
			<div class="demo-phone-frame__top">
				<span class="demo-phone-frame__speaker" aria-hidden="true"></span>
			</div>
			<div class="demo-phone-frame__screen">
				<CwDataTable
					columns={columns}
					loadData={loadData}
					rowKey="id"
					gridId={demoGridIds.phone}
					rowTextSizeKey="textSize"
					searchable
					pageSize={4}
					rowActionsHeader="Action"
				>
					{#snippet rowActions(row: Device)}
						<CwButton size="sm" variant="secondary" fullWidth onclick={() => handleEdit(row)}>View</CwButton>
					{/snippet}
					{#snippet cell(row: Device, col: CwColumnDef<Device>, defaultValue: string)}
						{#if col.key === 'lastSeen'}
							<CwDuration from={row.lastSeen} />
						{:else}
							{defaultValue}
						{/if}
					{/snippet}
				</CwDataTable>
			</div>
		</div>
	</div>
	<DemoCodeExample code={phoneViewExample} title="Phone-width datatable" />
</section>

<section class="demo-section">
	<h3>Fill Parent Height + Internal Scroll</h3>
	<p class="demo-hint">
		Use <code>fillParent</code> when the surrounding shell already owns height. In flex layouts, make the table a direct flex child and keep shrinking wrappers at <code>min-height: 0</code> so the internal scroll viewport can resolve correctly.
	</p>
	<div class="demo-table-shell">
		<div class="demo-table-shell__body">
			<CwDataTable
				columns={columns}
				loadData={loadData}
				rowKey="id"
				gridId={demoGridIds.fillParent}
				rowTextSizeKey="textSize"
				fillParent
				searchable={false}
				pageSize={25}
			/>
		</div>
	</div>
	<DemoCodeExample code={fillParentExample} title="Fill-parent datatable" />
</section>

<section class="demo-section">
	<h3>Virtual Scroll + Preserved Query State</h3>
	<p class="demo-hint">
		Virtual mode keeps native scrolling for touch devices, incrementally fetches matching pages, and preserves search, sort, and external <code>filters</code> in every request. Use <code>virtualScrollHeight</code> when the table owns its own viewport, or combine <code>virtualScroll</code> with <code>fillParent</code> inside a bounded flex shell.
	</p>
	<div class="demo-row">
		<CwButton
			size="sm"
			variant={virtualStatusFilter === 'all' ? 'primary' : 'secondary'}
			onclick={() => (virtualStatusFilter = 'all')}
		>
			All statuses
		</CwButton>
		<CwButton
			size="sm"
			variant={virtualStatusFilter === 'online' ? 'primary' : 'secondary'}
			onclick={() => (virtualStatusFilter = 'online')}
		>
			Online only
		</CwButton>
		<CwButton
			size="sm"
			variant={virtualStatusFilter === 'offline' ? 'primary' : 'secondary'}
			onclick={() => (virtualStatusFilter = 'offline')}
		>
			Offline only
		</CwButton>
		<CwButton
			size="sm"
			variant={virtualStatusFilter === 'warning' ? 'primary' : 'secondary'}
			onclick={() => (virtualStatusFilter = 'warning')}
		>
			Warnings only
		</CwButton>
	</div>
	<CwDataTable
		columns={columns}
		loadData={loadVirtualData}
		rowKey="id"
		gridId={demoGridIds.virtual}
		rowTextSizeKey="textSize"
		filters={virtualFilters}
		searchable
		pageSize={75}
		virtualScroll
		virtualScrollHeight="24rem"
		virtualRowHeight={52}
		virtualOverscan={14}
	/>
	<DemoCodeExample code={virtualScrollExample} title="Virtual-scroll datatable" />
</section>

<section class="demo-section">
	<h3>Virtual Scrolling Documentation</h3>
	<p class="demo-hint">
		Use this checklist before enabling <code>virtualScroll</code> in production. The feature is intentionally query-driven so the same <code>loadData</code> contract works for both pagination and continuous scrolling.
	</p>
	<div class="demo-doc-grid">
		<article class="demo-doc-card">
			<h4>What virtual mode changes</h4>
			<ul class="demo-list">
				<li>Pagination stays the default. Nothing changes until you pass <code>virtualScroll</code>.</li>
				<li>The table still calls <code>loadData(query)</code> with <code>page</code>, <code>pageSize</code>, <code>search</code>, <code>sort</code>, and <code>filters</code>.</li>
				<li>In virtual mode, <code>pageSize</code> becomes the fetch batch size rather than a single visible page.</li>
				<li>The DOM only renders the visible row window plus overscan, so large datasets stay responsive.</li>
			</ul>
		</article>

		<article class="demo-doc-card">
			<h4>What stays preserved</h4>
			<ul class="demo-list">
				<li>Search remains built in and still debounces before refetching.</li>
				<li>Sorting still resets to the top of the result set and refetches with the new order.</li>
				<li>External filters continue to flow through <code>query.filters</code> on every request, even while the table is fetching additional pages during scroll.</li>
				<li>Custom cells, row actions, row click handlers, and row-level loading styles still work the same way.</li>
			</ul>
		</article>

		<article class="demo-doc-card">
			<h4>Layout and iPad guidance</h4>
			<ul class="demo-list">
				<li>Give the table a bounded viewport with <code>fillParent</code> or <code>virtualScrollHeight</code>. Virtual mode needs an actual scroll container.</li>
				<li>If you use <code>fillParent</code> in a flex dashboard, keep each shrinking ancestor at <code>min-height: 0</code> so the table can resolve a non-zero viewport height.</li>
				<li>The scroll container uses native overflow scrolling with momentum, which is what you want on iPad instead of a custom gesture layer.</li>
				<li>Keep <code>virtualRowHeight</code> close to the real rendered row height. If the estimate is too small or too large, the scroll window will feel less accurate.</li>
				<li>Increase <code>virtualOverscan</code> when touch users scroll quickly and you want more rows pre-rendered ahead of the viewport.</li>
			</ul>
		</article>

		<article class="demo-doc-card">
			<h4>Recommended implementation checklist</h4>
			<ul class="demo-list">
				<li>Return a stable <code>total</code> from <code>loadData</code> whenever possible so the footer and load-more logic stay accurate.</li>
				<li>Apply filtering and sorting on the same query path the table already uses for pagination. Do not create a second code path just for virtual mode.</li>
				<li>If the table renders but never scrolls or keeps loading, inspect the layout chain first. Virtual prefetch only starts once the viewport has a real height.</li>
				<li>Use a batch size that matches the density of the screen. Dense admin tables can often use <code>75</code> or <code>100</code>; taller mobile cards may prefer smaller batches.</li>
				<li>Test on a real touch device before shipping. Fast momentum scrolling is where overscan and row-height estimates matter most.</li>
			</ul>
		</article>
	</div>
</section>

<section class="demo-section">
	<h3>Row-Level Update Indicator Demo</h3>
	<p class="demo-hint">
		Rows where <code>cwloading === true</code> are highlighted and blurred, while the rest of the table stays visible.
	</p>
	<div class="demo-row">
		<CwButton size="sm" variant="secondary" onclick={() => triggerRowLoadingById('dev-1')}>Async Update Sensor 001</CwButton>
		<CwButton size="sm" variant="secondary" onclick={() => triggerRowLoadingById('dev-2')}>Async Update Sensor 002</CwButton>
		<CwButton size="sm" variant="secondary" onclick={() => triggerRowLoadingById('dev-3')}>Async Update Sensor 003</CwButton>
		<CwButton size="sm" onclick={simulateBatchRowUpdate}>Simulate Batch Update</CwButton>
		<CwButton size="sm" variant="ghost" onclick={clearRowLoading}>Clear</CwButton>
	</div>
	<CwDataTable
		columns={columns}
		loadData={loadRowLoadingDemoData}
		rowKey="id"
		gridId={demoGridIds.rowLoading}
		rowTextSizeKey="textSize"
		searchable={false}
		pageSize={6}
		rowActionsHeader="Update"
	>
		{#snippet rowActions(row: Device)}
			<CwButton
				size="sm"
				variant="ghost"
				disabled={row.cwloading === true}
				onclick={() => runAsyncRowUpdate(row)}
			>
				{row.cwloading === true ? 'Updating…' : 'Update Row'}
			</CwButton>
		{/snippet}
	</CwDataTable>
	<DemoCodeExample code={rowLoadingExample} title="Row-level loading convention" />
</section>

<section class="demo-section">
	<h3>Row-Level Loading Documentation</h3>
	<p class="demo-hint">
		Use a row convention to trigger update state styling. The datatable checks each row with a strict boolean comparison.
	</p>
	<ul class="demo-list">
		<li>Set <code>cwloading: true</code> on a row object to show the yellow background + blur indicator.</li>
		<li>Set <code>cwloading</code> to <code>false</code>, <code>null</code>, <code>undefined</code>, or remove it to restore normal row styles.</li>
		<li>For async row updates, set <code>cwloading</code> before the request and clear it after the request resolves.</li>
		<li>Only the affected rows change state; the table dataset remains visible during the async update.</li>
	</ul>
</section>

<style>
	h4 { font-size: var(--cw-text-sm); font-weight: var(--cw-font-semibold); margin: 0; color: var(--cw-text-primary); }

	.demo-phone-preview {
		display: grid;
		place-items: center;
	}
	.demo-phone-frame {
		display: grid;
		gap: var(--cw-space-3);
		width: min(100%, 24rem);
		padding: 0.85rem;
		border-radius: 2rem;
		border: 1px solid color-mix(in srgb, var(--cw-border-default) 70%, transparent);
		background: color-mix(in srgb, var(--cw-gray-900) 93%, var(--cw-bg-surface));
		box-shadow:
			0 1.25rem 2.5rem color-mix(in srgb, var(--cw-gray-900) 22%, transparent),
			inset 0 1px 0 color-mix(in srgb, white 12%, transparent);
	}
	.demo-phone-frame__top {
		display: flex;
		justify-content: center;
	}
	.demo-phone-frame__speaker {
		width: 5rem;
		height: 0.35rem;
		border-radius: var(--cw-radius-pill);
		background: color-mix(in srgb, black 55%, var(--cw-gray-700));
		box-shadow: inset 0 1px 1px color-mix(in srgb, white 10%, transparent);
	}
	.demo-phone-frame__screen {
		overflow: hidden;
		border-radius: 1.45rem;
		background: var(--cw-bg-surface);
		border: 1px solid color-mix(in srgb, var(--cw-border-default) 78%, transparent);
	}
	.demo-table-shell {
		display: flex;
		flex-direction: column;
		height: clamp(18rem, 50vh, 26rem);
		min-height: 0;
	}
	.demo-table-shell__body {
		display: flex;
		flex: 1 1 auto;
		min-height: 0;
	}
	.demo-doc-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: var(--cw-space-3);
	}
	.demo-doc-card {
		display: grid;
		gap: var(--cw-space-2);
		padding: var(--cw-space-4);
		border: 1px solid color-mix(in srgb, var(--cw-border-default) 80%, transparent);
		border-radius: var(--cw-radius-lg);
		background: var(--cw-bg-elevated);
		box-shadow: var(--cw-shadow-sm);
	}

	.demo-grid--wide {
		grid-template-columns: repeat(auto-fit, minmax(min(26rem, 100%), 1fr));
	}

	.demo-list { margin: 0; padding-left: var(--cw-space-4); color: var(--cw-text-secondary); font-size: var(--cw-text-sm); display: grid; gap: var(--cw-space-1); }
	code { font-family: var(--cw-font-mono); font-size: var(--cw-text-xs); color: var(--cw-accent-text); }
	.row-actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--cw-space-1);
		justify-content: flex-end;
	}
</style>
