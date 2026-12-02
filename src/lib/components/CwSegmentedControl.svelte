<!--
	@component
	A short row of buttons that picks one of a few options, such as °C / °F or
	24 h / 7 days. Each option is a toggle button (`aria-pressed`) in a group
	named by `label`. `size` matches the height of CwButton and CwInput of the
	same size; `fill` spreads the options in equal columns across the width.
	Use `inset` when it sits inside another control, such as a CwInput's
	`rightSlot` (with `size="sm"`): it then has no border of its own.
-->
<script lang="ts" generics="T extends string">
	import type { CwSegmentedOption } from '../types/index.js';

	interface Props {
		/** The choices, in order. */
		options: CwSegmentedOption<T>[];
		/** The chosen option's value. Bindable. */
		value?: T;
		/** Called with the new value when another option is pressed. */
		onchange?: (value: T) => void;
		/** Name of the group for screen readers ("Unit"). */
		label: string;
		/** Outer height: 2rem, 2.5rem or 3rem, like the other controls. */
		size?: 'sm' | 'md' | 'lg';
		/** Full width, the options in equal columns (phones). */
		fill?: boolean;
		/** Sits inside another control (a CwInput's `rightSlot`): no border of its own. */
		inset?: boolean;
		disabled?: boolean;
		id?: string;
		class?: string;
	}

	let {
		options,
		value = $bindable(),
		onchange,
		label,
		size = 'md',
		fill = false,
		inset = false,
		disabled = false,
		id,
		class: className = ''
	}: Props = $props();

	function choose(next: T) {
		if (next === value) return;
		value = next;
		onchange?.(next);
	}
</script>

<span
	{id}
	class="cw-segmented cw-segmented--{size} {className}"
	class:cw-segmented--fill={fill}
	class:cw-segmented--inset={inset}
	role="group"
	aria-label={label}
>
	{#each options as option (option.value)}
		<button
			type="button"
			class="cw-segmented__option"
			class:cw-segmented__option--on={value === option.value}
			aria-pressed={value === option.value}
			aria-label={option.ariaLabel}
			disabled={disabled || option.disabled}
			onclick={() => choose(option.value)}
		>
			{option.label}
		</button>
	{/each}
</span>

<style>
	.cw-segmented {
		--_height: var(--cw-control-h-md);
		--_pad: var(--cw-space-3);
		--_font: var(--cw-text-sm);
		--_min: 2.75rem;
		display: inline-flex;
		flex-shrink: 0;
		gap: 2px;
		padding: 2px;
		/* A host such as CwInput's right side lets clicks through; these are buttons. */
		pointer-events: auto;
		background-color: var(--cw-bg-surface-elevated);
		border: 1px solid var(--cw-border-muted);
		border-radius: var(--cw-radius-md);
	}

	.cw-segmented--sm {
		--_height: var(--cw-control-h-sm);
		--_pad: var(--cw-space-2);
		--_font: var(--cw-text-xs);
		--_min: 2.125rem;
	}

	.cw-segmented--lg {
		--_height: var(--cw-control-h-lg);
		--_pad: var(--cw-space-4);
		--_min: 3.25rem;
	}

	.cw-segmented--fill {
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
		width: 100%;
	}

	.cw-segmented--inset {
		border-color: transparent;
	}

	.cw-segmented__option {
		/* The outer height less the frame: 2px padding and 1px border, twice. */
		height: calc(var(--_height) - 6px);
		min-width: var(--_min);
		padding: 0 var(--_pad);
		overflow: hidden;
		font-family: var(--cw-font-family);
		font-size: var(--_font);
		font-weight: var(--cw-font-semibold);
		color: var(--cw-text-secondary);
		white-space: nowrap;
		text-overflow: ellipsis;
		background-color: transparent;
		border: 0;
		border-radius: var(--cw-radius-sm);
		cursor: pointer;
		touch-action: manipulation;
		transition:
			background-color var(--cw-duration-fast) var(--cw-ease-default),
			color var(--cw-duration-fast) var(--cw-ease-default);
	}

	.cw-segmented--fill .cw-segmented__option {
		min-width: 0;
		padding: 0 var(--cw-space-2);
	}

	@media (hover: hover) {
		.cw-segmented__option:not(:disabled):not(.cw-segmented__option--on):hover {
			color: var(--cw-text-primary);
			background-color: var(--cw-bg-elevated);
		}
	}

	.cw-segmented__option--on {
		color: var(--cw-text-inverse);
		background-color: var(--cw-accent);
	}

	.cw-segmented__option:focus-visible {
		outline: 2px solid var(--cw-focus-ring-color);
		outline-offset: 1px;
	}

	.cw-segmented__option:disabled {
		cursor: not-allowed;
		opacity: var(--cw-opacity-disabled);
	}
</style>
