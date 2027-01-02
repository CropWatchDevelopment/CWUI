<!--
	@component
	Tabs with the open tab's content below them. Each tab's `content` is a snippet:

	```svelte
	{#snippet table()}<ReadingsTable />{/snippet}
	{#snippet chart()}<ReadingsChart />{/snippet}

	<CwTabs
		label="Readings"
		tabs={[
			{ id: 'table', label: 'Table', content: table },
			{ id: 'chart', label: 'Chart', content: chart }
		]}
	/>
	```

	When every tab is a page with its own address, give the tabs an `href` and put
	the open page inside `<CwTabs>`. In SvelteKit that is a layout's `children`.

	`disabled: true` on a tab keeps it in the row but it cannot be opened. `badge`
	is a snippet to the right of the label, for a number or a `CwChip`:

	```svelte
	{#snippet alertCount()}<CwChip label="3" tone="danger" size="sm" />{/snippet}

	{ id: 'alerts', label: 'Alerts', content: alerts, badge: alertCount }
	{ id: 'export', label: 'Export', content: exports, disabled: true }
	```
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/** One tab of a {@link CwTabs}. */
	export interface CwTabItem<T extends string = string> {
		/** Unique within the tabs. The tab's element id is `${tabsId}-${id}`. */
		id: T;
		label: string;
		/** Before the label: the URL of a one-colour SVG, drawn in the tab's text colour, or a snippet. */
		icon?: string | Snippet;
		/**
		 * After the label: a number, a `CwChip` or another small mark. Screen readers read it
		 * with the label. Nothing to click inside: the tab is already a button or a link.
		 */
		badge?: Snippet;
		/**
		 * Shows the tab but keeps it from being opened; the arrow keys pass over it. When the tab
		 * named by `value` is disabled, the first enabled tab is shown and `value` stays as it is.
		 * A link that is the open page stays marked as such.
		 */
		disabled?: boolean;
		/** What is shown while the tab is open. */
		content?: Snippet;
		/** The address of the tab's page, which makes the tab a link. For all tabs or for none. */
		href?: string;
	}

	/** `underline` for the tabs of a page, `pill` for tabs inside a tab. */
	export type CwTabsVariant = 'underline' | 'pill';
</script>

<script lang="ts" generics="T extends string">
	import { cwTabAfterKey, cwTabsScrollLeft } from './cwTabs.js';

	interface Props {
		/** The tabs, in order. */
		tabs: CwTabItem<T>[];
		/** Name of the row of tabs for screen readers ("Readings"). */
		label: string;
		/** Id of the open tab. Bindable. Without it the first enabled tab opens; links then mark none. */
		value?: T;
		/** Called with the id of the tab that was opened. Not called for links. */
		onchange?: (value: T) => void;
		/** Shown when the open tab has no `content` of its own, such as the open page under links. */
		children?: Snippet;
		variant?: CwTabsVariant;
		id?: string;
		class?: string;
	}

	let {
		tabs,
		label,
		value = $bindable(),
		onchange,
		children,
		variant = 'underline',
		id,
		class: className = ''
	}: Props = $props();

	const uid = $props.id();
	const tabsId = $derived(id ?? `cw-tabs-${uid}`);
	const links = $derived(tabs.some((tab) => tab.href !== undefined));
	const enabled = $derived(tabs.filter((tab) => !tab.disabled));
	// Links only mark the page that is open, and that page is open whether or not its tab is disabled.
	const open = $derived(
		links
			? tabs.find((tab) => tab.id === value)
			: (enabled.find((tab) => tab.id === value) ?? enabled[0])
	);
	const content = $derived(open?.content ?? children);

	function show(tab: CwTabItem<T>) {
		if (tab.disabled || tab.id === open?.id) return;
		value = tab.id;
		onchange?.(tab.id);
	}

	function handleKeydown(event: KeyboardEvent, tab: CwTabItem<T>) {
		// Alt and the arrow keys are the browser's back and forward.
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		const position = enabled.findIndex((each) => each.id === tab.id);
		const next = cwTabAfterKey(event.key, position, enabled.length);
		if (next === undefined) return;
		event.preventDefault();
		show(enabled[next]);
		document.getElementById(`${tabsId}-${enabled[next].id}`)?.focus();
	}

	/** When a tab opens, and when sizes change: a phone is turned or the font arrives. */
	function keepOpenTabInSight(row: HTMLElement) {
		const tab = open && document.getElementById(`${tabsId}-${open.id}`);
		if (!tab) return;
		const observer = new ResizeObserver(() => {
			// Not `scrollIntoView`, which moves the page as well.
			row.scrollLeft = cwTabsScrollLeft(row, tab);
		});
		observer.observe(row);
		observer.observe(tab);
		return () => observer.disconnect();
	}
</script>

{#snippet face(tab: CwTabItem)}
	{#if typeof tab.icon === 'function'}
		<span class="cw-tabs__icon" aria-hidden="true">{@render tab.icon()}</span>
	{:else if tab.icon}
		<span
			class="cw-tabs__icon cw-tabs__icon--image"
			style={`--cw-tabs-icon:url("${tab.icon}")`}
			aria-hidden="true"
		></span>
	{/if}
	{tab.label}
	{#if tab.badge}
		<span class="cw-tabs__badge">{@render tab.badge()}</span>
	{/if}
{/snippet}

<div {id} class="cw-tabs {className}">
	{#if links}
		<nav
			class="cw-tabs__row cw-tabs__row--{variant}"
			aria-label={label}
			{@attach keepOpenTabInSight}
		>
			{#each tabs as tab (tab.id)}
				<a
					id={`${tabsId}-${tab.id}`}
					class="cw-tabs__tab"
					class:cw-tabs__tab--open={tab.id === open?.id}
					class:cw-tabs__tab--disabled={tab.disabled}
					href={tab.disabled ? undefined : tab.href}
					role={tab.disabled ? 'link' : undefined}
					aria-disabled={tab.disabled || undefined}
					aria-current={tab.id === open?.id ? 'page' : undefined}
				>
					{@render face(tab)}
				</a>
			{/each}
		</nav>
		{#if content}
			<div class="cw-tabs__panel">{@render content()}</div>
		{/if}
	{:else}
		<div
			class="cw-tabs__row cw-tabs__row--{variant}"
			role="tablist"
			aria-label={label}
			{@attach keepOpenTabInSight}
		>
			{#each tabs as tab (tab.id)}
				<button
					type="button"
					id={`${tabsId}-${tab.id}`}
					class="cw-tabs__tab"
					class:cw-tabs__tab--open={tab.id === open?.id}
					class:cw-tabs__tab--disabled={tab.disabled}
					disabled={tab.disabled}
					role="tab"
					aria-selected={tab.id === open?.id}
					aria-controls={content && tab.id === open?.id ? `${tabsId}-${tab.id}-panel` : undefined}
					tabindex={tab.id === open?.id ? 0 : -1}
					onclick={() => show(tab)}
					onkeydown={(event) => handleKeydown(event, tab)}
				>
					{@render face(tab)}
				</button>
			{/each}
		</div>
		{#if content}
			<div
				id={open ? `${tabsId}-${open.id}-panel` : undefined}
				class="cw-tabs__panel"
				role="tabpanel"
				aria-labelledby={open ? `${tabsId}-${open.id}` : undefined}
				tabindex="0"
			>
				{@render content()}
			</div>
		{/if}
	{/if}
</div>

<style>
	.cw-tabs {
		min-width: 0;
	}

	/* Scrolls sideways when the tabs do not fit. `relative` for the tabs' `offsetLeft`. */
	.cw-tabs__row {
		position: relative;
		display: flex;
		gap: var(--cw-space-2);
		overflow-x: auto;
		scrollbar-width: none;
	}

	.cw-tabs__row--underline {
		border-bottom: 1px solid var(--cw-border-default);
	}

	.cw-tabs__tab {
		display: inline-flex;
		flex: none;
		align-items: center;
		gap: var(--cw-space-2);
		min-height: 2.75rem;
		padding: 0 var(--cw-space-4);
		font-family: var(--cw-font-family);
		font-size: var(--cw-text-base);
		font-weight: var(--cw-font-medium);
		color: var(--cw-text-secondary);
		text-decoration: none;
		white-space: nowrap;
		background-color: transparent;
		border: 0;
		cursor: pointer;
		touch-action: manipulation;
		transition:
			background-color var(--cw-duration-fast) var(--cw-ease-default),
			box-shadow var(--cw-duration-fast) var(--cw-ease-default),
			color var(--cw-duration-fast) var(--cw-ease-default);
	}

	/* Inside the tab: the row cuts off a ring around it. */
	.cw-tabs__tab:focus-visible {
		outline-offset: calc(-1 * var(--cw-focus-ring-width));
	}

	.cw-tabs__row--pill > .cw-tabs__tab {
		min-height: var(--cw-control-h-md);
		padding: 0 var(--cw-space-3);
		border-radius: var(--cw-radius-md);
	}

	@media (hover: hover) {
		.cw-tabs__tab:hover {
			color: var(--cw-text-primary);
		}

		.cw-tabs__row--underline > .cw-tabs__tab:hover {
			box-shadow: inset 0 -3px 0 var(--cw-border-default);
		}

		.cw-tabs__row--pill > .cw-tabs__tab:hover {
			background-color: var(--cw-bg-elevated);
		}

		.cw-tabs__row > .cw-tabs__tab--disabled:hover {
			background-color: transparent;
			box-shadow: none;
		}
	}

	.cw-tabs__row > .cw-tabs__tab--open {
		color: var(--cw-text-primary);
	}

	.cw-tabs__row--underline > .cw-tabs__tab--open,
	.cw-tabs__row--underline > .cw-tabs__tab--open:hover {
		box-shadow: inset 0 -3px 0 var(--cw-accent);
	}

	.cw-tabs__row--pill > .cw-tabs__tab--open,
	.cw-tabs__row--pill > .cw-tabs__tab--open:hover {
		background-color: var(--cw-bg-muted);
	}

	.cw-tabs__row > .cw-tabs__tab--disabled,
	.cw-tabs__row > .cw-tabs__tab--disabled:hover {
		color: var(--cw-text-secondary);
		cursor: not-allowed;
		opacity: var(--cw-opacity-disabled);
	}

	.cw-tabs__badge {
		display: inline-flex;
		flex: none;
		align-items: center;
		font-variant-numeric: tabular-nums;
	}

	.cw-tabs__icon {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 1.25rem;
		height: 1.25rem;
	}

	.cw-tabs__icon--image {
		background-color: currentColor;
		-webkit-mask: var(--cw-tabs-icon) center / contain no-repeat;
		mask: var(--cw-tabs-icon) center / contain no-repeat;
	}

	.cw-tabs__icon > :global(svg) {
		width: 100%;
		height: 100%;
	}

	/* Forced colours drop the line and the fill that mark the open tab, and the icon's colour. */
	@media (forced-colors: active) {
		.cw-tabs__row > .cw-tabs__tab--open,
		.cw-tabs__row > .cw-tabs__tab--open:hover {
			forced-color-adjust: none;
			color: HighlightText;
			background-color: Highlight;
			box-shadow: none;
		}

		.cw-tabs__row > .cw-tabs__tab--disabled:not(.cw-tabs__tab--open) {
			color: GrayText;
			opacity: 1;
		}

		.cw-tabs__icon--image {
			forced-color-adjust: preserve-parent-color;
		}
	}

	.cw-tabs__panel {
		min-width: 0;
		margin-top: var(--cw-space-4);
	}
</style>
