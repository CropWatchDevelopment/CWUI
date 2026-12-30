// ── Components ──────────────────────────────────────────────
export { default as CwButton } from './components/CwButton.svelte';
export { default as CwBadge } from './components/CwBadge.svelte';
export { default as CwChip } from './components/CwChip.svelte';
export { default as CwCard } from './components/CwCard.svelte';
export { default as CwCardDataRowItem } from './components/CwCardDataRowItem.svelte';
export { default as CwDataList } from './components/CwDataList.svelte';
export { default as CwInput } from './components/CwInput.svelte';
export { default as CwCheckbox } from './components/CwCheckbox.svelte';
export { default as CwRadio } from './components/CwRadio.svelte';
export { default as CwTimePicker } from './components/CwTimePicker.svelte';
export { default as CwTextArea } from './components/CwTextArea.svelte';
export { default as CwSpinner } from './components/CwSpinner.svelte';
export { default as CwSwitch } from './components/CwSwitch.svelte';
export { default as CwStatusDot } from './components/CwStatusDot.svelte';
export { default as CwDropdown } from './components/CwDropdown.svelte';
export { default as CwMultiSelect } from './components/CwMultiSelect.svelte';
export { default as CwDialog } from './components/CwDialog.svelte';
export { default as CwDrawer } from './components/CwDrawer.svelte';
export { default as CwDuration } from './components/CwDuration.svelte';
export { default as CwHeader } from './components/CwHeader.svelte';
export { default as CwOfflineOverlay } from './components/CwOfflineOverlay.svelte';
export { default as CwSearchInput } from './components/CwSearchInput.svelte';
export { default as CwDataTable } from './components/CwDataTable.svelte';
export { default as CwLineChart } from './components/CwLineChart.svelte';
export { default as CwResponsiveLineChart } from './components/CwResponsiveLineChart.svelte';
export { default as CwDeviceLineChartSection } from './components/CwDeviceLineChartSection.svelte';
export { default as CwDonutChart } from './components/CwDonutChart.svelte';
export { default as CwStackedBarChart } from './components/CwStackedBarChart.svelte';
export { default as DliCard } from './components/DliCard.svelte';
/** Cw-prefixed name for `DliCard` (preferred). */
export { default as CwDliCard } from './components/DliCard.svelte';
export { default as CwPPFDChart } from './components/CwPPFDChart.svelte';
export { default as CwVPDChart } from './components/CwVPDChart.svelte';
export { default as CwAboveBelowChart } from './components/CwAboveBelowChart.svelte';
export { default as CwCompareTable } from './components/CwCompareTable.svelte';
export { default as CwCompareDays } from './components/CwCompareDays.svelte';
export { default as CwCompareHours } from './components/CwCompareHours.svelte';
export { default as CwColoredArrowTimeline } from './components/CwColoredArrowTimeline.svelte';
export { default as CwWindCompass } from './components/CwWindCompass.svelte';
export { default as CwDateTimeRangePicker } from './components/CwDateTimeRangePicker.svelte';
export { default as CwThemePicker } from './components/CwThemePicker.svelte';
export { default as CwLanguageSwitcher } from './components/CwLanguageSwitcher.svelte';
export { default as CwLanguageChoice } from './components/CwLanguageChoice.svelte';
export { default as CwLanguageIcon } from './components/CwLanguageIcon.svelte';
export { default as CwListBox } from './components/CwListBox.svelte';
export { default as CwProfileMenu } from './components/CwProfileMenu.svelte';
export { default as CwSeparator } from './components/CwSeparator.svelte';
export { default as CwSideNav } from './components/CwSideNav.svelte';
export { default as CwTabs } from './components/CwTabs.svelte';
export { default as CwTooltip } from './components/CwTooltip.svelte';
export { default as CwFieldStatusBar } from './components/CwFieldStatusBar.svelte';
export { default as CwNotice } from './components/CwNotice.svelte';
export { default as CwSegmentedControl } from './components/CwSegmentedControl.svelte';
export { default as CwCalendar } from './components/CwCalendar.svelte';
export { default as CwCalendarScroll } from './components/CwCalendarScroll.svelte';
export { default as CwCopy } from './components/CwCopy.svelte';
export { default as CwActionMenu } from './components/CwActionMenu.svelte';
export { default as CwHelp } from './components/CwHelp.svelte';
export { default as CwRuleCondition } from './components/CwRuleCondition.svelte';
export { default as CwAlertLevels } from './components/CwAlertLevels.svelte';
export { default as CwExpandPanel } from './components/CwExpandPanel.svelte';
export { default as CwHeatmap } from './components/CwHeatmap.svelte';
export { default as CwLocationCard } from './components/CwLocationCard.svelte';
export { default as CwSensorCard } from './components/CwSensorCard.svelte';
export { default as CwStatCard } from './components/CwStatCard.svelte';
/** @deprecated Use CwRuleCondition (rules) or CwAlertLevels (report levels). */
export { default as CwAlertPointsEditor } from './components/CwAlertPointsEditor.svelte';

// ── Toast system ────────────────────────────────────────────
export { default as CwToastContainer } from './components/CwToastContainer.svelte';
export { default as CwToastItemComponent } from './components/CwToastItem.svelte';
export {
	CW_TOAST_DEFAULT_DURATION,
	createCwToastContext,
	hasCwToastContext,
	useCwToast
} from './components/cwToastContext.svelte.js';
export type { CwToastApi, CwToastOptions } from './components/cwToastContext.svelte.js';

// ── Alarm system (non-visual) ──────────────────────────────
export { createCwAlarmScheduler, createCwAlarmContext, useCwAlarm } from './components/cwAlarmContext.svelte.js';

// ── Device refresh scheduler (non-visual) ──────────────────
export {
	attachCwDeviceRefreshVisibility,
	createCwDeviceRefreshScheduler,
	normalizeCwUploadIntervalMinutes
} from './utils/cwDeviceRefresh.js';
export type {
	CwDeviceFreshness,
	CwDeviceRefreshEntry,
	CwDeviceRefreshOptions,
	CwDeviceRefreshResult,
	CwDeviceRefreshScheduler
} from './utils/cwDeviceRefresh.js';

// ── Responsive helpers ─────────────────────────────────────
export {
	CW_VIEW_SIZE_BREAKPOINTS,
	getCwViewSize,
	isCwDesktopView,
	isCwPhoneView,
	isCwTabletView
} from './utils/cwViewSize.js';

// ── Formatting ─────────────────────────────────────────────
export {
	CW_EMPTY_VALUE,
	formatCwMeasurement,
	formatCwNumber,
	isCwFiniteNumber,
	joinCwUnit
} from './utils/cwFormat.js';
export type { CwFormatNumberOptions } from './utils/cwFormat.js';

// ── Chart color conventions ────────────────────────────────
export { metricColor, normalizeMetric, METRIC_COLORS } from './utils/metricColors.js';
export type { MetricColor } from './utils/metricColors.js';

// ── Built-in component text (English, Japanese; English fallback) ─
export { CW_LANGUAGES, CW_DEFAULT_LANGUAGE, cwLanguageFor, cwTextFor } from './i18n/cwLanguage.js';
export type { CwLanguage, CwText } from './i18n/cwLanguage.js';
export { setCwLocale, useCwLocale } from './i18n/cwLocaleContext.js';
export { cwLanguageText } from './components/cwLanguageText.js';
export type { CwLanguageSwitcherLabels } from './components/cwLanguageText.js';
export { cwCompareText, COMPARE_TEXT } from './components/cwCompareText.js';
export type { CwCompareLabels } from './components/cwCompareText.js';
export { cwCompareDifference } from './components/cwCompare.js';
export type {
	CwCompareDifference,
	CwCompareDifferenceKind,
	CwCompareDifferenceOptions,
	CwCompareDirection,
	CwComparePair,
	CwCompareScale,
	CwCompareSide
} from './components/cwCompare.js';
export type { CwCompareGroup, CwCompareRow } from './components/CwCompareTable.svelte';
export type { CwCompareDaysRow } from './components/CwCompareDays.svelte';
export { cwDliCardText, DLI_CARD_TEXT } from './components/dliCardText.js';
export { cwRuleConditionText, RULE_CONDITION_TEXT } from './components/cwRuleConditionText.js';
export { cwFieldStatus, cwDescribedBy, CW_FIELD_STATUS_LABELS } from './components/cwFieldStatus.js';
export type {
	CwFieldStatus,
	CwFieldStatusLabels,
	CwFieldStatusProps,
	CwFieldStatusTone
} from './components/cwFieldStatus.js';
export { cwAlertLevelsText, ALERT_LEVELS_TEXT } from './components/cwAlertLevelsText.js';
export type { CwAlertLevelsLabels } from './components/cwAlertLevelsText.js';
export {
	alertLevelOverlaps,
	alertLevelProblems,
	areAlertLevelsValid,
	CW_ALERT_LEVEL_COLORS,
	CW_ALERT_LEVEL_CONDITIONS
} from './components/cwAlertLevels.js';
export type {
	CwAlertLevelField,
	CwAlertLevelProblem,
	CwAlertLevelProblemKind
} from './components/cwAlertLevels.js';
export type { CwRuleConditionLabels } from './components/cwRuleConditionText.js';
export {
	CW_RULE_CONDITIONS,
	isRuleConditionValid,
	isRuleResetOnSafeSide,
	ruleDirection,
	ruleLimitProblems,
	suggestedRuleReset
} from './components/cwRuleCondition.js';
export type {
	CwRuleDirection,
	CwRuleProblem,
	CwRuleProblemKind,
	CwRuleUnit
} from './components/cwRuleCondition.js';

// ── DLI card outlook (today's progress against the target) ─
export { cwDliOutlook, CW_DLI_OUTLOOK_MIN_SHARE } from './components/cwDliOutlook.js';
export type {
	CwDliDayProgress,
	CwDliOutlook,
	CwDliOutlookStatus
} from './components/cwDliOutlook.js';

// ── Above & below ground chart (data model + helpers) ─────
export {
	judgeCwReading,
	summarizeCwDayNight,
	summarizeCwReadings
} from './components/cwAboveBelowChart.js';
export type {
	CwAboveBelowDayNight,
	CwAboveBelowIcon,
	CwAboveBelowLight,
	CwAboveBelowMetric,
	CwAboveBelowPoint,
	CwAboveBelowStatus,
	CwAboveBelowSummary,
	CwAboveBelowTarget,
	CwDayNightSummary
} from './components/cwAboveBelowChart.js';

// ── Colored arrow timeline (data model + helpers) ─────────
export {
	CW_COLORED_ARROW_TIMELINE_MIN_ITEM_WIDTH,
	CW_COLORED_ARROW_TIMELINE_PALETTE,
	cwColoredArrowTimelineColor,
	resolveCwColoredArrowTimelineOrientation
} from './components/cwColoredArrowTimeline.js';
export type {
	CwColoredArrowTimelineItem,
	CwColoredArrowTimelineOrientation
} from './components/cwColoredArrowTimeline.js';

// ── Types ───────────────────────────────────────────────────
export type {
	CwTone,
	CwButtonVariant,
	CwBadgePosition,
	CwSwitchLabelPosition,
	CwStatusDotStatus,
	CwSize,
	CwIconSource,
	CwSelectAction,
	CwViewSize,
	CwRadioValue,
	CwChipVariant,
	CwTableQuery,
	CwTableResult,
	CwColumnDef,
	CwLineSeries,
	CwNoDataMessage,
	CwLineChartAlertSeverity,
	CwLineChartAlert,
	CwLineChartDataPoint,
	CwLineChartSecondaryDataPoint,
	CwLineChartAlertPoint,
	CwLineChartThreshold,
	CwResponsiveLineDataPoint,
	CwResponsiveLineThreshold,
	CwResponsiveLineSeries,
	CwResponsiveLineTheme,
	CwResponsiveLineLayout,
	CwResponsiveLineRangePreset,
	CwResponsiveLineSeriesStats,
	CwResponsiveLineChangeEvent,
	CwDonutSegment,
	CwStackedBarCategory,
	CwStackedBarBucket,
	CwPPFDStatus,
	CwPPFDTick,
	CwPPFDReading,
	DliStatusLabel,
	DliHistoryPoint,
	CwVPDStatus,
	CwVPDStageBandTone,
	CwVPDTick,
	CwVPDStageBand,
	CwVPDReading,
	CwWindReading,
	CwWindSpeedUnit,
	CwWindDirectionConvention,
	CwToastItem,
	CwDatePickerMode,
	CwDateGranularity,
	CwSingleDateValue,
	CwRangeDateValue,
	CwDateValue,
	CwTimeValue,
	CwTimePickerLabels,
	CwCalendarScrollItem,
	CwCalendarScrollMeta,
	CwCalendarScrollEntry,
	CwDrawerItem,
	CwListBoxItem,
	CwProfileMenuItem,
	CwSideNavMode,
	CwSideNavSide,
	CwSideNavIcon,
	CwSideNavItem,
	CwHeatmapDataPoint,
	CwDateTimeInput,
	CwAlarmRegistration,
	CwAlarmApi,
	CwLanguageFlagType,
	CwLanguageOption,
	CwCardDataRowItemData,
	CwDataListRow,
	CwSensorCardData,
	CwSensorCardDetailRow,
	CwSensorCardDevice,
	CwStatCardTrend,
	CwStatCardData,
	CwStatCardLabels,
	CwAlertPointUnit,
	CwAlertPointCondition,
	CwAlertPointRule,
	CwAlertPointsValue,
	CwAlertPointsEditorText,
	CwNoticeTone,
	CwSegmentedOption
} from './types/index.js';

// ── Component label types (i18n) ────────────────────────────
export type { CwVPDChartLabels, VpdZoneKey } from './components/CwVPDChart.svelte';
export type { CwWindCompassLabels } from './components/CwWindCompass.svelte';
export type { CwResponsiveLineChartLabels } from './components/CwResponsiveLineChart.svelte';
export type { CwOfflineOverlayLabels } from './components/CwOfflineOverlay.svelte';
export type { CwDeviceLineChartSectionLabels } from './components/CwDeviceLineChartSection.svelte';
export type { CwPPFDChartLabels } from './components/CwPPFDChart.svelte';
export type { CwAboveBelowChartLabels } from './components/CwAboveBelowChart.svelte';
export type { CwDataTableLabels } from './components/CwDataTable.svelte';
export type { DliCardLabels } from './components/DliCard.svelte';
export type { DliCardLabels as CwDliCardLabels } from './components/DliCard.svelte';
export type {
	DliStatusLabel as CwDliStatusLabel,
	DliHistoryPoint as CwDliHistoryPoint
} from './types/index.js';

// ── Sensor status helpers ──────────────────────────────────
export {
	aggregateCwSensorStatuses,
	getCwSensorStatusLabel,
	getCwSensorTone,
	getCwStatusColor
} from './components/cwSensorCardStatus.js';
export type { CwSensorStatusLabels } from './components/cwSensorCardStatus.js';
export { buildCwSensorCardDetailRows, formatCwSensorValue } from './components/cwSensorCardRows.js';
export type { CwSensorCardRowLabels } from './components/cwSensorCardRows.js';
export type { CwLineChartLabels } from './components/CwLineChart.svelte';
export type { CwHeatmapLabels } from './components/CwHeatmap.svelte';
export type { CwCalendarScrollLabels } from './components/CwCalendarScroll.svelte';
export type { CwDateTimeRangePickerLabels } from './components/CwDateTimeRangePicker.svelte';
export type { CwCopyLabels } from './components/CwCopy.svelte';
export type { CwActionMenuItem, CwActionMenuLabels } from './components/CwActionMenu.svelte';
export type { CwTabItem, CwTabsVariant } from './components/CwTabs.svelte';
export type { CwHelpLabels } from './components/CwHelp.svelte';
export type { CwSpinnerSize } from './components/CwSpinner.svelte';
export type { CwTooltipPosition } from './components/CwTooltip.svelte';
export type { CwDonutChartLabels } from './components/CwDonutChart.svelte';
export type { CwStackedBarChartLabels } from './components/CwStackedBarChart.svelte';
