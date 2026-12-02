<script lang="ts" module>
	export type CwTooltipPosition = 'top' | 'bottom' | 'left' | 'right';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { CwTone } from '../types/index.js';
	import { cwTooltipShift, cwVisibleArea } from './cwTooltipPlacement.js';

	interface Props {
		/** Tooltip text content */
		value: string;
		/** Placement relative to trigger */
		position?: CwTooltipPosition;
		/** Colour tone */
		tone?: CwTone;
		/**
		 * Keeps the bubble shown without hover or focus. Bind it and toggle it
		 * from the trigger's click so a tap opens the tooltip on a touch screen
		 * (touch has no hover). Escape or a press anywhere outside the trigger
		 * sets it back to `false`.
		 */
		open?: boolean;
		/** id of the bubble, for an `aria-describedby` outside the tooltip. Generated when left out. */
		id?: string;
		/** Wrapped trigger content */
		children: Snippet;
		class?: string;
	}

	let {
		value,
		position = 'top',
		tone = 'info',
		open = $bindable(false),
		id,
		children,
		class: className = ''
	}: Props = $props();

	const uid = $props.id();
	const bubbleId = $derived(id ?? uid);
	const FOCUSABLE =
		'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

	let wrapper = $state<HTMLSpanElement>();
	let bubble = $state<HTMLSpanElement>();
	let hovered = $state(false);
	let focused = $state(false);
	const visible = $derived(open || hovered || focused);
	/* px the bubble slides along the trigger to stay on screen and out of any
	   clipping ancestor (a trigger at the edge of a card or the page). */
	let shift = $state(0);

	// Effects run after the DOM update, so the bubble is already displayed
	// and measurable here. Re-measured when the text changes while it is open.
	$effect(() => {
		if (!visible || !wrapper || !bubble) {
			shift = 0;
			return;
		}
		void value;
		shift = cwTooltipShift(
			position,
			wrapper.getBoundingClientRect(),
			{ width: bubble.offsetWidth, height: bubble.offsetHeight },
			cwVisibleArea(wrapper)
		);
	});

	/* A touch fires pointerenter on press and pointerleave on release, which
	   would flash the bubble for an instant. Touch opens it through `open`. */
	function handlePointerEnter(event: PointerEvent) {
		if (event.pointerType !== 'touch') hovered = true;
	}
	function handlePointerLeave(event: PointerEvent) {
		if (event.pointerType !== 'touch') hovered = false;
	}

	/* Keyboard focus shows the bubble. A click or tap that focuses a button
	   does not (it is not :focus-visible), or a second tap could not close it. */
	function handleFocusIn(event: FocusEvent) {
		const target = event.target;
		if (!(target instanceof Element)) return;
		try {
			focused = target.matches(':focus-visible');
		} catch {
			focused = true;
		}
	}
	function handleFocusOut(event: FocusEvent) {
		if (!wrapper?.contains(event.relatedTarget as Node | null)) focused = false;
	}

	$effect(() => {
		if (!open) return;
		function handlePointerDown(event: PointerEvent) {
			if (wrapper && !wrapper.contains(event.target as Node | null)) open = false;
		}
		window.addEventListener('pointerdown', handlePointerDown, true);
		return () => window.removeEventListener('pointerdown', handlePointerDown, true);
	});

	/* Link the trigger to the bubble so screen readers announce the tooltip text
	   as its description (WCAG 1.3.1 / 4.1.2). */
	// bind:this + $effect rather than {@attach}: the peer range is svelte ^5.0.0
	// and attachments need 5.29+.
	$effect(() => {
		const trigger = wrapper?.querySelector<HTMLElement>(FOCUSABLE);
		if (!trigger) return;
		const describedBy = bubbleId;
		const existing = trigger.getAttribute('aria-describedby') ?? '';
		const ids = existing.split(/\s+/).filter(Boolean);
		if (ids.includes(describedBy)) return;
		trigger.setAttribute('aria-describedby', [...ids, describedBy].join(' '));
		return () => {
			const current = (trigger.getAttribute('aria-describedby') ?? '')
				.split(/\s+/)
				.filter((id) => id && id !== describedBy);
			if (current.length) trigger.setAttribute('aria-describedby', current.join(' '));
			else trigger.removeAttribute('aria-describedby');
		};
	});

	/* WCAG 1.4.13: the tooltip can be dismissed without moving pointer or focus. */
	function handleWindowKeydown(event: KeyboardEvent) {
		if (visible && event.key === 'Escape') {
			hovered = false;
			focused = false;
			open = false;
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<span
	bind:this={wrapper}
	class="cw-tooltip {className}"
	onpointerenter={handlePointerEnter}
	onpointerleave={handlePointerLeave}
	onfocusin={handleFocusIn}
	onfocusout={handleFocusOut}
>
	{@render children()}

	<!-- Always in the DOM so aria-describedby resolves; only shown while visible. -->
	<span
		bind:this={bubble}
		id={bubbleId}
		class="cw-tooltip__bubble cw-tooltip__bubble--{position} cw-tooltip__bubble--{tone}"
		class:cw-tooltip__bubble--visible={visible}
		style:--cw-tooltip-shift="{shift}px"
		role="tooltip"
	>
		{value}
		<span class="cw-tooltip__arrow" aria-hidden="true"></span>
	</span>
</span>

<style>
	.cw-tooltip {
		position: relative;
		display: inline-flex;
	}

	/* ── Bubble ──────────────────────────── */
	.cw-tooltip__bubble {
		--cw-tooltip-offset: var(--cw-space-2);
		--cw-tooltip-arrow: var(--cw-space-2);
		position: absolute;
		z-index: var(--cw-z-tooltip);
		padding: var(--cw-space-1) var(--cw-space-2);
		font-size: var(--cw-text-xs);
		font-weight: var(--cw-font-medium);
		line-height: var(--cw-leading-tight);
		/* One line for short text; long text wraps at the max width. */
		width: max-content;
		max-width: min(var(--cw-tooltip-max-width, 20rem), calc(100vw - 2 * var(--cw-space-2)));
		overflow-wrap: break-word;
		/* Not inherited from the trigger's surroundings (a right-aligned or
		   no-wrap line, an uppercase label). */
		white-space: normal;
		text-align: start;
		text-transform: none;
		letter-spacing: normal;
		border-radius: var(--cw-radius-md);
		box-shadow: var(--cw-elevation-popover);
		display: none;
	}

	.cw-tooltip__bubble--visible {
		display: block;
		/* Animate the individual `scale` property so the positioning
		   `translate` below is never overwritten. */
		animation: cw-tooltip-in var(--cw-duration-fast) var(--cw-ease-out);
	}

	/* Invisible bridge across the offset gap so the pointer can move onto the
	   bubble without it closing (WCAG 1.4.13 hoverable). */
	.cw-tooltip__bubble::before {
		content: '';
		position: absolute;
		inset: calc(var(--cw-tooltip-offset) * -1);
		z-index: -1;
	}

	@keyframes cw-tooltip-in {
		from {
			opacity: 0;
			scale: 0.95;
		}
		to {
			opacity: 1;
			scale: 1;
		}
	}

	/* ── Position ────────────────────────── */
	/* Centred on the trigger, then slid by --cw-tooltip-shift to stay in view. */
	.cw-tooltip__bubble--top {
		bottom: calc(100% + var(--cw-tooltip-offset));
		left: 50%;
		translate: calc(-50% + var(--cw-tooltip-shift, 0px)) 0;
	}
	.cw-tooltip__bubble--bottom {
		top: calc(100% + var(--cw-tooltip-offset));
		left: 50%;
		translate: calc(-50% + var(--cw-tooltip-shift, 0px)) 0;
	}
	.cw-tooltip__bubble--left {
		right: calc(100% + var(--cw-tooltip-offset));
		top: 50%;
		translate: 0 calc(-50% + var(--cw-tooltip-shift, 0px));
	}
	.cw-tooltip__bubble--right {
		left: calc(100% + var(--cw-tooltip-offset));
		top: 50%;
		translate: 0 calc(-50% + var(--cw-tooltip-shift, 0px));
	}

	/* ── Arrow ───────────────────────────── */
	/* Stays pointing at the trigger when the bubble slides, inside its corners. */
	.cw-tooltip__arrow {
		--cw-tooltip-arrow-at: clamp(
			var(--cw-tooltip-arrow),
			50% - var(--cw-tooltip-shift, 0px),
			100% - var(--cw-tooltip-arrow)
		);
		position: absolute;
		width: var(--cw-tooltip-arrow);
		height: var(--cw-tooltip-arrow);
		background: inherit;
		transform: rotate(45deg);
	}

	.cw-tooltip__bubble--top .cw-tooltip__arrow {
		bottom: calc(var(--cw-tooltip-arrow) / -2);
		left: var(--cw-tooltip-arrow-at);
		margin-left: calc(var(--cw-tooltip-arrow) / -2);
	}
	.cw-tooltip__bubble--bottom .cw-tooltip__arrow {
		top: calc(var(--cw-tooltip-arrow) / -2);
		left: var(--cw-tooltip-arrow-at);
		margin-left: calc(var(--cw-tooltip-arrow) / -2);
	}
	.cw-tooltip__bubble--left .cw-tooltip__arrow {
		right: calc(var(--cw-tooltip-arrow) / -2);
		top: var(--cw-tooltip-arrow-at);
		margin-top: calc(var(--cw-tooltip-arrow) / -2);
	}
	.cw-tooltip__bubble--right .cw-tooltip__arrow {
		left: calc(var(--cw-tooltip-arrow) / -2);
		top: var(--cw-tooltip-arrow-at);
		margin-top: calc(var(--cw-tooltip-arrow) / -2);
	}

	/* ── Tone colours ────────────────────── */
	.cw-tooltip__bubble--primary {
		background-color: var(--cw-tone-primary-solid-bg);
		color: var(--cw-tone-primary-solid-text);
	}
	.cw-tooltip__bubble--secondary {
		background-color: var(--cw-tone-secondary-solid-bg);
		color: var(--cw-tone-secondary-solid-text);
	}
	.cw-tooltip__bubble--info {
		background-color: var(--cw-tone-info-solid-bg);
		color: var(--cw-tone-info-solid-text);
	}
	.cw-tooltip__bubble--warning {
		background-color: var(--cw-tone-warning-solid-bg);
		color: var(--cw-tone-warning-solid-text);
	}
	.cw-tooltip__bubble--danger {
		background-color: var(--cw-tone-danger-solid-bg);
		color: var(--cw-tone-danger-solid-text);
	}
	.cw-tooltip__bubble--success {
		background-color: var(--cw-tone-success-solid-bg);
		color: var(--cw-tone-success-solid-text);
	}
</style>
