<script lang="ts">
	import type { CwLanguageOption } from '../types/index.js';
	import CwLanguageIcon from './CwLanguageIcon.svelte';
	import { cwLanguageText } from './cwLanguageText.js';

	interface Props {
		/** Each `label` in its own language ("日本語", "Español"). */
		options: CwLanguageOption[];
		/** The language in use, marked as chosen. Leave it out to ask without a preset answer. */
		locale?: string;
		onchoose: (locale: string) => void | Promise<void>;
		/**
		 * The heading. Default: the word "Language" in every offered language,
		 * for a person whose language is not known yet.
		 */
		title?: string;
		class?: string;
	}

	let { options, locale, onchoose, title, class: className = '' }: Props = $props();

	const uid = $props.id();
	const words = $derived([...new Set(options.map((each) => cwLanguageText(each.locale).language))]);
	let choosing = $state(false);

	async function choose(option: CwLanguageOption) {
		if (choosing) return;
		choosing = true;
		try {
			await onchoose(option.locale);
		} finally {
			choosing = false;
		}
	}
</script>

<section class={['cw-language-choice', className]} aria-labelledby="{uid}-title">
	<h2 id="{uid}-title" class="cw-language-choice__title">
		<CwLanguageIcon class="cw-language-choice__icon" />
		<span>{title ?? words.join(' · ')}</span>
	</h2>
	<div class="cw-language-choice__options">
		{#each options as option (option.locale)}
			<button
				type="button"
				class="cw-language-choice__option"
				lang={option.locale}
				aria-pressed={locale === undefined ? undefined : locale === option.locale}
				disabled={option.disabled || choosing}
				onclick={() => void choose(option)}
			>
				{option.label}
			</button>
		{/each}
	</div>
</section>

<style>
	.cw-language-choice {
		display: grid;
		gap: var(--cw-space-4);
		font-family: var(--cw-font-family);
		color: var(--cw-text-primary);
	}

	.cw-language-choice__title {
		display: grid;
		justify-items: center;
		gap: var(--cw-space-2);
		margin: 0;
		font-size: var(--cw-text-base);
		font-weight: var(--cw-font-medium);
		text-align: center;
	}

	.cw-language-choice__title :global(.cw-language-choice__icon) {
		width: 2.5rem;
		height: 2.5rem;
	}

	.cw-language-choice__options {
		display: grid;
		gap: var(--cw-space-3);
	}

	.cw-language-choice__option {
		min-height: 3.5rem;
		padding: var(--cw-space-2) var(--cw-space-4);
		border: 1px solid var(--cw-control-border);
		border-radius: var(--cw-control-radius);
		background-color: var(--cw-control-bg);
		color: var(--cw-control-text);
		font: inherit;
		font-size: var(--cw-text-lg);
		font-weight: var(--cw-font-medium);
		cursor: pointer;
		transition: border-color var(--cw-duration-fast) var(--cw-ease-default);
	}

	.cw-language-choice__option:hover:not(:disabled),
	.cw-language-choice__option[aria-pressed='true'] {
		border-color: var(--cw-focus-ring-color);
	}

	.cw-language-choice__option:focus-visible {
		outline: var(--cw-focus-ring-width) solid var(--cw-focus-ring-color);
		outline-offset: 2px;
	}

	.cw-language-choice__option:disabled {
		cursor: progress;
		opacity: 0.7;
	}
</style>
