<script lang="ts" module>
	/** One entry in a {@link CwActionMenu}. */
	export interface CwActionMenuItem {
		/** Unique within the menu; the item's element id is `${menuId}-${id}`. */
		id: string;
		label: string;
		/** URL of a one-colour SVG, drawn in the item's text colour. */
		icon?: string;
		/** `danger` for destructive actions (delete, remove). Default `default`. */
		tone?: 'default' | 'danger';
		disabled?: boolean;
		/** Runs after the menu has closed and focus is back on the ⋮ button. */
		onSelect: () => void;
	}

	/** Overridable text for {@link CwActionMenu}. Built in: English and Japanese, picked from `locale`. */
	export interface CwActionMenuLabels {
		/** Accessible name of the ⋮ button. Default "More actions". */
		trigger?: string;
	}
</script>

<script lang="ts">
	import { tick } from 'svelte';
	import moreVertIcon from '../icons/more_vert.svg?raw';
	import type { CwButtonVariant, CwSize } from '../types/index.js';
	import CwButton from './CwButton.svelte';
	import { cwActionMenuPosition } from './cwActionMenu.js';
	import { cwActionMenuText } from './cwActionMenuText.js';

	interface Props {
		/** The actions behind the ⋮ button, top to bottom. */
		items: CwActionMenuItem[];
		/** Native id of the ⋮ button. The list is `${id}-menu`. */
		id?: string;
		/** Look of the ⋮ button. Default `secondary`, to sit beside other row buttons. */
		variant?: CwButtonVariant;
		size?: CwSize;
		disabled?: boolean;
		/** BCP 47 locale that picks the built-in text ("ja-JP" → Japanese). */
		locale?: string;
		/** Overrides the built-in text. */
		labels?: CwActionMenuLabels;
		class?: string;
	}

	let {
		items,
		id,
		variant = 'secondary',
		size = 'sm',
		disabled = false,
		locale,
		labels = {},
		class: className = ''
	}: Props = $props();

	const l = $derived({ ...cwActionMenuText(locale), ...labels });
	const uid = $props.id();
	const menuId = $derived(id ?? `cw-action-menu-${uid}`);

	let open = $state(false);
	let rootRef = $state<HTMLSpanElement | null>(null);
	let menuRef = $state<HTMLDivElement | null>(null);
	let menuStyle = $state('');

	function trigger(): HTMLButtonElement | null {
		return rootRef?.querySelector<HTMLButtonElement>('.cw-action-menu__trigger') ?? null;
	}

	function enabledItems(): HTMLButtonElement[] {
		return menuRef
			? Array.from(menuRef.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)'))
			: [];
	}

	function place() {
		const button = trigger();
		if (!open || !button || !menuRef) return;
		const { left, top } = cwActionMenuPosition(
			button.getBoundingClientRect(),
			{ width: menuRef.offsetWidth, height: menuRef.offsetHeight },
			{ width: window.innerWidth, height: window.innerHeight }
		);
		menuStyle = `left:${left}px;top:${top}px;`;
	}

	async function show(focus: 'first' | 'last' = 'first') {
		if (disabled || items.length === 0) return;
		open = true;
		await tick();
		place();
		const enabled = enabledItems();
		(focus === 'first' ? enabled[0] : enabled[enabled.length - 1])?.focus();
	}

	function close(returnFocus = false) {
		if (!open) return;
		open = false;
		if (returnFocus) trigger()?.focus();
	}

	function choose(item: CwActionMenuItem) {
		if (item.disabled) return;
		// Focus goes back to the ⋮ button first, so a dialog the action opens
		// hands focus back there when it closes.
		close(true);
		item.onSelect();
	}

	function handleTriggerKeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			void show(event.key === 'ArrowDown' ? 'first' : 'last');
		}
	}

	function handleMenuKeydown(event: KeyboardEvent) {
		const enabled = enabledItems();
		const index = enabled.indexOf(document.activeElement as HTMLButtonElement);
		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault();
				enabled[(index + 1) % enabled.length]?.focus();
				break;
			case 'ArrowUp':
				event.preventDefault();
				enabled[(index - 1 + enabled.length) % enabled.length]?.focus();
				break;
			case 'Home':
				event.preventDefault();
				enabled[0]?.focus();
				break;
			case 'End':
				event.preventDefault();
				enabled[enabled.length - 1]?.focus();
				break;
			case 'Escape':
				event.preventDefault();
				event.stopPropagation();
				close(true);
				break;
			case 'Tab':
				close();
				break;
		}
	}

	$effect(() => {
		if (!open) return;
		// Close on an outside press without swallowing it, so the press still
		// reaches what the user pressed.
		const handlePointerDown = (event: PointerEvent) => {
			if (rootRef && !rootRef.contains(event.target as Node)) close();
		};
		const handleViewportChange = () => place();
		document.addEventListener('pointerdown', handlePointerDown, true);
		window.addEventListener('resize', handleViewportChange);
		window.addEventListener('scroll', handleViewportChange, true);
		return () => {
			document.removeEventListener('pointerdown', handlePointerDown, true);
			window.removeEventListener('resize', handleViewportChange);
			window.removeEventListener('scroll', handleViewportChange, true);
		};
	});
</script>

<span bind:this={rootRef} class="cw-action-menu {className}">
	<CwButton
		{id}
		{variant}
		{size}
		{disabled}
		type="button"
		class="cw-action-menu__trigger"
		aria-label={l.trigger}
		aria-haspopup="menu"
		aria-expanded={open}
		aria-controls={open ? `${menuId}-menu` : undefined}
		onclick={() => (open ? close() : show())}
		onkeydown={handleTriggerKeydown}
	>
		<span class="cw-action-menu__dots" aria-hidden="true">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- bundled icon file -->
			{@html moreVertIcon}
		</span>
	</CwButton>

	{#if open}
		<div
			bind:this={menuRef}
			id={`${menuId}-menu`}
			class="cw-action-menu__list"
			role="menu"
			tabindex="-1"
			aria-label={l.trigger}
			style={menuStyle}
			onkeydown={handleMenuKeydown}
		>
			{#each items as item (item.id)}
				<button
					type="button"
					id={`${menuId}-${item.id}`}
					class="cw-action-menu__item"
					class:cw-action-menu__item--danger={item.tone === 'danger'}
					role="menuitem"
					tabindex="-1"
					disabled={item.disabled}
					onclick={() => choose(item)}
				>
					{#if item.icon}
						<span
							class="cw-action-menu__icon"
							style={`--cw-action-menu-icon:url("${item.icon}")`}
							aria-hidden="true"
						></span>
					{/if}
					<span>{item.label}</span>
				</button>
			{/each}
		</div>
	{/if}
</span>

<style>
	.cw-action-menu {
		display: inline-flex;
		flex: none;
	}

	.cw-action-menu :global(.cw-action-menu__trigger) {
		min-width: var(--cw-control-h-sm);
		padding-inline: 0;
	}

	.cw-action-menu__dots {
		display: inline-flex;
		width: 1.125rem;
		height: 1.125rem;
	}

	.cw-action-menu__dots :global(svg) {
		width: 100%;
		height: 100%;
		fill: currentColor;
	}

	/* Fixed, so a table or card that scrolls cannot clip it. */
	.cw-action-menu__list {
		position: fixed;
		z-index: var(--cw-z-popover);
		min-width: 10rem;
		padding: var(--cw-space-1);
		background: var(--cw-popover-bg);
		border: 1px solid var(--cw-popover-border);
		border-radius: var(--cw-popover-radius);
		box-shadow: var(--cw-elevation-popover);
		text-align: start;
		white-space: nowrap;
	}

	.cw-action-menu__item {
		display: flex;
		align-items: center;
		gap: var(--cw-space-2);
		width: 100%;
		min-height: var(--cw-option-min-h);
		padding: var(--cw-space-2) var(--cw-space-3);
		background: none;
		border: none;
		border-radius: var(--cw-radius-md);
		font-family: var(--cw-font-family);
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-medium);
		color: var(--cw-text-primary);
		text-align: start;
		cursor: pointer;
		transition: background-color var(--cw-duration-fast) var(--cw-ease-default);
	}

	.cw-action-menu__item:hover:not(:disabled),
	.cw-action-menu__item:focus-visible {
		background-color: var(--cw-option-hover-bg);
	}

	.cw-action-menu__item:focus-visible {
		outline-offset: -2px;
	}

	.cw-action-menu__item:disabled {
		color: var(--cw-text-muted);
		cursor: not-allowed;
	}

	.cw-action-menu__item--danger:not(:disabled) {
		color: var(--cw-tone-danger-text);
	}

	.cw-action-menu__item--danger:hover:not(:disabled),
	.cw-action-menu__item--danger:focus-visible {
		background-color: var(--cw-tone-danger-bg-subtle);
	}

	.cw-action-menu__icon {
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		background-color: currentColor;
		-webkit-mask: var(--cw-action-menu-icon) center / contain no-repeat;
		mask: var(--cw-action-menu-icon) center / contain no-repeat;
	}
</style>
