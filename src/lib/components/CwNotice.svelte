<!--
	@component
	A message panel inside a form or card: a note (`neutral`), information,
	success, a warning or a problem (`danger`). Every tone but `neutral` has an
	icon built in; pass `icon` for your own, or `icon={false}` for none. A
	`title` goes in bold above the text, buttons or links under it in
	`actions`. With `role="status"` (or `alert`) a screen reader announces it
	when it appears or its text changes. Other attributes (`aria-live`,
	`data-*`) go on the panel.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { CwNoticeTone } from '../types/index.js';

	interface Props
		extends Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'id' | 'role' | 'hidden' | 'title' | 'children'> {
		tone?: CwNoticeTone;
		/** A short heading in bold above the text. */
		title?: string;
		/** Replaces the tone's icon (an inline SVG). `false` shows no icon. */
		icon?: Snippet | false;
		/** Buttons or links under the text. */
		actions?: Snippet;
		/** Quieter text, for a placeholder until there is something to say. */
		muted?: boolean;
		/** `status` (polite) or `alert` (urgent): announced when it appears or changes. */
		role?: 'status' | 'alert';
		/** Kept on the page but not shown, so a `status` is in place before it has something to say. */
		hidden?: boolean;
		id?: string;
		class?: string;
		/** The message. A notice with only a `title` needs none. */
		children?: Snippet;
	}

	let {
		tone = 'neutral',
		title,
		icon,
		actions,
		muted = false,
		role,
		hidden = false,
		id,
		class: className = '',
		children,
		...rest
	}: Props = $props();
</script>

<div
	{...rest}
	{id}
	class="cw-notice cw-notice--{tone} {className}"
	class:cw-notice--muted={muted}
	{role}
	{hidden}
>
	{#if icon}
		<span class="cw-notice__icon" aria-hidden="true">{@render icon()}</span>
	{:else if icon !== false && tone !== 'neutral'}
		<svg class="cw-notice__icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
			{#if tone === 'info'}
				<circle cx="10" cy="10" r="7.25" stroke="currentColor" stroke-width="1.5" />
				<path d="M10 9.25v4.5M10 6.5v.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
			{:else if tone === 'success'}
				<circle cx="10" cy="10" r="7.25" stroke="currentColor" stroke-width="1.5" />
				<path
					d="M7 10.25l2 2 4-4.5"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			{:else}
				<path
					d="M10 3.5l7 12.5H3l7-12.5zM10 8.5v3.5M10 14.25v.25"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			{/if}
		</svg>
	{/if}
	<div class="cw-notice__body">
		{#if title}
			<p class="cw-notice__title">{title}</p>
		{/if}
		{#if children}
			<div class="cw-notice__text">{@render children()}</div>
		{/if}
		{#if actions}
			<div class="cw-notice__actions">{@render actions()}</div>
		{/if}
	</div>
</div>

<style>
	.cw-notice {
		--_bg: var(--cw-bg-elevated);
		/* A thin edge keeps a neutral note visible on a surface of its own colour. */
		--_border: var(--cw-border-muted);
		--_icon: var(--cw-text-secondary);
		--_text: var(--cw-text-secondary);
		display: flex;
		align-items: flex-start;
		gap: var(--cw-space-3);
		margin: 0;
		padding: var(--cw-space-3) var(--cw-space-4);
		font-size: var(--cw-text-sm);
		line-height: var(--cw-leading-normal);
		color: var(--_text);
		background-color: var(--_bg);
		/* Drawn inside the box, so every tone has the same size. */
		box-shadow: inset 0 0 0 1px var(--_border);
		border-radius: var(--cw-control-radius);
	}

	.cw-notice--info {
		--_bg: var(--cw-tone-info-bg-subtle);
		--_border: var(--cw-tone-info-border);
		--_icon: var(--cw-tone-info-text);
		--_text: var(--cw-text-primary);
	}

	.cw-notice--success {
		--_bg: var(--cw-tone-success-bg-subtle);
		--_border: var(--cw-tone-success-border);
		--_icon: var(--cw-tone-success-text);
		--_text: var(--cw-text-primary);
	}

	.cw-notice--warning {
		--_bg: var(--cw-tone-warning-bg-subtle, var(--cw-bg-elevated));
		--_border: var(--cw-tone-warning-border, var(--cw-border-default));
		--_icon: var(--cw-tone-warning-text);
		--_text: var(--cw-text-primary);
	}

	.cw-notice--danger {
		--_bg: var(--cw-tone-danger-bg-subtle);
		--_border: var(--cw-tone-danger-border);
		--_icon: var(--cw-tone-danger-text);
		--_text: var(--cw-text-primary);
	}

	.cw-notice--muted {
		--_text: var(--cw-text-muted);
	}

	/* `display: flex` above would otherwise show a hidden one. */
	.cw-notice[hidden] {
		display: none;
	}

	.cw-notice__icon {
		display: inline-flex;
		flex-shrink: 0;
		width: 1.25rem;
		height: 1.25rem;
		margin-top: 1px;
		color: var(--_icon);
	}

	.cw-notice__icon :global(svg) {
		width: 100%;
		height: 100%;
	}

	.cw-notice__body {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--cw-space-1);
		min-width: 0;
	}

	.cw-notice__title {
		margin: 0;
		font-weight: var(--cw-font-semibold);
		color: var(--cw-text-primary);
	}

	.cw-notice__text {
		align-self: stretch;
	}

	/* Content that renders nothing (an `{#if}` that is false) leaves no gap. */
	.cw-notice__text:empty {
		display: none;
	}

	.cw-notice__text :global(strong) {
		font-weight: var(--cw-font-semibold);
		color: var(--cw-text-primary);
	}

	/* Defaults for the content, with no weight (:where), so any class wins. */
	:global(:where(.cw-notice__text) :where(p, ul, ol, dl)) {
		margin: 0;
	}

	:global(:where(.cw-notice__text) :where(ul, ol)) {
		padding-left: 1.25rem;
	}

	:global(:where(.cw-notice__text > :is(p, ul, ol, dl, div) + :is(p, ul, ol, dl, div))) {
		margin-top: var(--cw-space-2);
	}

	.cw-notice__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--cw-space-2);
		margin-top: calc(0.625rem - var(--cw-space-1));
	}
</style>
