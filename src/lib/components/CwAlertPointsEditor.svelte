<!--
	@component
	@deprecated CropWatch no longer uses this editor. For rules use CwRuleCondition,
	for report levels use CwAlertLevels; both bind the same CwAlertPointsValue.
	Kept so older code keeps working.
-->
<script lang="ts">
	import { useCwLocale } from '../i18n/cwLocaleContext.js';
	import type {
		CwAlertPointCondition,
		CwAlertPointRule,
		CwAlertPointUnit,
		CwAlertPointsEditorText,
		CwAlertPointsValue,
	} from "../types/index.js";
	import CwButton from "./CwButton.svelte";
	import CwCard from "./CwCard.svelte";
	import CwDropdown from "./CwDropdown.svelte";
	import CwInput from "./CwInput.svelte";
	import ResetIcon from "./alert-points/ResetIcon.svelte";
	import {
		areDomainsFullyCovered,
		domainsOverlap,
		getResetDomains,
		getTriggerDomain,
		type RuleDomain,
	} from "./alert-points/ruleDomains.js";

	interface Props {
		value?: CwAlertPointsValue;
		onchange?: (value: CwAlertPointsValue) => void;
		tickStep?: number;
		tickCount?: number;
		text?: CwAlertPointsEditorText;
		class?: string;
	}

	interface VisualPoint extends CwAlertPointRule {
		numericValue: number | null;
		numericMin: number | null;
		numericMax: number | null;
		numericReset: number | null;
		valueError?: string;
		minError?: string;
		maxError?: string;
		resetError?: string;
		resetClearError?: string;
		overlapError?: string;
	}

	interface RuleGeometry {
		type: "invalid" | "dot" | "segment" | "ray-left" | "ray-right";
		anchor?: number;
		left?: number;
		width?: number;
		inclusive?: boolean;
	}

	interface ResetGeometry {
		type: "none" | "invalid" | "ray-left" | "ray-right" | "split-ray";
		anchor?: number;
		left?: number;
		width?: number;
		leftWidth?: number;
		rightLeft?: number;
		rightWidth?: number;
		inclusive?: boolean;
	}

	type PointNumericField = "value" | "min" | "max" | "reset";

	const STORAGE_UNIT: CwAlertPointUnit = "C";
	const CENTER_DRAFT_KEY = "center";
	const DEFAULT_TICK_INTERVALS = 10;

	/**
	 * Default colours for new alert points. These are stored in the value and
	 * edited with <input type="color">, so they must be literal hex rather than
	 * CSS variables. They mirror the shared categorical chart palette
	 * (--cw-chart-cat-1…8), which is validated for colour-vision deficiency and
	 * contrast on both themes.
	 */
	const colorPalette = [
		"#3987e5",
		"#da5e2d",
		"#199e70",
		"#c98500",
		"#d75987",
		"#9085e9",
	];
	const defaultText: Required<CwAlertPointsEditorText> = {
		unitFieldLabel: "Unit",
		centerFieldLabel: "Center",
		nameFieldLabel: "Name",
		conditionFieldLabel: "Condition",
		valueFieldLabel: "Value",
		minValueFieldLabel: "Min Value",
		maxValueFieldLabel: "Max Value",
		resetFieldLabel: "Reset",
		colorFieldLabel: "Color",
		previewLabel: "Alert points preview",
		addAlertPointButton: "Add Alert Point",
		removePointButton: "Remove",
		emptyTitle: "No alert points yet.",
		emptyDescription: "Add one to start mapping values onto the number line.",
		invalidNumberError: "Enter a valid number.",
		requiredFieldError: (label) => `${label} is required.`,
		fieldLabelWithUnit: (label, unit) => `${label} (${unit})`,
		invalidPreviewNote: (count) =>
			`${count} rule${count === 1 ? "" : "s"} still need complete values before they can be drawn.`,
		overlapPreviewNote: (count) =>
			`${count} rule${count === 1 ? "" : "s"} overlap another rule. Adjust the values so each rule covers a unique part of the number line.`,
		resetNeverHappensPreviewNote: (count) =>
			`${count} reset${count === 1 ? "" : "s"} will never happen because every reset value is covered by another alert rule.`,
		minEqualsMaxWarning:
			'Min and Max are the same. Consider using "equals" condition instead for clarity.',
		resetNeverHappensError:
			"Reset will never happen because every reset value is covered by another alert rule.",
		defaultPointName: (index) => `Alert Point ${index}`,
		unitCelsiusLabel: "°C",
		unitFahrenheitLabel: "°F",
		unitKelvinLabel: "K",
		conditionEqualsLabel: "Equals (=)",
		conditionRangeLabel: "Range",
		conditionLessThanLabel: "Less than (<)",
		conditionLessThanOrEqualLabel: "Less than or equal (<=)",
		conditionGreaterThanLabel: "Greater than (>)",
		conditionGreaterThanOrEqualLabel: "Greater than or equal (>=)",
		pointDescriptionWaitingForValue: "Waiting for a value.",
		pointDescriptionWaitingForThreshold: "Waiting for a threshold.",
		pointDescriptionRangeMissingBounds: "Range requires both min and max.",
		pointDescriptionEquals: (value, unit) => `Equals ${value} ${unit}`,
		pointDescriptionRange: (min, max, unit) =>
			`Range ${min} to ${max} ${unit}`,
		pointDescriptionLessThan: (value, unit) => `< ${value} ${unit}`,
		pointDescriptionLessThanOrEqual: (value, unit) => `<= ${value} ${unit}`,
		pointDescriptionGreaterThan: (value, unit) => `> ${value} ${unit}`,
		pointDescriptionGreaterThanOrEqual: (value, unit) => `>= ${value} ${unit}`,
		resetDescriptionWaitingForValue: "Reset waiting for a value.",
		resetDescriptionNotEquals: (value, unit) => `Reset != ${value} ${unit}`,
		resetDescriptionLessThan: (value, unit) => `Reset < ${value} ${unit}`,
		resetDescriptionLessThanOrEqual: (value, unit) =>
			`Reset <= ${value} ${unit}`,
		resetDescriptionGreaterThan: (value, unit) => `Reset > ${value} ${unit}`,
		resetDescriptionGreaterThanOrEqual: (value, unit) =>
			`Reset >= ${value} ${unit}`,
		overlapError: (labels) =>
			`Overlaps with ${labels.join(", ")}. Each alert rule must cover a unique part of the number line.`,
	};

	function createDefaultValue(): CwAlertPointsValue {
		return {
			unit: STORAGE_UNIT,
			center: "0",
			points: [
				{
					id: "cw-alert-point-1",
					name: defaultText.defaultPointName(1),
					color: colorPalette[0],
					condition: "equals",
					value: "0",
					min: "",
					max: "",
				},
			],
		};
	}

	let {
		value = $bindable(createDefaultValue()),
		onchange,
		tickStep,
		tickCount,
		text: rawText = {},
		class: className = "",
	}: Props = $props();

	const cwLocale = useCwLocale();
	const numberFormatter = $derived(
		new Intl.NumberFormat(cwLocale(), { maximumFractionDigits: 2 }),
	);

	const text = $derived({ ...defaultText, ...rawText });
	let displayUnit = $state<CwAlertPointUnit>(value.unit ?? STORAGE_UNIT);
	// Seed past both the point count and the highest numeric suffix of any
	// consumer-supplied "cw-alert-point-N" id, so generated ids never collide
	// with existing ones (duplicate keys crash the keyed {#each}).
	let pointSeed = $state(
		Math.max(
			value.points.length,
			1,
			...value.points.map(
				(point) =>
					Number(/^cw-alert-point-(\d+)$/.exec(point.id)?.[1] ?? 0),
			),
		),
	);
	let numericDrafts = $state<Record<string, string>>({});
	let lastKnownResetShape = $state(
		value.points.some((point) => point.reset !== undefined),
	);
	const unitOptions = $derived.by(() => [
		{ label: text.unitCelsiusLabel, value: "C" },
		{ label: text.unitFahrenheitLabel, value: "F" },
		{ label: text.unitKelvinLabel, value: "K" },
	]);
	const conditionOptions = $derived.by(() => [
		{ label: text.conditionEqualsLabel, value: "equals" },
		{ label: text.conditionRangeLabel, value: "range" },
		{ label: text.conditionLessThanLabel, value: "lessThan" },
		{
			label: text.conditionLessThanOrEqualLabel,
			value: "lessThanOrEqual",
		},
		{ label: text.conditionGreaterThanLabel, value: "greaterThan" },
		{
			label: text.conditionGreaterThanOrEqualLabel,
			value: "greaterThanOrEqual",
		},
	]);

	function nextPointId() {
		pointSeed += 1;
		return `cw-alert-point-${pointSeed}`;
	}

	function createPoint(index: number, center = "0"): CwAlertPointRule {
		const point: CwAlertPointRule = {
			id: nextPointId(),
			name: text.defaultPointName(index),
			color: colorPalette[(index - 1) % colorPalette.length],
			condition: "equals",
			value: center,
			min: "",
			max: "",
		};

		if (lastKnownResetShape) {
			point.reset = "";
		}

		return point;
	}

	function parseNumericInput(raw: string): number | null {
		const trimmed = raw.trim();
		if (!trimmed) return null;

		const parsed = Number(trimmed);
		return Number.isFinite(parsed) ? parsed : null;
	}

	function getNumberError(raw: string, label: string): string | undefined {
		if (!raw.trim()) {
			return text.requiredFieldError(label);
		}

		return parseNumericInput(raw) === null
			? text.invalidNumberError
			: undefined;
	}

	function getOptionalNumberError(
		raw: string | undefined,
	): string | undefined {
		if (!raw || !raw.trim()) return undefined;
		return parseNumericInput(raw) === null
			? text.invalidNumberError
			: undefined;
	}

	function getLabelWithUnit(label: string, unit = displayUnit): string {
		return text.fieldLabelWithUnit(label, unit);
	}

	function normalizeNumberString(value: number): string {
		const normalized = Number(value.toPrecision(15));
		return Object.is(normalized, -0) ? "0" : String(normalized);
	}

	function toCelsius(value: number, unit: CwAlertPointUnit): number {
		switch (unit) {
			case "C":
				return value;
			case "F":
				return ((value - 32) * 5) / 9;
			case "K":
				return value - 273.15;
		}
	}

	function fromCelsius(value: number, unit: CwAlertPointUnit): number {
		switch (unit) {
			case "C":
				return value;
			case "F":
				return (value * 9) / 5 + 32;
			case "K":
				return value + 273.15;
		}
	}

	function convertStorageToDisplay(
		raw: string,
		unit: CwAlertPointUnit,
	): string {
		const parsed = parseNumericInput(raw);
		return parsed === null
			? raw
			: normalizeNumberString(fromCelsius(parsed, unit));
	}

	function convertDisplayToStorage(
		raw: string,
		unit: CwAlertPointUnit,
	): string {
		const parsed = parseNumericInput(raw);
		return parsed === null
			? raw
			: normalizeNumberString(toCelsius(parsed, unit));
	}

	function normalizeValueToStorage(
		nextValue: CwAlertPointsValue,
	): CwAlertPointsValue {
		const sourceUnit = nextValue.unit ?? STORAGE_UNIT;

		return {
			...nextValue,
			unit: STORAGE_UNIT,
			center: nextValue.center.trim()
				? convertDisplayToStorage(nextValue.center, sourceUnit)
				: "",
			points: nextValue.points.map((point) => {
				const next: CwAlertPointRule = {
					...point,
					value: point.value.trim()
						? convertDisplayToStorage(point.value, sourceUnit)
						: "",
					min: point.min.trim()
						? convertDisplayToStorage(point.min, sourceUnit)
						: "",
					max: point.max.trim()
						? convertDisplayToStorage(point.max, sourceUnit)
						: "",
				};

				if (point.reset !== undefined) {
					next.reset = point.reset.trim()
						? convertDisplayToStorage(point.reset, sourceUnit)
						: "";
				}

				return next;
			}),
		};
	}

	function setInternalValue(next: CwAlertPointsValue) {
		value = next;
		onchange?.(next);
	}

	function clearAllDrafts() {
		if (Object.keys(numericDrafts).length === 0) return;
		numericDrafts = {};
	}

	function getPointDraftKey(id: string, field: PointNumericField): string {
		return `${id}:${field}`;
	}

	function clearDraft(key: string) {
		if (!(key in numericDrafts)) return;

		const { [key]: _discarded, ...rest } = numericDrafts;
		numericDrafts = rest;
	}

	function maybeClearDraft(key: string) {
		const draft = numericDrafts[key];
		if (draft === undefined) return;
		if (!draft.trim() || parseNumericInput(draft) !== null) {
			clearDraft(key);
		}
	}

	function getDisplayInputValue(storageRaw: string, key: string): string {
		return (
			numericDrafts[key] ??
			convertStorageToDisplay(storageRaw, displayUnit)
		);
	}

	function setDraftValue(key: string, raw: string) {
		numericDrafts = {
			...numericDrafts,
			[key]: raw,
		};
	}

	function normalizePoint(point: CwAlertPointRule): VisualPoint {
		const numericValue = parseNumericInput(point.value);
		const numericMin = parseNumericInput(point.min);
		const numericMax = parseNumericInput(point.max);
		const numericReset =
			point.reset === undefined ? null : parseNumericInput(point.reset);
		const resetError = getOptionalNumberError(point.reset);

		if (point.condition === "range") {
			return {
				...point,
				numericValue,
				numericMin,
				numericMax,
				numericReset,
				minError: getNumberError(point.min, text.minValueFieldLabel),
				maxError: getNumberError(point.max, text.maxValueFieldLabel),
				resetError,
			};
		}

		return {
			...point,
			numericValue,
			numericMin,
			numericMax,
			numericReset,
			valueError: getNumberError(point.value, text.valueFieldLabel),
			resetError,
		};
	}

	function getPointLabel(point: CwAlertPointRule, index: number): string {
		return point.name.trim() || text.defaultPointName(index + 1);
	}

	function buildOverlapErrors(points: VisualPoint[]): Record<string, string> {
		const conflicts: Record<string, string[]> = {};

		for (let index = 0; index < points.length; index += 1) {
			const current = points[index];
			const currentDomain = getTriggerDomain(current);
			if (!currentDomain) continue;

			for (
				let compareIndex = index + 1;
				compareIndex < points.length;
				compareIndex += 1
			) {
				const comparison = points[compareIndex];
				const comparisonDomain = getTriggerDomain(comparison);
				if (
					!comparisonDomain ||
					!domainsOverlap(currentDomain, comparisonDomain)
				)
					continue;

				const currentLabel = getPointLabel(current, index);
				const comparisonLabel = getPointLabel(comparison, compareIndex);

				if (!conflicts[current.id]) conflicts[current.id] = [];
				if (!conflicts[comparison.id]) conflicts[comparison.id] = [];
				if (!conflicts[current.id].includes(comparisonLabel))
					conflicts[current.id].push(comparisonLabel);
				if (!conflicts[comparison.id].includes(currentLabel))
					conflicts[comparison.id].push(currentLabel);
			}
		}

		return Object.fromEntries(
			Object.entries(conflicts).map(([id, labels]) => [
				id,
				text.overlapError(labels),
			]),
		);
	}

	function isRuleDomain(domain: RuleDomain | null): domain is RuleDomain {
		return domain !== null;
	}

	function hasResetOption(point: VisualPoint): boolean {
		return point.condition !== "range" && point.reset !== undefined;
	}

	function getPointResetDomains(point: VisualPoint): RuleDomain[] | null {
		if (!hasResetOption(point)) return null;
		if (point.condition !== "equals" && !point.reset?.trim()) return null;

		return getResetDomains(point);
	}

	function buildResetClearErrors(
		points: VisualPoint[],
	): Record<string, string> {
		const errors: Record<string, string> = {};

		for (const point of points) {
			const resetDomains = getPointResetDomains(point);
			if (!resetDomains) continue;

			const otherTriggerDomains = points
				.filter((otherPoint) => otherPoint.id !== point.id)
				.map((otherPoint) => getTriggerDomain(otherPoint))
				.filter(isRuleDomain);

			if (areDomainsFullyCovered(resetDomains, otherTriggerDomains)) {
				errors[point.id] = text.resetNeverHappensError;
			}
		}

		return errors;
	}

	function getPointError(point: VisualPoint): string | undefined {
		return (
			point.valueError ??
			point.minError ??
			point.maxError ??
			point.resetError ??
			point.resetClearError ??
			point.overlapError
		);
	}

	function getResetInputError(point: VisualPoint): string | undefined {
		return point.resetError ?? point.resetClearError;
	}

	function niceStep(raw: number): number {
		if (!Number.isFinite(raw) || raw <= 0) return 1;

		const exponent = 10 ** Math.floor(Math.log10(raw));
		const normalized = raw / exponent;

		if (normalized <= 1) return exponent;
		if (normalized <= 2) return 2 * exponent;
		if (normalized <= 5) return 5 * exponent;
		return 10 * exponent;
	}

	function formatNumber(value: number): string {
		return Number.isInteger(value)
			? String(value)
			: numberFormatter.format(value);
	}

	function clampPercent(value: number): number {
		return Math.max(0, Math.min(100, value));
	}

	function toPercent(value: number, min: number, max: number): number {
		return clampPercent(((value - min) / (max - min || 1)) * 100);
	}

	function getExtent(center: number, points: VisualPoint[]): number {
		const distances = [10];

		for (const point of points) {
			if (point.condition === "range") {
				if (point.numericMin !== null)
					distances.push(Math.abs(point.numericMin - center));
				if (point.numericMax !== null)
					distances.push(Math.abs(point.numericMax - center));
				continue;
			}

			if (point.numericValue !== null) {
				distances.push(Math.abs(point.numericValue - center));
			}

			if (point.numericReset !== null) {
				distances.push(Math.abs(point.numericReset - center));
			}
		}

		return niceStep(Math.max(10, Math.max(...distances) * 1.25));
	}

	function buildTicks(center: number, extent: number): number[] {
		const step = niceStep((extent * 2) / DEFAULT_TICK_INTERVALS);
		const stepsPerSide = Math.max(2, Math.ceil(extent / step));

		return Array.from(
			{ length: stepsPerSide * 2 + 1 },
			(_, index) => center + (index - stepsPerSide) * step,
		);
	}

	function normalizeNumericTick(value: number): number {
		const normalized = Number(value.toPrecision(15));
		return Object.is(normalized, -0) ? 0 : normalized;
	}

	function normalizeTickStep(value: number | undefined): number | undefined {
		if (value === undefined || !Number.isFinite(value) || value <= 0) {
			return undefined;
		}

		return normalizeNumericTick(value);
	}

	function buildTicksByStep(
		min: number,
		max: number,
		step: number,
	): number[] {
		const startIndex = Math.ceil(min / step);
		const endIndex = Math.floor(max / step);

		if (endIndex < startIndex) return [];

		return Array.from({ length: endIndex - startIndex + 1 }, (_, index) =>
			normalizeNumericTick((startIndex + index) * step),
		);
	}

	function isCenterTick(tick: number, center: number): boolean {
		return Math.abs(tick - center) <= 1e-9;
	}

	function getGeometry(
		point: VisualPoint,
		min: number,
		max: number,
	): RuleGeometry {
		switch (point.condition) {
			case "equals": {
				if (point.numericValue === null) return { type: "invalid" };
				return {
					type: "dot",
					anchor: toPercent(point.numericValue, min, max),
				};
			}
			case "range": {
				if (point.numericMin === null || point.numericMax === null) {
					return { type: "invalid" };
				}

				const start = toPercent(
					Math.min(point.numericMin, point.numericMax),
					min,
					max,
				);
				const end = toPercent(
					Math.max(point.numericMin, point.numericMax),
					min,
					max,
				);

				return {
					type: "segment",
					left: start,
					width: Math.max(end - start, 0.75),
				};
			}
			case "lessThan":
			case "lessThanOrEqual": {
				if (point.numericValue === null) return { type: "invalid" };

				const anchor = toPercent(point.numericValue, min, max);
				return {
					type: "ray-left",
					anchor,
					width: anchor,
					inclusive: point.condition === "lessThanOrEqual",
				};
			}
			case "greaterThan":
			case "greaterThanOrEqual": {
				if (point.numericValue === null) return { type: "invalid" };

				const anchor = toPercent(point.numericValue, min, max);
				return {
					type: "ray-right",
					anchor,
					left: anchor,
					width: 100 - anchor,
					inclusive: point.condition === "greaterThanOrEqual",
				};
			}
		}
	}

	function getResetGeometry(
		point: VisualPoint,
		min: number,
		max: number,
	): ResetGeometry {
		if (!hasResetOption(point)) return { type: "none" };

		switch (point.condition) {
			case "equals": {
				if (point.numericValue === null) return { type: "invalid" };

				const anchor = toPercent(point.numericValue, min, max);
				return {
					type: "split-ray",
					anchor,
					leftWidth: anchor,
					rightLeft: anchor,
					rightWidth: 100 - anchor,
					inclusive: false,
				};
			}
			case "range":
				return { type: "none" };
			case "lessThan":
			case "lessThanOrEqual": {
				if (!point.reset?.trim()) return { type: "none" };
				if (point.numericReset === null) return { type: "invalid" };

				const anchor = toPercent(point.numericReset, min, max);
				return {
					type: "ray-right",
					anchor,
					left: anchor,
					width: 100 - anchor,
					inclusive: point.condition === "lessThanOrEqual",
				};
			}
			case "greaterThan":
			case "greaterThanOrEqual": {
				if (!point.reset?.trim()) return { type: "none" };
				if (point.numericReset === null) return { type: "invalid" };

				const anchor = toPercent(point.numericReset, min, max);
				return {
					type: "ray-left",
					anchor,
					width: anchor,
					inclusive: point.condition === "greaterThanOrEqual",
				};
			}
		}
	}

	function describePoint(point: VisualPoint, unit: CwAlertPointUnit): string {
		switch (point.condition) {
			case "equals":
				return point.numericValue === null
					? text.pointDescriptionWaitingForValue
					: text.pointDescriptionEquals(
							formatNumber(point.numericValue),
							unit,
						);
			case "range":
				return point.numericMin === null || point.numericMax === null
					? text.pointDescriptionRangeMissingBounds
					: text.pointDescriptionRange(
							formatNumber(point.numericMin),
							formatNumber(point.numericMax),
							unit,
						);
			case "lessThan":
				return point.numericValue === null
					? text.pointDescriptionWaitingForThreshold
					: text.pointDescriptionLessThan(
							formatNumber(point.numericValue),
							unit,
						);
			case "lessThanOrEqual":
				return point.numericValue === null
					? text.pointDescriptionWaitingForThreshold
					: text.pointDescriptionLessThanOrEqual(
							formatNumber(point.numericValue),
							unit,
						);
			case "greaterThan":
				return point.numericValue === null
					? text.pointDescriptionWaitingForThreshold
					: text.pointDescriptionGreaterThan(
							formatNumber(point.numericValue),
							unit,
						);
			case "greaterThanOrEqual":
				return point.numericValue === null
					? text.pointDescriptionWaitingForThreshold
					: text.pointDescriptionGreaterThanOrEqual(
							formatNumber(point.numericValue),
							unit,
						);
		}
	}

	function describeReset(point: VisualPoint, unit: CwAlertPointUnit): string {
		switch (point.condition) {
			case "equals":
				return point.numericValue === null
					? text.resetDescriptionWaitingForValue
					: text.resetDescriptionNotEquals(
							formatNumber(point.numericValue),
							unit,
						);
			case "range":
				return "";
			case "lessThan":
				return point.numericReset === null
					? text.resetDescriptionWaitingForValue
					: text.resetDescriptionGreaterThan(
							formatNumber(point.numericReset),
							unit,
						);
			case "lessThanOrEqual":
				return point.numericReset === null
					? text.resetDescriptionWaitingForValue
					: text.resetDescriptionGreaterThanOrEqual(
							formatNumber(point.numericReset),
							unit,
						);
			case "greaterThan":
				return point.numericReset === null
					? text.resetDescriptionWaitingForValue
					: text.resetDescriptionLessThan(
							formatNumber(point.numericReset),
							unit,
						);
			case "greaterThanOrEqual":
				return point.numericReset === null
					? text.resetDescriptionWaitingForValue
					: text.resetDescriptionLessThanOrEqual(
							formatNumber(point.numericReset),
							unit,
						);
		}
	}

	function commit(next: CwAlertPointsValue) {
		setInternalValue(normalizeValueToStorage(next));
	}

	function updateTopLevel<K extends keyof CwAlertPointsValue>(
		key: K,
		nextValue: CwAlertPointsValue[K],
	) {
		commit({
			...value,
			[key]: nextValue,
		});
	}

	function updatePoint(id: string, patch: Partial<CwAlertPointRule>) {
		commit({
			...value,
			points: value.points.map((point) =>
				point.id === id ? { ...point, ...patch } : point,
			),
		});
	}

	function updateDisplayUnit(nextUnit: CwAlertPointUnit) {
		if (displayUnit === nextUnit) return;
		clearAllDrafts();
		displayUnit = nextUnit;
	}

	function updateCenterFromDisplay(raw: string) {
		setDraftValue(CENTER_DRAFT_KEY, raw);

		if (!raw.trim()) {
			updateTopLevel("center", "");
			return;
		}

		if (parseNumericInput(raw) === null) return;
		updateTopLevel("center", convertDisplayToStorage(raw, displayUnit));
	}

	function updatePointFromDisplay(
		id: string,
		field: PointNumericField,
		raw: string,
	) {
		const key = getPointDraftKey(id, field);
		setDraftValue(key, raw);

		if (!raw.trim()) {
			updatePoint(id, { [field]: "" } as Partial<CwAlertPointRule>);
			return;
		}

		if (parseNumericInput(raw) === null) return;
		updatePoint(id, {
			[field]: convertDisplayToStorage(raw, displayUnit),
		} as Partial<CwAlertPointRule>);
	}

	function handleConditionChange(id: string, rawCondition: string) {
		const condition = rawCondition as CwAlertPointCondition;
		const currentPoint = value.points.find((point) => point.id === id);
		if (!currentPoint) return;

		if (condition === "range") {
			const fallback =
				currentPoint.value ||
				currentPoint.min ||
				currentPoint.max ||
				value.center ||
				"0";
			updatePoint(id, {
				condition,
				value: "",
				min: currentPoint.min || fallback,
				max: currentPoint.max || fallback,
			});
			return;
		}

		const fallback =
			currentPoint.value ||
			currentPoint.min ||
			currentPoint.max ||
			value.center ||
			"0";
		updatePoint(id, {
			condition,
			value: fallback,
			min: "",
			max: "",
		});
	}

	function addPoint() {
		const nextIndex = value.points.length + 1;

		commit({
			...value,
			points: [
				...value.points,
				createPoint(nextIndex, value.center || "0"),
			],
		});
	}

	function removePoint(id: string) {
		commit({
			...value,
			points: value.points.filter((point) => point.id !== id),
		});
	}

	if (value.unit !== STORAGE_UNIT) {
		const normalizedInitialValue = normalizeValueToStorage(value);
		setInternalValue(normalizedInitialValue);
	}

	$effect(() => {
		// Every internal write goes through normalizeValueToStorage (or stamps
		// STORAGE_UNIT below), so the unit check alone is a sufficient
		// deterministic guard: internal writes early-return here, and only a
		// consumer-supplied non-storage unit triggers normalization.
		const incomingUnit = value.unit ?? STORAGE_UNIT;
		if (incomingUnit === STORAGE_UNIT) {
			return;
		}

		clearAllDrafts();
		displayUnit = incomingUnit;
		setInternalValue({
			...value,
			unit: STORAGE_UNIT,
		});
	});

	$effect(() => {
		if (value.points.length === 0) return;
		lastKnownResetShape = value.points.some(
			(point) => point.reset !== undefined,
		);
	});

	const centerDisplayValue = $derived.by(() =>
		getDisplayInputValue(value.center, CENTER_DRAFT_KEY),
	);
	const centerError = $derived.by(() =>
		getNumberError(centerDisplayValue, text.centerFieldLabel),
	);

	const centerNumber = $derived(parseNumericInput(centerDisplayValue) ?? 0);
	const visualPoints = $derived.by(() => {
		const normalizedPoints = value.points.map((point) => {
			const resetDisplay =
				point.reset === undefined
					? undefined
					: getDisplayInputValue(
							point.reset,
							getPointDraftKey(point.id, "reset"),
						);

			return normalizePoint({
				...point,
				value: getDisplayInputValue(
					point.value,
					getPointDraftKey(point.id, "value"),
				),
				min: getDisplayInputValue(
					point.min,
					getPointDraftKey(point.id, "min"),
				),
				max: getDisplayInputValue(
					point.max,
					getPointDraftKey(point.id, "max"),
				),
				reset: resetDisplay,
			});
		});
		const overlapErrors = buildOverlapErrors(normalizedPoints);
		const resetClearErrors = buildResetClearErrors(normalizedPoints);

		return normalizedPoints.map((point) => ({
			...point,
			overlapError: overlapErrors[point.id],
			resetClearError: resetClearErrors[point.id],
		}));
	});
	const axisExtent = $derived.by(() => getExtent(centerNumber, visualPoints));
	const axisMin = $derived(centerNumber - axisExtent);
	const axisMax = $derived(centerNumber + axisExtent);
	const normalizedTickStep = $derived.by(() =>
		normalizeTickStep(tickStep ?? tickCount),
	);
	const axisTicks = $derived.by(() =>
		normalizedTickStep === undefined
			? buildTicks(centerNumber, axisExtent)
			: buildTicksByStep(axisMin, axisMax, normalizedTickStep),
	);
	const overlapPreviewCount = $derived.by(
		() => visualPoints.filter((point) => point.overlapError).length,
	);
	const resetNeverHappensCount = $derived.by(
		() => visualPoints.filter((point) => point.resetClearError).length,
	);
	const resetLineVisible = $derived.by(() =>
		visualPoints.some((point) => {
			const resetGeometry = getResetGeometry(point, axisMin, axisMax);
			return (
				resetGeometry.type !== "none" && resetGeometry.type !== "invalid"
			);
		}),
	);
	const invalidPreviewCount = $derived.by(
		() =>
			visualPoints.filter(
				(point) =>
					getGeometry(point, axisMin, axisMax).type === "invalid" ||
					getResetGeometry(point, axisMin, axisMax).type === "invalid",
			).length,
	);
</script>

<section class="cw-alert-points {className}">
	<CwCard class="cw-alert-points__preview-card" padded={false}>
		<section
			class="cw-alert-points__preview"
			aria-label={text.previewLabel}
		>
			<div class="cw-alert-points__toolbar">
				<div class="cw-alert-points__toolbar-fields">
					<div
						class="cw-alert-points__toolbar-field cw-alert-points__toolbar-field--unit"
					>
						<CwDropdown
							label={text.unitFieldLabel}
							options={unitOptions}
							value={displayUnit}
							onchange={(nextUnit) =>
								updateDisplayUnit(nextUnit as CwAlertPointUnit)}
						/>
					</div>

					<CwInput
						label={getLabelWithUnit(text.centerFieldLabel)}
						type="numeric"
						value={centerDisplayValue}
						error={centerError}
						oninput={(event) =>
							updateCenterFromDisplay(
								(event.currentTarget as HTMLInputElement).value,
							)}
						onblur={() => maybeClearDraft(CENTER_DRAFT_KEY)}
					/>
				</div>

				<CwButton variant="secondary" onclick={addPoint}>
					<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
						<path
							d="M8 3.5v9M3.5 8h9"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
						/>
					</svg>
					{text.addAlertPointButton}
				</CwButton>
			</div>

			<div class="cw-alert-points__plot">
				{#if visualPoints.length === 0}
					<div class="cw-alert-points__empty">
						<p>{text.emptyTitle}</p>
						<span>{text.emptyDescription}</span>
					</div>
				{:else}
					<div class="cw-alert-points__legend">
						{#each visualPoints as point, index (point.id)}
							{@const geometry = getGeometry(
								point,
								axisMin,
								axisMax,
							)}
							{@const resetGeometry = getResetGeometry(
								point,
								axisMin,
								axisMax,
							)}
							<div
								class="cw-alert-points__legend-item"
								class:cw-alert-points__legend-item--inactive={geometry.type ===
									"invalid"}
								style={`--cw-alert-color:${point.color};`}
							>
								<span
									class="cw-alert-points__legend-swatch"
									aria-hidden="true"
								></span>
								<div class="cw-alert-points__legend-copy">
									<strong>{getPointLabel(point, index)}</strong>
									<span
										>{describePoint(
											point,
											displayUnit,
										)}</span
									>
									{#if resetGeometry.type !== "none"}
										<span
											class="cw-alert-points__legend-reset"
											class:cw-alert-points__legend-reset--inactive={resetGeometry.type ===
												"invalid"}
											class:cw-alert-points__legend-reset--danger={!!point.resetClearError}
										>
											<ResetIcon />
											{describeReset(point, displayUnit)}
										</span>
									{/if}
								</div>
							</div>
						{/each}
					</div>

					<div
						class="cw-alert-points__line-visual"
						class:cw-alert-points__line-visual--with-reset={resetLineVisible}
					>
						<div class="cw-alert-points__line-guide"></div>
						{#if resetLineVisible}
							<div class="cw-alert-points__reset-guide"></div>
						{/if}
						<div
							class="cw-alert-points__line-center"
							aria-hidden="true"
						></div>

						{#each visualPoints as point (point.id)}
							{@const geometry = getGeometry(
								point,
								axisMin,
								axisMax,
							)}
							{#if geometry.type === "dot"}
								<div
									class="cw-alert-points__dot"
									style={`--cw-alert-color:${point.color};left:${geometry.anchor}%`}
								>
									<span class="cw-alert-points__dot-core"
									></span>
								</div>
							{:else if geometry.type === "segment"}
								<div
									class="cw-alert-points__segment"
									style={`--cw-alert-color:${point.color};left:${geometry.left}%;width:${geometry.width}%`}
								></div>
							{:else if geometry.type === "ray-left"}
								<div
									class="cw-alert-points__ray cw-alert-points__ray--left"
									style={`--cw-alert-color:${point.color};width:${geometry.width}%`}
								>
									<span
										class="cw-alert-points__ray-arrow cw-alert-points__ray-arrow--left"
									></span>
								</div>
								<div
									class="cw-alert-points__endpoint"
									class:cw-alert-points__endpoint--filled={geometry.inclusive}
									style={`--cw-alert-color:${point.color};left:${geometry.anchor}%`}
								></div>
							{:else if geometry.type === "ray-right"}
								<div
									class="cw-alert-points__ray cw-alert-points__ray--right"
									style={`--cw-alert-color:${point.color};left:${geometry.left}%;width:${geometry.width}%`}
								>
									<span
										class="cw-alert-points__ray-arrow cw-alert-points__ray-arrow--right"
									></span>
								</div>
								<div
									class="cw-alert-points__endpoint"
									class:cw-alert-points__endpoint--filled={geometry.inclusive}
									style={`--cw-alert-color:${point.color};left:${geometry.anchor}%`}
								></div>
							{/if}
						{/each}

						{#each visualPoints as point (point.id)}
							{@const resetGeometry = getResetGeometry(
								point,
								axisMin,
								axisMax,
							)}
							{#if resetGeometry.type === "ray-left"}
								<div
									class="cw-alert-points__reset-ray cw-alert-points__reset-ray--left"
									style={`--cw-alert-color:${point.color};width:${resetGeometry.width}%`}
								></div>
								<div
									class="cw-alert-points__reset-marker"
									class:cw-alert-points__reset-marker--filled={resetGeometry.inclusive}
									class:cw-alert-points__reset-marker--danger={!!point.resetClearError}
									style={`--cw-alert-color:${point.color};left:${resetGeometry.anchor}%`}
									aria-hidden="true"
								>
									<ResetIcon />
								</div>
							{:else if resetGeometry.type === "ray-right"}
								<div
									class="cw-alert-points__reset-ray cw-alert-points__reset-ray--right"
									style={`--cw-alert-color:${point.color};left:${resetGeometry.left}%;width:${resetGeometry.width}%`}
								></div>
								<div
									class="cw-alert-points__reset-marker"
									class:cw-alert-points__reset-marker--filled={resetGeometry.inclusive}
									class:cw-alert-points__reset-marker--danger={!!point.resetClearError}
									style={`--cw-alert-color:${point.color};left:${resetGeometry.anchor}%`}
									aria-hidden="true"
								>
									<ResetIcon />
								</div>
							{:else if resetGeometry.type === "split-ray"}
								<div
									class="cw-alert-points__reset-ray cw-alert-points__reset-ray--left"
									style={`--cw-alert-color:${point.color};width:${resetGeometry.leftWidth}%`}
								></div>
								<div
									class="cw-alert-points__reset-ray cw-alert-points__reset-ray--right"
									style={`--cw-alert-color:${point.color};left:${resetGeometry.rightLeft}%;width:${resetGeometry.rightWidth}%`}
								></div>
								<div
									class="cw-alert-points__reset-marker"
									class:cw-alert-points__reset-marker--danger={!!point.resetClearError}
									style={`--cw-alert-color:${point.color};left:${resetGeometry.anchor}%`}
									aria-hidden="true"
								>
									<ResetIcon />
								</div>
							{/if}
						{/each}
					</div>

					{#if invalidPreviewCount > 0}
						<p class="cw-alert-points__plot-note">
							{text.invalidPreviewNote(invalidPreviewCount)}
						</p>
					{/if}

					{#if overlapPreviewCount > 0}
						<p
							class="cw-alert-points__plot-note cw-alert-points__plot-note--danger"
						>
							{text.overlapPreviewNote(overlapPreviewCount)}
						</p>
					{/if}

					{#if resetNeverHappensCount > 0}
						<p
							class="cw-alert-points__plot-note cw-alert-points__plot-note--danger"
						>
							{text.resetNeverHappensPreviewNote(
								resetNeverHappensCount,
							)}
						</p>
					{/if}
				{/if}

				<div class="cw-alert-points__axis" aria-hidden="true">
					{#each axisTicks as tick (tick)}
						<div
							class="cw-alert-points__tick"
							style={`left:${toPercent(tick, axisMin, axisMax)}%`}
						>
							<span class="cw-alert-points__tick-mark"></span>
							<span
								class="cw-alert-points__tick-label"
								class:cw-alert-points__tick-label--center={isCenterTick(
									tick,
									centerNumber,
								)}
							>
								{formatNumber(tick)}
							</span>
						</div>
					{/each}
				</div>
			</div>
		</section>
	</CwCard>

	<div class="cw-alert-points__editor">
		{#each visualPoints as point (point.id)}
			<CwCard
				class={`cw-alert-points__card-shell${getPointError(point) ? " cw-alert-points__card-shell--invalid" : ""}`}
				padded={false}
			>
				<article class="cw-alert-points__card">
					<div class="cw-alert-points__card-top">
						<CwInput
							label={text.nameFieldLabel}
							type="text"
							value={point.name}
							oninput={(event) =>
								updatePoint(point.id, {
									name: (
										event.currentTarget as HTMLInputElement
									).value,
								})}
						/>

						<CwDropdown
							label={text.conditionFieldLabel}
							options={conditionOptions}
							value={point.condition}
							error={point.overlapError}
							onchange={(nextCondition) =>
								handleConditionChange(point.id, nextCondition)}
						/>

						<div class="cw-alert-points__remove">
							<CwButton
								variant="ghost"
								aria-label="{text.removePointButton}: {point.name}"
								onclick={() => removePoint(point.id)}
							>
								<svg
									viewBox="0 0 16 16"
									fill="none"
									aria-hidden="true"
								>
									<path
										d="M4.5 4.5l7 7M11.5 4.5l-7 7"
										stroke="currentColor"
										stroke-width="1.5"
										stroke-linecap="round"
									/>
								</svg>
								{text.removePointButton}
							</CwButton>
						</div>
					</div>

					<div
						class="cw-alert-points__values"
						class:cw-alert-points__values--range={point.condition ===
							"range"}
						class:cw-alert-points__values--with-reset={point.condition !==
							"range" && point.reset !== undefined}
					>
						{#if point.condition === "range"}
							<CwInput
								label={getLabelWithUnit(text.minValueFieldLabel)}
								type="numeric"
								value={point.min}
								error={point.minError}
								oninput={(event) =>
									updatePointFromDisplay(
										point.id,
										"min",
										(
											event.currentTarget as HTMLInputElement
										).value,
									)}
								onblur={() =>
									maybeClearDraft(
										getPointDraftKey(point.id, "min"),
									)}
							/>
							<CwInput
								label={getLabelWithUnit(text.maxValueFieldLabel)}
								type="numeric"
								value={point.max}
								error={point.maxError}
								oninput={(event) =>
									updatePointFromDisplay(
										point.id,
										"max",
										(
											event.currentTarget as HTMLInputElement
										).value,
									)}
								onblur={() =>
									maybeClearDraft(
										getPointDraftKey(point.id, "max"),
									)}
							/>
						{:else}
							<CwInput
								label={getLabelWithUnit(text.valueFieldLabel)}
								type="numeric"
								value={point.value}
								error={point.valueError}
								oninput={(event) =>
									updatePointFromDisplay(
										point.id,
										"value",
										(
											event.currentTarget as HTMLInputElement
										).value,
									)}
								onblur={() =>
									maybeClearDraft(
										getPointDraftKey(point.id, "value"),
									)}
							/>
							{#if point.reset !== undefined}
								<CwInput
									label={getLabelWithUnit(text.resetFieldLabel)}
									type="numeric"
									value={point.reset}
									error={getResetInputError(point)}
									oninput={(event) =>
										updatePointFromDisplay(
											point.id,
											"reset",
											(
												event.currentTarget as HTMLInputElement
											).value,
										)}
									onblur={() =>
										maybeClearDraft(
											getPointDraftKey(point.id, "reset"),
										)}
								/>
							{/if}
						{/if}

						<div class="cw-alert-points__color-stack">
							<CwInput
								label={text.colorFieldLabel}
								type="color"
								value={point.color}
								oninput={(event) =>
									updatePoint(point.id, {
										color: (
											event.currentTarget as HTMLInputElement
										).value,
									})}
							/>
						</div>
					</div>

					{#if point.min && point.max && point.min === point.max}
						<p class="cw-alert-points__warning" role="status">
							{text.minEqualsMaxWarning}
						</p>
					{/if}
				</article>
			</CwCard>
		{/each}
	</div>
</section>

<style>
	.cw-alert-points {
		container: cw-alert-points / inline-size;
		display: grid;
		gap: var(--cw-space-5);
	}

	.cw-alert-points__toolbar {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--cw-space-4);
		align-items: end;
	}

	.cw-alert-points__toolbar-fields {
		display: grid;
		grid-template-columns: minmax(8rem, 10rem) minmax(12rem, 16rem);
		gap: var(--cw-space-4);
		align-items: end;
	}

	.cw-alert-points__toolbar-field {
		display: grid;
		gap: var(--cw-space-2);
	}

	:global(.cw-alert-points__preview-card .cw-card__body),
	:global(.cw-alert-points__card-shell .cw-card__body) {
		padding: 0;
	}

	:global(.cw-alert-points__card-shell--invalid) {
		border-color: color-mix(
			in srgb,
			var(--cw-tone-danger-border) 60%,
			var(--cw-border-default)
		);
	}

	.cw-alert-points__preview {
		display: grid;
		gap: var(--cw-space-4);
		padding: clamp(1rem, 2vw, 1.5rem);
	}

	.cw-alert-points__plot {
		display: grid;
		gap: var(--cw-space-3);
	}

	.cw-alert-points__legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--cw-space-2);
	}

	.cw-alert-points__legend-item {
		display: inline-flex;
		align-items: center;
		gap: var(--cw-space-2);
		padding: 0.45rem 0.7rem;
		border-radius: var(--cw-radius-full);
		background: color-mix(
			in srgb,
			var(--cw-alert-color) 12%,
			var(--cw-bg-base)
		);
		border: 1px solid
			color-mix(in srgb, var(--cw-alert-color) 24%, transparent);
	}

	.cw-alert-points__legend-item--inactive {
		opacity: 0.62;
	}

	.cw-alert-points__legend-swatch {
		width: 0.75rem;
		height: 0.75rem;
		border-radius: var(--cw-radius-full);
		background: var(--cw-alert-color);
		box-shadow: 0 0 0 2px
			color-mix(in srgb, var(--cw-alert-color) 18%, transparent);
	}

	.cw-alert-points__legend-copy {
		display: grid;
		gap: 0.08rem;
	}

	.cw-alert-points__legend-copy strong {
		font-size: var(--cw-text-xs);
		font-weight: var(--cw-font-semibold);
		color: var(--cw-text-primary);
	}

	.cw-alert-points__legend-copy span {
		font-size: var(--cw-text-xs);
		color: var(--cw-text-muted);
	}

	.cw-alert-points__legend-reset {
		display: inline-flex;
		align-items: center;
		gap: var(--cw-space-1);
		color: color-mix(in srgb, var(--cw-alert-color) 70%, var(--cw-text-muted));
	}

	.cw-alert-points__legend-reset :global(svg) {
		width: 0.82rem;
		height: 0.82rem;
		flex: 0 0 auto;
	}

	.cw-alert-points__legend-reset--inactive {
		color: var(--cw-text-muted);
	}

	.cw-alert-points__legend-reset--danger {
		color: var(--cw-tone-danger-text);
	}

	.cw-alert-points__line-visual {
		position: relative;
		height: 3rem;
		border-radius: var(--cw-radius-md);
		overflow: hidden;
		background-color: var(--cw-bg-muted);
		border: 1px solid
			color-mix(in srgb, var(--cw-border-default) 72%, transparent);
	}

	.cw-alert-points__line-visual--with-reset {
		height: 5.2rem;
	}

	.cw-alert-points__line-guide,
	.cw-alert-points__ray,
	.cw-alert-points__segment {
		position: absolute;
		top: 50%;
		transform: translateY(-50%);
	}

	.cw-alert-points__line-visual--with-reset .cw-alert-points__line-guide,
	.cw-alert-points__line-visual--with-reset .cw-alert-points__ray,
	.cw-alert-points__line-visual--with-reset .cw-alert-points__segment {
		top: 36%;
	}

	.cw-alert-points__line-guide {
		left: 0.75rem;
		right: 0.75rem;
		height: 2px;
		background: color-mix(
			in srgb,
			var(--cw-border-default) 88%,
			transparent
		);
	}

	.cw-alert-points__line-center {
		position: absolute;
		top: 0.4rem;
		bottom: 0.4rem;
		left: 50%;
		width: 1px;
		background-color: color-mix(in srgb, var(--cw-accent) 42%, transparent);
	}

	.cw-alert-points__dot,
	.cw-alert-points__endpoint {
		position: absolute;
		top: 50%;
		transform: translate(-50%, -50%);
		width: 1rem;
		height: 1rem;
		border-radius: var(--cw-radius-full);
		border: 2px solid var(--cw-alert-color);
		background: var(--cw-bg-base);
		box-shadow: 0 0 0 4px
			color-mix(in srgb, var(--cw-alert-color) 14%, transparent);
		z-index: 2;
	}

	.cw-alert-points__line-visual--with-reset .cw-alert-points__dot,
	.cw-alert-points__line-visual--with-reset .cw-alert-points__endpoint {
		top: 36%;
	}

	.cw-alert-points__dot-core {
		display: block;
		width: 100%;
		height: 100%;
		border-radius: inherit;
		background: var(--cw-alert-color);
		transform: scale(0.58);
	}

	.cw-alert-points__endpoint--filled {
		background: var(--cw-alert-color);
	}

	.cw-alert-points__segment,
	.cw-alert-points__ray {
		height: 0.7rem;
		border-radius: var(--cw-radius-full);
		border: 1px solid
			color-mix(in srgb, var(--cw-alert-color) 72%, transparent);
		background-color: color-mix(
			in srgb,
			var(--cw-alert-color) 34%,
			transparent
		);
		z-index: 1;
	}

	.cw-alert-points__ray-arrow {
		position: absolute;
		top: 50%;
		transform: translateY(-50%);
		width: 0.65rem;
		height: 0.65rem;
	}

	.cw-alert-points__ray-arrow::before {
		content: "";
		position: absolute;
		inset: 0;
		border-top: 1px solid
			color-mix(in srgb, var(--cw-alert-color) 82%, transparent);
		border-right: 1px solid
			color-mix(in srgb, var(--cw-alert-color) 82%, transparent);
	}

	.cw-alert-points__ray-arrow--left {
		left: 0.3rem;
	}

	.cw-alert-points__ray-arrow--left::before {
		transform: rotate(-135deg);
	}

	.cw-alert-points__ray-arrow--right {
		right: 0.3rem;
	}

	.cw-alert-points__ray-arrow--right::before {
		transform: rotate(45deg);
	}

	.cw-alert-points__reset-guide {
		position: absolute;
		top: 68%;
		left: 0.75rem;
		right: 0.75rem;
		border-top: 1px dashed
			color-mix(in srgb, var(--cw-border-strong) 48%, transparent);
	}

	.cw-alert-points__reset-ray {
		position: absolute;
		top: 68%;
		transform: translateY(-50%);
		height: 0.42rem;
		border-radius: var(--cw-radius-full);
		border: 1px dashed
			color-mix(in srgb, var(--cw-alert-color) 74%, transparent);
		background-color: color-mix(
			in srgb,
			var(--cw-alert-color) 18%,
			transparent
		);
		z-index: 1;
	}

	.cw-alert-points__reset-ray--left {
		left: 0;
	}

	.cw-alert-points__reset-marker {
		position: absolute;
		top: 68%;
		transform: translate(-50%, -50%);
		display: grid;
		place-items: center;
		width: 1.35rem;
		height: 1.35rem;
		border-radius: var(--cw-radius-full);
		border: 2px solid var(--cw-alert-color);
		background: var(--cw-bg-base);
		color: var(--cw-alert-color);
		box-shadow: 0 0 0 4px
			color-mix(in srgb, var(--cw-alert-color) 12%, transparent);
		z-index: 3;
	}

	.cw-alert-points__reset-marker :global(svg) {
		width: 0.82rem;
		height: 0.82rem;
	}

	.cw-alert-points__reset-marker--filled {
		background: var(--cw-alert-color);
		color: var(--cw-bg-base);
	}

	.cw-alert-points__reset-marker--danger {
		border-color: var(--cw-tone-danger-text);
		color: var(--cw-tone-danger-text);
		box-shadow: 0 0 0 4px
			color-mix(in srgb, var(--cw-tone-danger-text) 12%, transparent);
	}

	.cw-alert-points__reset-marker--filled.cw-alert-points__reset-marker--danger {
		background: var(--cw-tone-danger-text);
		color: var(--cw-bg-base);
	}

	.cw-alert-points__empty {
		display: grid;
		place-items: center;
		text-align: center;
		min-height: 6rem;
		padding: var(--cw-space-4);
		border-radius: var(--cw-radius-md);
		border: 1px dashed
			color-mix(in srgb, var(--cw-border-default) 78%, transparent);
		background: color-mix(in srgb, var(--cw-bg-muted) 72%, transparent);
		color: var(--cw-text-muted);
	}

	.cw-alert-points__empty p {
		margin: 0;
		font-weight: var(--cw-font-medium);
		color: var(--cw-text-primary);
	}

	.cw-alert-points__empty span {
		font-size: var(--cw-text-sm);
	}

	.cw-alert-points__plot-note {
		margin: 0;
		font-size: var(--cw-text-xs);
		color: var(--cw-text-muted);
	}

	.cw-alert-points__plot-note--danger {
		color: var(--cw-tone-danger-text);
	}

	.cw-alert-points__axis {
		position: relative;
		height: 3.5rem;
		padding-top: var(--cw-space-2);
		border-top: 1px solid
			color-mix(in srgb, var(--cw-border-default) 72%, transparent);
	}

	.cw-alert-points__tick {
		position: absolute;
		top: 0;
		transform: translateX(-50%);
		display: grid;
		justify-items: center;
		gap: var(--cw-space-1);
	}

	.cw-alert-points__tick-mark {
		width: 1px;
		height: 0.65rem;
		background: color-mix(
			in srgb,
			var(--cw-border-strong) 70%,
			transparent
		);
	}

	.cw-alert-points__tick-label {
		font-size: var(--cw-text-xs);
		color: var(--cw-text-muted);
		white-space: nowrap;
	}

	.cw-alert-points__tick-label--center {
		color: var(--cw-accent);
		font-weight: var(--cw-font-semibold);
	}

	.cw-alert-points__editor {
		display: grid;
		gap: var(--cw-space-4);
	}

	.cw-alert-points__card {
		display: grid;
		gap: var(--cw-space-4);
		padding: clamp(1rem, 2vw, 1.35rem);
	}

	.cw-alert-points__card-top {
		display: grid;
		grid-template-columns: minmax(14rem, 1fr) minmax(14rem, 18rem) auto;
		gap: var(--cw-space-4);
		align-items: end;
	}

	.cw-alert-points__color-stack,
	.cw-alert-points__remove {
		display: grid;
		gap: var(--cw-space-2);
	}

	.cw-alert-points__values {
		display: grid;
		grid-template-columns: minmax(12rem, 1fr) minmax(9rem, 11rem);
		gap: var(--cw-space-4);
		align-items: end;
	}

	.cw-alert-points__values--range,
	.cw-alert-points__values--with-reset {
		grid-template-columns: minmax(12rem, 1fr) minmax(12rem, 1fr) minmax(
				9rem,
				11rem
			);
	}

	.cw-alert-points__warning {
		margin: 0;
		padding: var(--cw-space-2) var(--cw-space-3);
		border: 1px solid var(--cw-tone-warning-border);
		border-radius: var(--cw-radius-md);
		background: var(--cw-tone-warning-bg-subtle);
		color: var(--cw-tone-warning-text);
		font-size: var(--cw-text-sm);
	}

	.cw-alert-points__remove :global(.cw-button) {
		color: var(--cw-tone-danger-text);
	}

	.cw-alert-points__remove :global(.cw-button:hover) {
		background: var(--cw-tone-danger-bg-subtle);
		color: var(--cw-tone-danger-text);
	}

	@container cw-alert-points (max-width: 60rem) {
		.cw-alert-points__card-top {
			grid-template-columns: repeat(2, minmax(12rem, 1fr));
		}
	}

	@container cw-alert-points (max-width: 45rem) {
		.cw-alert-points__toolbar-fields,
		.cw-alert-points__card-top,
		.cw-alert-points__values {
			grid-template-columns: 1fr;
		}

		.cw-alert-points__toolbar {
			align-items: stretch;
		}

		.cw-alert-points__tick-label {
			font-size: var(--cw-text-xs);
		}
	}
</style>
