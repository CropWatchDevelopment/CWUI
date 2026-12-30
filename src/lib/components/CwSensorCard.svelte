<script lang="ts">
	import { useCwLocale } from '../i18n/cwLocaleContext.js';
	import { onDestroy, untrack } from 'svelte';
	import type { Snippet } from 'svelte';
	import CwDataIcon from './CwDataIcon.svelte';
	import CwDuration from './CwDuration.svelte';
	import CwExpandPanel from './CwExpandPanel.svelte';
	import { createCwAlarmScheduler } from './cwAlarmContext.svelte.js';
	import { useCwLocationCard } from './cwLocationCardContext.svelte.js';
	import { formatCwSensorValue, getCwSensorReadingIcon } from './cwSensorCardRows.js';
	import {
		isCwWithinTimeout,
		resolveCwDateTimeMs,
		resolveCwExpireAfterMinutes,
		resolveCwExpireAfterMs,
		resolveCwLastSeenAt
	} from '../utils/cwTimeout.js';
	import type { CwDateTimeInput, CwStatusDotStatus } from '../types/index.js';

	type IconContent = string | Snippet;

	interface CwSensorCardLabels {
		/** Badge text when `hasError` is `true`. */
		error?: string;
		/** Heading shown above the expanded details. */
		details?: string;
		/** Text shown when there is no detail content. */
		noDetails?: string;
		/** Text shown for a missing reading. */
		noValue?: string;
		/** Prefix for the stale "last seen" line. */
		lastSeen?: string;
		/** Suffix after the stale duration. */
		ago?: string;
	}

	interface Props {
		/** Sensor or device label shown in the panel header. */
		label?: string;
		/** Current sensor status before freshness overrides are applied. */
		status?: CwStatusDotStatus;
		/**
		 * When non-null (and not `false`), the card switches into an attention-grabbing
		 * error state: the primary/secondary readings are hidden and a warning-tinted
		 * card shows a red error badge in their place. Pass a string (e.g. a localized
		 * message) to use as the badge text; `true` falls back to a generic "SENSOR ERROR".
		 */
		hasError?: string | boolean | null;
		/**
		 * A short message that is not a sensor fault (e.g. "Device restarted"): a calm
		 * warning-toned line under the readings, which stay visible. Not shown while
		 * `hasError` is set.
		 */
		notice?: string | null;
		/** Bindable expanded state. */
		open?: boolean;
		/** Initial expanded state when no `open` prop has been set yet. */
		defaultExpanded?: boolean;
		/** Optional storage key used to persist the expanded state. */
		storageKey?: string;
		/** Primary reading value. */
		primaryValue?: number | null;
		/** Unit for the primary reading. */
		primaryUnit?: string;
		/** Optional icon for the primary reading. */
		primary_icon?: IconContent;
		/** Optional text override for the primary reading. When set, replaces the formatted number — useful for state values like ON/OFF. */
		primaryLabel?: string;
		/** Secondary reading value. */
		secondaryValue?: number | null;
		/** Unit for the secondary reading. */
		secondaryUnit?: string;
		/** Optional icon for the secondary reading. */
		secondary_icon?: IconContent;
		/** Optional text override for the secondary reading. When set, replaces the formatted number. */
		secondaryLabel?: string;
		/** Preferred freshness timestamp. */
		lastSeenAt?: CwDateTimeInput;
		/** Alias for `lastSeenAt`. */
		lastSeen?: CwDateTimeInput;
		/** PascalCase alias for `lastSeenAt`. */
		LastSeen?: CwDateTimeInput;
		/** Preferred freshness threshold in minutes. */
		expireAfterMinutes?: number;
		/** Alias for `expireAfterMinutes`. */
		alarmTimeoutMinutes?: number;
		/** PascalCase alias for `expireAfterMinutes`. */
		AlarmTimeoutMinutes?: number;
		/** Backwards-compatible freshness timestamp alias. */
		lastUpdated?: Date | string | number;
		/** Backwards-compatible freshness threshold alias. */
		expectedUpdateAfterMinutes?: number;
		/** Bindable freshness state for this sensor. */
		withinTimeout?: boolean | null;
		/** Details heading shown above the child content. */
		detailsHeading?: string;
		/** Optional content rendered in the expanded area. */
		children?: Snippet;
		/** Called when the sensor is expanded. */
		onExpand?: (label: string) => void;
		/** Called when the sensor is collapsed. */
		onCollapse?: (label: string) => void;
		/** Called when freshness crosses into the expired state. */
		onExpire?: (label: string) => void;
		/** Alias for `onExpire`. */
		alarmCallback?: (label: string) => void;
		/** PascalCase alias for `onExpire`. */
		AlarmCallback?: (label: string) => void;
		/** Called when freshness returns from expired to non-expired. */
		onTimeoutReset?: (label: string) => void;
		/** Called whenever the freshness state changes. */
		onWithinTimeoutChange?: (withinTimeout: boolean | null) => void;
		/** Shows skeleton readings until the first value arrives. */
		loading?: boolean;
		/** Heading level for the details heading (default 4). */
		detailsHeadingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
		/** Override display strings for i18n. */
		labels?: CwSensorCardLabels;
		/** Extra CSS class for the sensor panel root. */
		class?: string;
	}

	const STORAGE_PREFIX = 'cw-sensor-card-expand:';
	const locationCardContext = useCwLocationCard();
	const alarmScheduler = createCwAlarmScheduler();
	const sensorId = $props.id();

	let {
		label = 'Sensor',
		status = 'loading' as CwStatusDotStatus,
		hasError = null,
		notice = null,
		open = $bindable<boolean | undefined>(undefined),
		defaultExpanded = false,
		storageKey,
		primaryValue = null,
		primaryUnit = '°C',
		primary_icon = '',
		primaryLabel,
		secondaryValue = null,
		secondaryUnit = '%',
		secondary_icon = '',
		secondaryLabel,
		lastSeenAt,
		lastSeen,
		LastSeen,
		expireAfterMinutes,
		alarmTimeoutMinutes,
		AlarmTimeoutMinutes,
		lastUpdated,
		expectedUpdateAfterMinutes,
		withinTimeout = $bindable<boolean | null>(null),
		detailsHeading,
		children,
		onExpand,
		onCollapse,
		onExpire,
		alarmCallback,
		AlarmCallback,
		onTimeoutReset,
		onWithinTimeoutChange,
		loading = false,
		detailsHeadingLevel = 4,
		labels = {},
		class: className = ''
	}: Props = $props();

	const cwLocale = useCwLocale();

	const l = $derived({
		error: 'SENSOR ERROR',
		details: 'Details',
		noDetails: 'No detailed readings available yet.',
		noValue: 'N/A',
		lastSeen: 'Last seen',
		ago: 'ago',
		...labels
	});
	const resolvedDetailsHeading = $derived(detailsHeading ?? l.details);

	let hasResolvedInitialOpen = false;
	let lastReportedTimeoutState: boolean | null = null;
	let panelOpen = $state(false);
	let freshnessState = $state<boolean | null>(null);

	onDestroy(() => {
		alarmScheduler.clear();
		locationCardContext.removeSensor(sensorId);
	});

	const resolvedStorageKey = $derived(storageKey ?? label);
	const isOpenControlled = $derived(open !== undefined);
	const resolvedLastSeenAt = $derived(
		resolveCwLastSeenAt(lastSeenAt, lastSeen, LastSeen, lastUpdated)
	);
	const resolvedExpireAfterMinutes = $derived(
		resolveCwExpireAfterMinutes(
			expireAfterMinutes,
			alarmTimeoutMinutes,
			AlarmTimeoutMinutes,
			expectedUpdateAfterMinutes
		)
	);
	const resolvedLastSeenAtMs = $derived(resolveCwDateTimeMs(resolvedLastSeenAt));
	const resolvedExpireAfterMs = $derived(resolveCwExpireAfterMs(resolvedExpireAfterMinutes));
	const effectiveStatus = $derived(freshnessState === false ? 'offline' : status);
	const primaryIcon = $derived(
		getCwSensorReadingIcon('primary', {
			label,
			primaryValue: primaryValue ?? 0,
			primaryUnit,
			primary_icon,
			secondaryValue: secondaryValue ?? undefined,
			secondaryUnit,
			secondary_icon
		})
	);
	const secondaryIcon = $derived(
		getCwSensorReadingIcon('secondary', {
			label,
			primaryValue: primaryValue ?? 0,
			primaryUnit,
			primary_icon,
			secondaryValue: secondaryValue ?? undefined,
			secondaryUnit,
			secondary_icon
		})
	);
	const hasErrorState = $derived(hasError != null && hasError !== false);
	const errorText = $derived(
		typeof hasError === 'string' && hasError.trim() ? hasError : l.error
	);
	const noticeText = $derived(hasErrorState ? '' : (notice?.trim() ?? ''));
	/** Data has gone past its freshness timeout: dim readings and show when it was last seen. */
	const isStale = $derived(freshnessState === false && resolvedLastSeenAt != null);
	const expandClassName = $derived(
		[
			'cw-sensor-card',
			className,
			slotStatusClass(effectiveStatus),
			hasErrorState ? 'cw-sensor-card--error' : '',
			noticeText ? 'cw-sensor-card--notice' : '',
			isStale ? 'cw-sensor-card--stale' : ''
		]
			.filter(Boolean)
			.join(' ')
	);

	function updateWithinTimeoutState(nextState: boolean | null) {
		if (withinTimeout !== nextState) {
			withinTimeout = nextState;
		}

		const previousState = lastReportedTimeoutState;
		if (previousState === nextState) {
			return;
		}

		lastReportedTimeoutState = nextState;
		onWithinTimeoutChange?.(nextState);

		if (nextState === false) {
			onExpire?.(label);
			alarmCallback?.(label);
			AlarmCallback?.(label);
			return;
		}

		if (previousState === false) {
			onTimeoutReset?.(label);
		}
	}

	function persistOpen(nextOpen: boolean) {
		try {
			localStorage.setItem(STORAGE_PREFIX + resolvedStorageKey, JSON.stringify(nextOpen));
		} catch {
			/* storage unavailable */
		}
	}

	function handleToggle(nextOpen: boolean) {
		if (open !== nextOpen) {
			open = nextOpen;
		}

		persistOpen(nextOpen);

		if (nextOpen) {
			onExpand?.(label);
			return;
		}

		onCollapse?.(label);
	}

	function sensorStatIconClass(icon: IconContent | undefined): string {
		if (icon === 'thermo') return 'cw-sensor-card__stat-icon--temp';
		if (icon === 'drop') return 'cw-sensor-card__stat-icon--humidity';
		return '';
	}

	function formatReading(value: number | null | undefined): string {
		return value == null ? l.noValue : formatCwSensorValue(value, cwLocale());
	}

	function slotStatusClass(devStatus?: string): string {
		if (devStatus === 'online') return 'cw-sensor-card__slot--online';
		if (devStatus === 'offline') return 'cw-sensor-card__slot--offline';
		if (devStatus === 'loading') return 'cw-sensor-card__slot--loading';
		if (devStatus === 'warning') return 'cw-sensor-card__slot--warning';
		return '';
	}

	$effect(() => {
		const controlledOpen = open;
		if (!isOpenControlled || controlledOpen === undefined || controlledOpen === panelOpen) {
			return;
		}

		panelOpen = controlledOpen;
	});

	$effect(() => {
		if (hasResolvedInitialOpen || isOpenControlled) {
			hasResolvedInitialOpen = true;
			return;
		}

		let nextOpen = defaultExpanded;

		try {
			const stored = localStorage.getItem(STORAGE_PREFIX + resolvedStorageKey);
			if (stored != null) {
				nextOpen = JSON.parse(stored);
			}
		} catch {
			/* SSR or storage unavailable */
		}

		if (panelOpen !== nextOpen) {
			panelOpen = nextOpen;
		}

		hasResolvedInitialOpen = true;
	});

	$effect(() => {
		freshnessState = isCwWithinTimeout(resolvedLastSeenAt, resolvedExpireAfterMinutes);
		updateWithinTimeoutState(freshnessState);
	});

	$effect(() => {
		if (resolvedLastSeenAtMs == null || resolvedExpireAfterMs == null) {
			return;
		}

		const scheduledAlarmId = alarmScheduler.schedule({
			id: `cw-sensor-card:${sensorId}:${resolvedLastSeenAtMs}:${resolvedExpireAfterMs}`,
			from: resolvedLastSeenAtMs,
			alarmAfterMs: resolvedExpireAfterMs,
			callback: () => {
				freshnessState = false;
				updateWithinTimeoutState(false);
			}
		});

		return () => {
			alarmScheduler.cancel(scheduledAlarmId);
		};
	});

	$effect(() => {
		const sensor = {
			id: sensorId,
			label,
			status: effectiveStatus
		};

		untrack(() => {
			locationCardContext.setSensor(sensor);
		});
	});
</script>

<CwExpandPanel
	bind:open={panelOpen}
	class={expandClassName}
	onToggle={handleToggle}
>
	{#snippet header()}
		<div class="cw-sensor-card__content">
			<div class="cw-sensor-card__device">
				<div class="cw-sensor-card__header-copy">
					<span class="cw-sensor-card__label">{label}</span>
				</div>

				{#if loading && !hasErrorState}
					<div class="cw-sensor-card__skeleton" aria-hidden="true">
						<span class="cw-sensor-card__skeleton-block"></span>
						<span class="cw-sensor-card__skeleton-block"></span>
					</div>
				{:else if hasErrorState}
					<div class="cw-sensor-card__error" role="alert">
						<span class="cw-sensor-card__error-icon" aria-hidden="true">!</span>
						<span class="cw-sensor-card__error-text">{errorText}</span>
					</div>
				{:else}
					<div class="cw-sensor-card__stats">
						<div class="cw-sensor-card__stat">
							<span
								class={[
									'cw-sensor-card__stat-icon',
									sensorStatIconClass(primaryIcon)
								]}
								aria-hidden="true"
							>
								<CwDataIcon icon={primaryIcon} />
							</span>
							<span class="cw-sensor-card__stat-reading">
								<span class="cw-sensor-card__stat-value">
									{primaryLabel ?? formatReading(primaryValue)}
								</span>
								{#if primaryValue != null || primaryLabel != null}
									<span class="cw-sensor-card__stat-unit">{primaryUnit}</span>
								{/if}
							</span>
						</div>

						{#if secondaryValue != null || secondaryLabel != null}
							<div class="cw-sensor-card__stat">
								<span
									class={[
										'cw-sensor-card__stat-icon',
										sensorStatIconClass(secondaryIcon)
									]}
									aria-hidden="true"
								>
									<CwDataIcon icon={secondaryIcon} />
								</span>
								<span class="cw-sensor-card__stat-reading">
									<span class="cw-sensor-card__stat-value">
										{secondaryLabel ?? formatReading(secondaryValue)}
									</span>
									<span class="cw-sensor-card__stat-unit">{secondaryUnit}</span>
								</span>
							</div>
						{/if}
					</div>
				{/if}

				{#if noticeText}
					<span class="cw-sensor-card__notice">
						<span class="cw-sensor-card__notice-icon" aria-hidden="true">!</span>
						<span class="cw-sensor-card__notice-text">{noticeText}</span>
					</span>
				{/if}

				{#if isStale && !hasErrorState && resolvedLastSeenAt != null}
					<span class="cw-sensor-card__stale">
						{l.lastSeen}
						<CwDuration from={resolvedLastSeenAt} />
						{l.ago}
					</span>
				{/if}
			</div>
		</div>
	{/snippet}

	{#if children}
		<div class="cw-sensor-card__details-inner">
			<svelte:element this={`h${detailsHeadingLevel}`} class="cw-sensor-card__details-heading">
				{resolvedDetailsHeading}
			</svelte:element>
			{@render children()}
		</div>
	{:else}
		<p class="cw-sensor-card__details-empty">{l.noDetails}</p>
	{/if}
</CwExpandPanel>

<style>
	:global(.cw-sensor-card.cw-expand) {
		border: 1px solid var(--cw-border-default);
		border-radius: var(--cw-card-radius);
		background: var(--cw-bg-elevated);
		box-shadow: var(--cw-shadow-sm);
		overflow: hidden;
	}

	:global(.cw-sensor-card.cw-expand.cw-sensor-card__slot--online) {
		--_sensor-color: var(--cw-status-online);
	}

	:global(.cw-sensor-card.cw-expand.cw-sensor-card__slot--offline) {
		--_sensor-color: var(--cw-status-offline);
	}

	:global(.cw-sensor-card.cw-expand.cw-sensor-card__slot--loading) {
		--_sensor-color: var(--cw-status-loading);
	}

	:global(.cw-sensor-card.cw-expand.cw-sensor-card__slot--warning) {
		--_sensor-color: var(--cw-status-warning);
	}

	/* Error state: warning-tinted background + danger accent to grab attention. */
	:global(.cw-sensor-card.cw-expand.cw-sensor-card--error) {
		--_sensor-color: var(--cw-status-error);
		background: color-mix(in srgb, var(--cw-status-warning) 16%, var(--cw-bg-elevated));
		border-color: color-mix(in srgb, var(--cw-status-warning) 45%, var(--cw-border-default));
	}

	/* Notice: only the side bar changes colour, the card stays calm. */
	:global(.cw-sensor-card.cw-expand.cw-sensor-card--notice) {
		--_sensor-color: var(--cw-status-warning);
	}

	:global(.cw-sensor-card .cw-expand__header) {
		padding: 0;
		gap: var(--cw-space-2);
		background: transparent;
		border-left: 3px solid var(--_sensor-color, var(--cw-border-default));
	}

	:global(.cw-sensor-card .cw-expand__header-content) {
		min-width: 0;
	}

	:global(.cw-sensor-card .cw-expand__chevron) {
		margin-right: var(--cw-space-4);
		color: var(--cw-text-secondary);
	}

	:global(.cw-sensor-card .cw-expand__body) {
		padding: 0;
	}

	:global(.cw-sensor-card.cw-expand--open .cw-expand__body) {
		padding: 0;
	}

	.cw-sensor-card__content {
		display: flex;
		align-items: center;
		gap: var(--cw-space-3);
		padding: var(--cw-space-3) var(--cw-space-4);
		width: 100%;
	}

	.cw-sensor-card__device {
		display: grid;
		flex: 1 1 auto;
		gap: var(--cw-space-1);
		min-width: 0;
	}

	.cw-sensor-card__header-copy {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--cw-space-3);
		min-width: 0;
	}

	.cw-sensor-card__label {
		min-width: 0;
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-semibold);
		color: var(--cw-text-primary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.cw-sensor-card__error {
		display: flex;
		align-items: center;
		gap: var(--cw-space-2);
		min-width: 0;
	}

	.cw-sensor-card__error-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: var(--cw-radius-full);
		border: 2px solid var(--cw-tone-danger-text);
		color: var(--cw-tone-danger-text);
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-bold);
		line-height: 1;
		flex-shrink: 0;
		animation: cw-sensor-card-error-pulse 1.4s ease-in-out infinite;
	}

	.cw-sensor-card__error-text {
		min-width: 0;
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-bold);
		line-height: 1.25;
		color: var(--cw-tone-danger-text);
	}

	.cw-sensor-card__notice {
		display: flex;
		align-items: flex-start;
		gap: var(--cw-space-1);
		min-width: 0;
		font-size: var(--cw-text-xs);
		font-weight: var(--cw-font-semibold);
		line-height: 1.25;
		color: var(--cw-tone-warning-text);
	}

	.cw-sensor-card__notice-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.25em;
		height: 1.25em;
		border: 1px solid currentColor;
		border-radius: var(--cw-radius-full);
		font-weight: var(--cw-font-bold);
		line-height: 1;
		flex-shrink: 0;
	}

	.cw-sensor-card__notice-text {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	@keyframes cw-sensor-card-error-pulse {
		0% {
			box-shadow: 0 0 0 0 color-mix(in srgb, var(--cw-status-error) 55%, transparent);
		}
		70% {
			box-shadow: 0 0 0 7px transparent;
		}
		100% {
			box-shadow: 0 0 0 0 transparent;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cw-sensor-card__error-icon {
			animation: none;
		}
	}

	.cw-sensor-card__stats {
		display: flex;
		flex-wrap: wrap;
		gap: var(--cw-space-3);
	}

	.cw-sensor-card__stat {
		display: inline-flex;
		align-items: center;
		gap: var(--cw-space-1);
		min-width: 0;
	}

	.cw-sensor-card__stat-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.35rem;
		height: 1.35rem;
		border-radius: var(--cw-radius-full);
		background: color-mix(in srgb, var(--cw-text-muted) 15%, transparent);
		color: var(--cw-text-muted);
		flex-shrink: 0;
	}

	/* Tone text tokens meet ≥3:1 non-text contrast in both themes. */
	.cw-sensor-card__stat-icon--temp {
		color: var(--cw-tone-danger-text);
	}

	.cw-sensor-card__stat-icon--humidity {
		color: var(--cw-tone-info-text);
	}

	:global(.cw-sensor-card__stat-icon svg) {
		width: 0.85rem;
		height: 0.85rem;
	}

	.cw-sensor-card__stat-reading {
		display: inline-flex;
		align-items: baseline;
		gap: var(--cw-space-1);
		min-width: 0;
	}

	.cw-sensor-card__stat-value {
		font-size: var(--cw-text-lg);
		font-weight: var(--cw-font-bold);
		line-height: 1;
		color: var(--cw-text-primary);
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
		transition: color var(--cw-duration-normal) var(--cw-ease-default);
	}

	:global(.cw-sensor-card--stale) .cw-sensor-card__stat-value {
		color: var(--cw-text-muted);
	}

	.cw-sensor-card__stale {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--cw-space-1);
		font-size: var(--cw-text-xs);
		font-weight: var(--cw-font-medium);
		color: var(--cw-tone-danger-text);
	}

	.cw-sensor-card__skeleton {
		display: flex;
		gap: var(--cw-space-3);
	}

	.cw-sensor-card__skeleton-block {
		display: block;
		width: 4.5rem;
		height: 1.125rem;
		border-radius: var(--cw-radius-sm);
		background: linear-gradient(90deg, var(--cw-bg-muted) 0%, var(--cw-bg-subtle) 50%, var(--cw-bg-muted) 100%);
		background-size: 200% 100%;
		animation: cw-sensor-card-shimmer 1.4s ease-in-out infinite;
	}

	@keyframes cw-sensor-card-shimmer {
		from {
			background-position: 100% 0;
		}
		to {
			background-position: -100% 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cw-sensor-card__skeleton-block {
			animation: none;
		}
	}

	.cw-sensor-card__stat-unit {
		font-size: var(--cw-text-xs);
		font-weight: var(--cw-font-semibold);
		color: var(--cw-text-muted);
		white-space: nowrap;
	}

	.cw-sensor-card__details-inner {
		display: grid;
		gap: var(--cw-space-3);
		padding: 0 var(--cw-space-4) var(--cw-space-4);
	}

	.cw-sensor-card__details-heading {
		margin: 0;
		padding-top: var(--cw-space-1);
		font-size: var(--cw-text-sm);
		font-weight: var(--cw-font-semibold);
		color: var(--cw-accent-text);
	}

	.cw-sensor-card__details-empty {
		margin: 0;
		padding: 0 var(--cw-space-4) var(--cw-space-4);
		font-size: var(--cw-text-sm);
		color: var(--cw-text-muted);
		line-height: 1.6;
	}
</style>
