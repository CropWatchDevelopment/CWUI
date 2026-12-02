<script lang="ts">
	import {
		areAlertLevelsValid,
		CwAlertLevels,
		CwAlertPointsEditor,
		CwButton,
		CwCard,
		CwDropdown,
		CwRuleCondition,
		isRuleConditionValid
	} from '$lib/index.js';
	import type { CwAlertPointsValue } from '$lib/index.js';
	import DemoCodeExample from '../_components/DemoCodeExample.svelte';

	/* ── How CropWatch sets alert points ─────────────────────────────
	   The rule form: one CwRuleCondition per reading, joined by AND.
	   The report form: one CwAlertLevels. Both bind CwAlertPointsValue. */

	const resetGuide = 'https://kb.cropwatch.io/en/software/setting-up-alert-rules#trigger-and-reset';

	const readings = [
		{ label: 'Temperature (°C)', value: 'temperature_c', unit: '' },
		{ label: 'Humidity (%)', value: 'humidity', unit: '%' },
		{ label: 'CO₂ (ppm)', value: 'co2', unit: 'ppm' },
		{ label: 'Soil moisture (%)', value: 'moisture', unit: '%' }
	];

	interface RuleCondition {
		id: number;
		reading: string;
		value: CwAlertPointsValue;
	}

	const limit = (id: string, condition: 'lessThan' | 'greaterThan' | '', value = '', reset = '') => ({
		id,
		name: '',
		color: '#3987e5',
		condition: condition || 'lessThan',
		value,
		min: '',
		max: '',
		reset
	});

	let nextConditionId = 3;
	let conditions = $state<RuleCondition[]>([
		{
			id: 1,
			reading: 'temperature_c',
			value: { unit: 'C', center: '0', points: [limit('limit-1', 'greaterThan', '30', '28')] }
		},
		{
			id: 2,
			reading: 'humidity',
			value: { unit: 'C', center: '0', points: [limit('limit-2', 'lessThan', '40', '45')] }
		}
	]);

	const canSaveRule = $derived(conditions.every((condition) => isRuleConditionValid(condition.value)));

	function addCondition() {
		const used = new Set(conditions.map((condition) => condition.reading));
		const reading = readings.find((option) => !used.has(option.value)) ?? readings[0];
		const id = nextConditionId++;
		conditions.push({
			id,
			reading: reading.value,
			value: { unit: 'C', center: '0', points: [limit(`limit-${id}`, '')] }
		});
	}

	let reportLevels = $state<CwAlertPointsValue>({
		unit: 'C',
		center: '0',
		points: [
			{ id: '1', name: 'Too cold', color: '#3987E5', condition: 'lessThan', value: '5', min: '', max: '' },
			{ id: '2', name: 'Ideal', color: '#199E70', condition: 'range', value: '', min: '18', max: '26' },
			{ id: '3', name: 'Too hot', color: '#DA5E2D', condition: 'greaterThan', value: '30', min: '', max: '' }
		]
	});

	const ruleFormExample = `<script lang="ts">
\timport { CwDropdown, CwRuleCondition, isRuleConditionValid } from '@cropwatchdevelopment/cwui';

\t// One condition per reading. All of them must be true at the same moment (AND);
\t// two limits on one reading (too cold or too hot) live in one condition.
\tlet conditions = $state([
\t\t{ reading: 'temperature_c', value: { unit: 'C', center: '0', points: [/* limit */] } }
\t]);
\tconst canSave = $derived(conditions.every((c) => isRuleConditionValid(c.value)));
<\/script>

{#each conditions as condition, index}
\t{#if index > 0}<span class="and">AND</span>{/if}
\t<CwRuleCondition
\t\tbind:value={condition.value}
\t\treadingName="Temperature"
\t\ttemperature={condition.reading === 'temperature_c'}
\t\thelpHref="https://kb.cropwatch.io/en/software/setting-up-alert-rules#trigger-and-reset"
\t>
\t\t{#snippet reading()}
\t\t\t<CwDropdown label="Reading" options={readings} bind:value={condition.reading} required />
\t\t{/snippet}
\t</CwRuleCondition>
{/each}`;

	const reportFormExample = `<script lang="ts">
\timport { areAlertLevelsValid, CwAlertLevels } from '@cropwatchdevelopment/cwui';

\tlet levels = $state({ unit: 'C', center: '0', points: [] });
<\/script>

<CwCard title="Alerts" elevated>
\t<p>Add alert conditions if this report should focus on specific changes.</p>
\t<CwAlertLevels bind:value={levels} />
</CwCard>
<button disabled={!areAlertLevelsValid(levels.points)}>Save</button>`;

	interface NormalizedAlertPoint {
		id: string;
		name: string;
		color: string;
		condition: string;
		value?: number | null;
		min?: number | null;
		max?: number | null;
		reset?: number | null;
	}

	function parseNumericInput(raw: string): number | null {
		const trimmed = raw.trim();
		if (!trimmed) return null;

		const parsed = Number(trimmed);
		return Number.isFinite(parsed) ? parsed : null;
	}

	function normalizeAlertPoints(value: CwAlertPointsValue): {
		center: number;
		points: NormalizedAlertPoint[];
	} {
		return {
			center: parseNumericInput(value.center) ?? 0,
			points: value.points.map((point) => {
				const base: NormalizedAlertPoint = {
					id: point.id,
					name: point.name,
					color: point.color,
					condition: point.condition
				};

				if (point.reset !== undefined) {
					base.reset = parseNumericInput(point.reset);
				}

				if (point.condition === 'range') {
					return {
						...base,
						min: parseNumericInput(point.min),
						max: parseNumericInput(point.max)
					};
				}

				return {
					...base,
					value: parseNumericInput(point.value)
				};
			})
		};
	}

	let alertPointsWithReset = $state<CwAlertPointsValue>({
		unit: 'C',
		center: '0',
		points: [
			{
				id: 'with-reset-1',
				name: 'Cold edge',
				color: '#da5e2d',
				condition: 'lessThan',
				value: '0',
				min: '',
				max: '',
				reset: '4'
			},
			{
				id: 'with-reset-2',
				name: 'Exact target',
				color: '#3987e5',
				condition: 'equals',
				value: '5',
				min: '',
				max: '',
				reset: ''
			},
			{
				id: 'with-reset-3',
				name: 'High temp alarm',
				color: '#d75987',
				condition: 'greaterThan',
				value: '10',
				min: '',
				max: '',
				reset: '0'
			}
		]
	});

	let alertPointsWithoutReset = $state<CwAlertPointsValue>({
		unit: 'C',
		center: '0',
		points: [
			{
				id: 'no-reset-1',
				name: 'Alert Point 1',
				color: '#da5e2d',
				condition: 'equals',
				value: '1.12',
				min: '',
				max: ''
			},
			{
				id: 'no-reset-2',
				name: 'Alert Point 2',
				color: '#3987e5',
				condition: 'range',
				value: '',
				min: '5',
				max: '10'
			},
			{
				id: 'no-reset-3',
				name: 'High temp alarm',
				color: '#d75987',
				condition: 'greaterThan',
				value: '30',
				min: '',
				max: ''
			}
		]
	});

	const normalizedWithReset = $derived.by(() => normalizeAlertPoints(alertPointsWithReset));
	const normalizedWithoutReset = $derived.by(() => normalizeAlertPoints(alertPointsWithoutReset));
	const outputJsonWithReset = $derived.by(() => JSON.stringify(normalizedWithReset, null, 2));
	const outputJsonWithoutReset = $derived.by(() =>
		JSON.stringify(normalizedWithoutReset, null, 2)
	);
	const SCRIPT_CLOSE = '</' + 'script>';

	const componentExample = `<script lang="ts">
\timport { CwAlertPointsEditor } from '@cropwatchdevelopment/cwui';
\timport type { CwAlertPointsValue } from '@cropwatchdevelopment/cwui';

\tlet alertPoints = $state<CwAlertPointsValue>({
\t\tunit: 'C',
\t\tcenter: '0',
\t\tpoints: []
\t});
${SCRIPT_CLOSE}

<CwAlertPointsEditor bind:value={alertPoints} />`;

	const resetExample = `<script lang="ts">
\timport { CwAlertPointsEditor } from '@cropwatchdevelopment/cwui';
\timport type { CwAlertPointsValue } from '@cropwatchdevelopment/cwui';

\t// 'reset' is optional — provide it to capture a hysteresis threshold
\t// for downstream rule evaluation. Existing rules without 'reset' still work.
\tlet alertPoints = $state<CwAlertPointsValue>({
\t\tunit: 'C',
\t\tcenter: '0',
\t\tpoints: [
\t\t\t{
\t\t\t\tid: 'high-temp',
\t\t\t\tname: 'High temp alarm',
\t\t\t\tcolor: '#d75987',
\t\t\t\tcondition: 'greaterThanOrEqual',
\t\t\t\tvalue: '100',
\t\t\t\tmin: '',
\t\t\t\tmax: '',
\t\t\t\treset: '22'  // alert clears at or below 22 °C
\t\t\t}
\t\t]
\t});
${SCRIPT_CLOSE}

<CwAlertPointsEditor bind:value={alertPoints} />`;

	const translationExample = `<script lang="ts">
\timport { CwAlertPointsEditor } from '@cropwatchdevelopment/cwui';
\timport type {
\t\tCwAlertPointsEditorText,
\t\tCwAlertPointsValue
\t} from '@cropwatchdevelopment/cwui';
\timport { t } from '$lib/i18n';

\tlet alertPoints = $state<CwAlertPointsValue>({
\t\tunit: 'C',
\t\tcenter: '0',
\t\tpoints: [
\t\t\t{
\t\t\t\tid: 'alert-demo-1',
\t\t\t\tname: t('alerts.points.coldEdge'),
\t\t\t\tcolor: '#da5e2d',
\t\t\t\tcondition: 'lessThanOrEqual',
\t\t\t\tvalue: '-2',
\t\t\t\tmin: '',
\t\t\t\tmax: ''
\t\t\t}
\t\t]
\t});

\tconst alertPointsText: CwAlertPointsEditorText = {
\t\tunitFieldLabel: t('alerts.labels.unit'),
\t\tcenterFieldLabel: t('alerts.labels.center'),
\t\tnameFieldLabel: t('alerts.labels.name'),
\t\tconditionFieldLabel: t('alerts.labels.condition'),
\t\tvalueFieldLabel: t('alerts.labels.value'),
\t\tminValueFieldLabel: t('alerts.labels.min'),
\t\tmaxValueFieldLabel: t('alerts.labels.max'),
\t\tcolorFieldLabel: t('alerts.labels.color'),
\t\taddAlertPointButton: t('alerts.actions.add'),
\t\tremovePointButton: t('alerts.actions.remove'),
\t\temptyTitle: t('alerts.empty.title'),
\t\temptyDescription: t('alerts.empty.description'),
\t\tfieldLabelWithUnit: (label, unit) =>
\t\t\tt('alerts.format.fieldWithUnit', { label, unit }),
\t\trequiredFieldError: (label) =>
\t\t\tt('alerts.validation.required', { label }),
\t\tinvalidPreviewNote: (count) =>
\t\t\tt('alerts.preview.invalidCount', { count }),
\t\toverlapPreviewNote: (count) =>
\t\t\tt('alerts.preview.overlapCount', { count }),
\t\tresetNeverHappensPreviewNote: (count) =>
\t\t\tt('alerts.preview.resetNeverHappensCount', { count }),
\t\tresetNeverHappensError: t('alerts.validation.resetNeverHappens'),
\t\tpointDescriptionEquals: (value, unit) =>
\t\t\tt('alerts.preview.equals', { value, unit }),
\t\tpointDescriptionRange: (min, max, unit) =>
\t\t\tt('alerts.preview.range', { min, max, unit }),
\t\tpointDescriptionLessThan: (value, unit) =>
\t\t\tt('alerts.preview.lessThan', { value, unit }),
\t\tpointDescriptionLessThanOrEqual: (value, unit) =>
\t\t\tt('alerts.preview.lessThanOrEqual', { value, unit }),
\t\tpointDescriptionGreaterThan: (value, unit) =>
\t\t\tt('alerts.preview.greaterThan', { value, unit }),
\t\tpointDescriptionGreaterThanOrEqual: (value, unit) =>
\t\t\tt('alerts.preview.greaterThanOrEqual', { value, unit }),
\t\tresetDescriptionWaitingForValue: t('alerts.preview.resetWaiting'),
\t\tresetDescriptionNotEquals: (value, unit) =>
\t\t\tt('alerts.preview.resetNotEquals', { value, unit }),
\t\tresetDescriptionLessThan: (value, unit) =>
\t\t\tt('alerts.preview.resetLessThan', { value, unit }),
\t\tresetDescriptionLessThanOrEqual: (value, unit) =>
\t\t\tt('alerts.preview.resetLessThanOrEqual', { value, unit }),
\t\tresetDescriptionGreaterThan: (value, unit) =>
\t\t\tt('alerts.preview.resetGreaterThan', { value, unit }),
\t\tresetDescriptionGreaterThanOrEqual: (value, unit) =>
\t\t\tt('alerts.preview.resetGreaterThanOrEqual', { value, unit }),
\t\toverlapError: (labels) =>
\t\t\tt('alerts.validation.overlap', { labels: labels.join(', ') })
\t};
${SCRIPT_CLOSE}

<CwAlertPointsEditor bind:value={alertPoints} text={alertPointsText} />`;
</script>

<h2>Alert points</h2>
<p class="demo-desc">
	How CropWatch sets alert points. A rule alerts on a reading with <code>CwRuleCondition</code>, one
	per reading. A report marks readings with <code>CwAlertLevels</code>. Both bind the same
	<code>CwAlertPointsValue</code>, so saved rules and reports keep loading. Each control has its own page
	with every option: <a href="/demo/rule-condition">Rule Condition</a> and
	<a href="/demo/alert-levels">Alert Levels</a>.
</p>

<section class="demo-section">
	<h3 class="demo-subhead">Rules: when should it alert?</h3>
	<p class="demo-desc">
		As on the CropWatch rule form: a condition per reading, joined by <strong>AND</strong>. Two limits
		on one reading (too cold <em>or</em> too hot) go in one condition with
		<em>Add a second limit</em>.
	</p>
	<CwCard title="3. When should it alert?" subtitle="Choose a reading and the value that should set off the alert.">
		<div class="ap-stack">
			{#each conditions as condition, index (condition.id)}
				{@const chosen = readings.find((option) => option.value === condition.reading) ?? readings[0]}
				{#if index > 0}
					<div class="ap-and">
						<span class="ap-and__pill">AND</span>
						<span>This condition must be true at the same moment</span>
					</div>
				{/if}
				<div class="ap-condition">
					<div class="ap-condition__header">
						<span>Condition {index + 1}</span>
						{#if conditions.length > 1}
							<CwButton variant="ghost" size="sm" onclick={() => conditions.splice(index, 1)}>Remove</CwButton>
						{/if}
					</div>
					<CwRuleCondition
						id="ap-rule-{condition.id}"
						bind:value={condition.value}
						readingName={chosen.label.replace(/\s*\(.*\)$/, '')}
						temperature={chosen.value === 'temperature_c'}
						unit={chosen.unit}
						helpHref={resetGuide}
					>
						{#snippet reading()}
							<CwDropdown
								id="ap-rule-{condition.id}-reading"
								label="Reading"
								options={readings}
								value={condition.reading}
								onchange={(next) => {
									condition.reading = next;
									condition.value = {
										unit: 'C',
										center: '0',
										points: [limit(`limit-${condition.id}`, '')]
									};
								}}
								required
							/>
						{/snippet}
					</CwRuleCondition>
				</div>
			{/each}
			<div>
				<CwButton variant="secondary" onclick={addCondition}>
					<svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
						<path d="M8 3.5v9M3.5 8h9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
					</svg>
					Add a condition on another reading
				</CwButton>
			</div>
			<p class="ap-hint">With more than one condition, all of them must be true at the same moment.</p>
		</div>
	</CwCard>
	<div class="demo-output">
		<h3>Can be saved: {canSaveRule ? 'yes' : 'no'} (<code>isRuleConditionValid</code> on every condition)</h3>
	</div>
	<DemoCodeExample code={ruleFormExample} title="Rule form example" />
</section>

<section class="demo-section">
	<h3 class="demo-subhead">Reports: alert levels</h3>
	<p class="demo-desc">
		As on the CropWatch report form: named, coloured levels that mark readings in the report.
	</p>
	<CwCard title="Alerts" elevated>
		<div class="ap-stack">
			<p class="ap-copy">Add alert conditions if this report should focus on specific changes.</p>
			<CwAlertLevels id="ap-report-levels" bind:value={reportLevels} />
		</div>
	</CwCard>
	<div class="demo-output">
		<h3>Can be saved: {areAlertLevelsValid(reportLevels.points) ? 'yes' : 'no'} (<code>areAlertLevelsValid</code>)</h3>
	</div>
	<DemoCodeExample code={reportFormExample} title="Report form example" />
</section>

<section class="demo-section ap-legacy">
	<h3 class="demo-subhead">Legacy: <code>CwAlertPointsEditor</code></h3>
	<p class="ap-legacy__notice">
		CropWatch no longer uses this editor: rules moved to <code>CwRuleCondition</code> and reports to
		<code>CwAlertLevels</code> in cwui 0.1.121. It is still exported so older code keeps working, and binds the
		same value, but new code should use the two controls above.
	</p>
<p class="demo-desc">
	Interactive number-line builder for alert points, thresholds, and ranges. The unit switch is visual-only, while the bound value and normalized output stay in Celsius.
</p>
<p class="demo-desc">
	All built-in labels, validation messages, empty states, and preview sentences can now be passed through the <code>text</code> prop. Rule names are still part of the bound <code>value.points[]</code> data, so translate those in your own state as well.
</p>
<p class="demo-desc">
	Each non-range rule also exposes an optional <code>reset</code> field for hysteresis. The preview draws that reset as the opposite side of the rule: <code>&gt;</code> resets with <code>&lt;</code>, <code>&gt;=</code> resets with <code>&lt;=</code>, and <code>=</code> resets anywhere that is not the trigger value.
</p>
</section>

<section class="demo-section">
	<h3 class="demo-subhead">Editor with <code>reset</code> on every point</h3>
	<p class="demo-desc">
		The reset lane uses the same colour as the trigger and a reset icon marker. The high-temp reset below is fully covered by the cold-edge trigger, so it surfaces a validation error.
	</p>
	<CwAlertPointsEditor bind:value={alertPointsWithReset} tickCount={1} />
</section>

<section class="demo-section">
	<h3 class="demo-subhead">Editor without <code>reset</code> on any point</h3>
	<p class="demo-desc">
		The same starting points, but with the <code>reset</code> property omitted. The editor hides the reset input entirely — the existing API stays unchanged.
	</p>
	<CwAlertPointsEditor bind:value={alertPointsWithoutReset} tickCount={1} />
</section>

<section class="demo-grid">
	<CwCard class="demo-panel" padded={false}>
		<article class="demo-panel__content">
			<div class="demo-panel__head">
				<div>
					<p class="demo-panel__eyebrow">Reactive output — with reset</p>
					<h3>Normalized object preview</h3>
				</div>
				<p>The <code>reset</code> field is forwarded as a Celsius number (or <code>null</code> when blank).</p>
			</div>

			<pre class="demo-code"><code>{outputJsonWithReset}</code></pre>
		</article>
	</CwCard>

	<CwCard class="demo-panel" padded={false}>
		<article class="demo-panel__content">
			<div class="demo-panel__head">
				<div>
					<p class="demo-panel__eyebrow">Reactive output — no reset</p>
					<h3>Normalized object preview</h3>
				</div>
				<p>No <code>reset</code> field is emitted because the source data never declared one.</p>
			</div>

			<pre class="demo-code"><code>{outputJsonWithoutReset}</code></pre>
		</article>
	</CwCard>

	<CwCard class="demo-panel" padded={false}>
		<article class="demo-panel__content">
			<div class="demo-panel__head">
				<div>
					<p class="demo-panel__eyebrow">Copy-paste starter</p>
					<h3>Basic usage</h3>
				</div>
				<p>Bind the full editor state, then normalize the Celsius-backed strings before sending them to an API.</p>
			</div>

			<DemoCodeExample code={componentExample} title="CwAlertPointsEditor example" />
		</article>
	</CwCard>

	<CwCard class="demo-panel" padded={false}>
		<article class="demo-panel__content">
			<div class="demo-panel__head">
				<div>
					<p class="demo-panel__eyebrow">Hysteresis</p>
					<h3>Optional reset value for rules</h3>
				</div>
				<p>Add <code>reset</code> on any non-range rule to record the value at which a downstream alarm engine should clear the alert.</p>
			</div>

			<DemoCodeExample code={resetExample} title="CwAlertPointsEditor reset example" />
		</article>
	</CwCard>

	<CwCard class="demo-panel" padded={false}>
		<article class="demo-panel__content">
			<div class="demo-panel__head">
				<div>
					<p class="demo-panel__eyebrow">Translation-ready</p>
					<h3>Pass every UI string through your i18n layer</h3>
				</div>
				<p>Use the <code>text</code> prop for the component copy, and keep translated rule names in <code>value.points[].name</code>.</p>
			</div>

			<DemoCodeExample code={translationExample} title="CwAlertPointsEditor i18n example" />
		</article>
	</CwCard>
</section>

<style>
	.ap-stack {
		display: grid;
		gap: var(--cw-space-4);
	}

	/* The CropWatch rule form's condition panel and AND joint. */
	.ap-condition {
		display: grid;
		gap: var(--cw-space-4);
		padding: var(--cw-space-5);
		border: 1px solid var(--cw-border-muted);
		border-radius: var(--cw-card-radius);
		background: var(--cw-bg-surface-elevated);
	}

	.ap-condition__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--cw-space-3);
		min-height: var(--cw-control-h-sm);
		font-size: var(--cw-text-xs);
		font-weight: var(--cw-font-semibold);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--cw-text-muted);
	}

	.ap-and {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--cw-space-2) var(--cw-space-3);
		padding: 0 var(--cw-space-5);
		font-size: var(--cw-text-xs);
		color: var(--cw-text-muted);
	}

	.ap-and__pill {
		display: inline-flex;
		align-items: center;
		height: 1.5rem;
		padding: 0 0.625rem;
		font-size: 0.6875rem;
		font-weight: var(--cw-font-bold);
		letter-spacing: 0.08em;
		color: var(--cw-text-inverse);
		background: var(--cw-accent);
		border-radius: var(--cw-radius-full);
	}

	.ap-hint {
		margin: 0;
		font-size: var(--cw-text-xs);
		color: var(--cw-text-muted);
	}

	.ap-copy {
		margin: 0;
		color: var(--cw-text-secondary);
	}

	.ap-legacy {
		padding-top: var(--cw-space-6);
		border-top: 1px solid var(--cw-border-muted);
	}

	.ap-legacy__notice {
		margin: 0 0 var(--cw-space-4);
		padding: var(--cw-space-3) var(--cw-space-4);
		border: 1px solid var(--cw-tone-warning-border);
		border-radius: var(--cw-radius-md);
		background: var(--cw-tone-warning-bg);
		color: var(--cw-text-primary);
		font-size: var(--cw-text-sm);
	}

	.demo-subhead {
		margin: 0 0 var(--cw-space-2);
		font-size: var(--cw-text-base);
		font-weight: var(--cw-font-semibold);
		color: var(--cw-text-primary);
	}
	:global(.demo-panel) {
		height: 100%;
	}

	:global(.demo-panel .cw-card__body) {
		padding: 0;
	}

	.demo-panel__content {
		display: grid;
		gap: var(--cw-space-4);
		padding: clamp(1rem, 2vw, 1.35rem);
	}

	.demo-panel__head {
		display: grid;
		gap: var(--cw-space-2);
	}

	.demo-panel__eyebrow {
		margin: 0 0 var(--cw-space-1);
		font-size: 0.72rem;
		font-weight: var(--cw-font-semibold);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--cw-accent-text);
	}

	.demo-panel__head p {
		margin: 0;
		color: var(--cw-text-secondary);
		font-size: var(--cw-text-sm);
		line-height: 1.6;
	}

	.demo-panel__head code {
		font-family: var(--cw-font-mono);
		font-size: 0.78rem;
	}

	.demo-code {
		margin: 0;
		padding: var(--cw-space-4);
		overflow-x: auto;
		border-radius: var(--cw-radius-md);
		border: 1px solid color-mix(in srgb, var(--cw-border-default) 74%, transparent);
		background: color-mix(in srgb, var(--cw-bg-base) 84%, black);
	}

	.demo-code code {
		font-family: var(--cw-font-mono);
		font-size: 0.8rem;
		line-height: 1.7;
		color: var(--cw-text-primary);
	}
</style>
