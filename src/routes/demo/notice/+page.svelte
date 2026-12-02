<script lang="ts">
	import { CwButton, CwCard, CwNotice } from '$lib/index.js';
	import DemoCodeExample from '../_components/DemoCodeExample.svelte';

	let fixed = $state(false);

	const example = `<script lang="ts">
\timport { CwButton, CwNotice } from '@cropwatchdevelopment/cwui';
<\/script>

<CwNotice tone="info">Readings arrive every 10 minutes.</CwNotice>

<CwNotice tone="warning" title="Fix these before saving" role="status">
	<ul>
		<li>Give the report a name.</li>
		<li>Pick at least one device.</li>
	</ul>
</CwNotice>

<CwNotice tone="danger" role="status">
\t35 °C is inside the alert zone. The reset value must be below 30 °C.
\t{#snippet actions()}
\t\t<CwButton variant="secondary" size="sm" onclick={useSuggestion}>Use 28 °C</CwButton>
\t{/snippet}
</CwNotice>

<!-- Your own icon, or none -->
<CwNotice>
\t{#snippet icon()}<svg viewBox="0 0 20 20">…</svg>{/snippet}
\tSends <strong>one alert</strong> when Temperature rises above <strong>30 °C</strong>.
</CwNotice>
<CwNotice tone="warning" icon={false}>No icon.</CwNotice>`;
</script>

<h2>CwNotice</h2>
<p class="demo-desc">
	A message panel inside a form or card: a note, information, success, a warning or a problem. Every
	tone but <code>neutral</code> has an icon built in; buttons go under the text in <code>actions</code>.
	CwRuleCondition and CwAlertLevels use it for their sentence, warnings and notes.
</p>

<section class="demo-section">
	<h3>Tones</h3>
	<div class="demo-stack">
		<CwNotice>A note: the neutral tone has no icon unless you give it one.</CwNotice>
		<CwNotice tone="info">Readings arrive every 10 minutes. The first one can take up to an hour.</CwNotice>
		<CwNotice tone="success">The rule is saved and runs on <strong>3 sensors</strong>.</CwNotice>
		<CwNotice tone="warning">“Too cold” and “Ideal” overlap from 4 to 5 °C. Readings there are marked twice.</CwNotice>
		<CwNotice tone="danger">The gateway has not reported for 2 hours.</CwNotice>
	</div>
</section>

<section class="demo-section">
	<h3>With a title</h3>
	<div class="demo-stack">
		<CwNotice tone="danger" title="The device could not be deleted">
			<p>It still sends readings to 2 rules. Remove it from those rules first.</p>
		</CwNotice>
		<CwNotice tone="warning" title="Fix these before saving" role="status">
			<ul>
				<li>Give the report a name.</li>
				<li>Pick at least one device.</li>
			</ul>
		</CwNotice>
		<CwNotice tone="info" title="No devices yet" />
	</div>
</section>

<section class="demo-section">
	<h3>With an action</h3>
	<p class="demo-hint">
		<code>role="status"</code> makes a screen reader announce it when it appears or changes.
	</p>
	{#if fixed}
		<CwNotice tone="success" role="status">The reset value is now 28 °C.</CwNotice>
	{:else}
		<CwNotice tone="danger" role="status">
			35 °C is inside the alert zone. The reset value must be below 30 °C, or the rule would alert again
			on every reading.
			{#snippet actions()}
				<CwButton variant="secondary" size="sm" onclick={() => (fixed = true)}>Use 28 °C</CwButton>
			{/snippet}
		</CwNotice>
	{/if}
	{#if fixed}
		<div><CwButton variant="ghost" size="sm" onclick={() => (fixed = false)}>Show the problem again</CwButton></div>
	{/if}
</section>

<section class="demo-section">
	<h3>Own icon, no icon, quiet text</h3>
	<CwCard>
		<div class="demo-stack">
			<CwNotice>
				{#snippet icon()}
					<svg viewBox="0 0 20 20" fill="none">
						<path
							d="M10 3a4.5 4.5 0 0 0-4.5 4.5c0 3.5-1.5 4.75-1.5 4.75h12s-1.5-1.25-1.5-4.75A4.5 4.5 0 0 0 10 3zM8.25 15.25a1.9 1.9 0 0 0 3.5 0"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
				{/snippet}
				Sends <strong>one alert</strong> when Temperature rises above <strong>30 °C</strong>. Then it stays
				quiet until the reading is back below <strong>28 °C</strong>.
			</CwNotice>
			<CwNotice tone="warning" icon={false}>A warning without its icon.</CwNotice>
			<CwNotice muted>Fill in the values to see what the rule will do.</CwNotice>
		</div>
	</CwCard>
	<DemoCodeExample code={example} title="CwNotice example" />
</section>

<style>
	.demo-stack {
		display: grid;
		gap: var(--cw-space-3);
	}
</style>
