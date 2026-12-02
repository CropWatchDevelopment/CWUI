<!--
	The status bar inside the left edge of a form control: red, green or blue
	(see cwFieldStatus). Hover it, or click or tap it (touch has no hover), for
	the message in a CwTooltip; Escape or a press elsewhere closes it. The side
	of the control flashes red when an error first appears.

	Place it inside a `position: relative` box that has exactly the control's
	outline, after the control, and give the control's text a left padding of
	`var(--cw-field-status-start)` so it clears the bar. Put `id` in the
	control's `aria-describedby`.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { CwSize } from '../types/index.js';
	import type { CwFieldStatus } from './cwFieldStatus.js';
	import CwTooltip from './CwTooltip.svelte';

	interface Props {
		/** What to show (from `cwFieldStatus`). Null shows nothing. */
		status: CwFieldStatus | null;
		/** id of the tooltip bubble: put it in the control's `aria-describedby`. */
		id: string;
		/** The control's size: sets how far the bar stays from the top and bottom. */
		size?: CwSize;
	}

	let { status, id, size = 'md' }: Props = $props();

	/* Tooltip held open by a click or tap on the bar. */
	let open = $state(false);
	/* A new overlay element per flash, so a second error restarts it. */
	let flashCount = $state(0);
	let flashing = $state(false);
	let hadError = false;

	$effect(() => {
		const hasError = status?.tone === 'danger';
		if (hasError && !hadError) {
			untrack(() => flashCount++);
			flashing = true;
		}
		hadError = hasError;
	});

	$effect(() => {
		if (!status) open = false;
	});
</script>

{#if status}
	<span class="cw-field-status cw-field-status--{size}">
		{#if flashing}
			{#key flashCount}
				<span class="cw-field-status__flash" aria-hidden="true" onanimationend={() => (flashing = false)}></span>
			{/key}
		{/if}
		<CwTooltip value={status.message} tone={status.tone} {id} bind:open class="cw-field-status__tip">
			<button
				type="button"
				class="cw-field-status__button cw-field-status__button--{status.tone}"
				class:cw-field-status__button--flash={flashing && status.tone === 'danger'}
				aria-label={status.name}
				onclick={() => (open = !open)}
			>
				<span class="cw-field-status__bar" aria-hidden="true"></span>
			</button>
		</CwTooltip>
	</span>
{/if}

<style>
	/* Covers the control's box; only the bar takes the pointer. */
	.cw-field-status {
		--_inset: 0.375rem;
		position: absolute;
		inset: 0;
		border-radius: var(--cw-field-status-radius, var(--cw-control-radius));
		pointer-events: none;
	}

	.cw-field-status--sm {
		--_inset: 0.3125rem;
	}

	/* CwTooltip's wrapper, laid out as the rail inside the left border. */
	.cw-field-status > :global(.cw-tooltip.cw-field-status__tip) {
		position: absolute;
		top: 1px;
		bottom: 1px;
		left: 1px;
		width: var(--cw-field-status-rail);
		pointer-events: auto;
	}

	.cw-field-status__button {
		--_bar: var(--cw-tone-info-border);
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		padding: 0;
		border: none;
		background: none;
		border-radius: var(--cw-field-status-radius, var(--cw-control-radius)) 0 0
			var(--cw-field-status-radius, var(--cw-control-radius));
		cursor: pointer;
		/* No double-tap zoom or tap delay on phones. */
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
	}

	/* The bar is thin; the area that takes a tap is not (WCAG 2.5.8). It
	   reaches a little into the text, only while a status shows. */
	.cw-field-status__button::before {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		left: -1px;
		width: max(100%, var(--cw-hit-target-min));
	}

	.cw-field-status__button--danger {
		--_bar: var(--cw-tone-danger-border);
	}

	.cw-field-status__button--success {
		--_bar: var(--cw-tone-success-border);
	}

	.cw-field-status__bar {
		position: absolute;
		top: var(--_inset);
		bottom: var(--_inset);
		left: 0.25rem;
		width: 0.5rem;
		border-radius: var(--cw-radius-full);
		background-color: var(--_bar);
		transition:
			box-shadow var(--cw-duration-fast) var(--cw-ease-default),
			top var(--cw-duration-fast) var(--cw-ease-default),
			bottom var(--cw-duration-fast) var(--cw-ease-default);
	}

	@media (hover: hover) {
		.cw-field-status__button:hover .cw-field-status__bar {
			top: calc(var(--_inset) - 0.125rem);
			bottom: calc(var(--_inset) - 0.125rem);
			box-shadow: 0 0 0 2px color-mix(in srgb, var(--_bar) 30%, transparent);
		}
	}

	.cw-field-status__button:focus-visible {
		outline: none;
	}

	.cw-field-status__button:focus-visible .cw-field-status__bar {
		box-shadow:
			0 0 0 2px var(--cw-control-bg),
			0 0 0 4px var(--cw-focus-ring-color);
	}

	/* ── Error flash ─────────────────────── */
	/* Red light washing in from the left side, twice (under 3 flashes a
	   second, WCAG 2.3.1). Reduced motion leaves only the red bar. */
	.cw-field-status__flash {
		--_flash: var(--cw-danger-500);
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background: linear-gradient(
			to right,
			color-mix(in srgb, var(--_flash) 75%, transparent),
			color-mix(in srgb, var(--_flash) 35%, transparent) 25%,
			transparent 60%
		);
		box-shadow: 0 0 0 1px var(--_flash);
		opacity: 0;
		pointer-events: none;
		animation: cw-field-status-flash 1s var(--cw-ease-out);
	}

	.cw-field-status__button--flash .cw-field-status__bar {
		animation: cw-field-status-bar-flash 1s var(--cw-ease-out);
	}

	@keyframes cw-field-status-flash {
		0%,
		45%,
		100% {
			opacity: 0;
		}
		15%,
		65% {
			opacity: 1;
		}
	}

	@keyframes cw-field-status-bar-flash {
		0%,
		45%,
		100% {
			box-shadow: 0 0 0 0 transparent;
		}
		15%,
		65% {
			box-shadow: 0 0 0.5rem 0.125rem color-mix(in srgb, var(--cw-danger-500) 80%, transparent);
		}
	}
</style>
