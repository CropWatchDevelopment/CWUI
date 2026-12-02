/**
 * The status every CWUI form control shows in the bar inside its left edge
 * (CwFieldStatusBar): red for an error, green for an accepted value, blue for
 * a note. Pure functions, so they can be tested without a browser.
 */

export type CwFieldStatusTone = 'danger' | 'success' | 'info';

/** The validation props every control with a status bar takes. */
export interface CwFieldStatusProps {
	/**
	 * What is wrong with the value. Turns the status bar red (the side of the
	 * field flashes when the error first appears); hovering or tapping the bar
	 * shows the message in a tooltip.
	 */
	error?: string;
	/**
	 * The value is accepted: green status bar. A string is the bar's tooltip;
	 * `true` shows `labels.statusValid`. `error` wins over it.
	 */
	valid?: boolean | string;
	/** A note about the value: blue status bar with the note in its tooltip. `error` and `valid` win over it. */
	info?: string;
}

/** Overridable text of the status bar (i18n). */
export interface CwFieldStatusLabels {
	/** Name of the status bar while `error` is set. */
	statusError: string;
	/** Name of the status bar while `valid` is set, and its tooltip when `valid` is `true`. */
	statusValid: string;
	/** Name of the status bar while `info` is set. */
	statusInfo: string;
}

export const CW_FIELD_STATUS_LABELS: CwFieldStatusLabels = {
	statusError: 'Error',
	statusValid: 'Looks good',
	statusInfo: 'Information'
};

/** The one status a field shows. */
export interface CwFieldStatus {
	tone: CwFieldStatusTone;
	/** Accessible name of the bar ("Error"). */
	name: string;
	/** The tooltip text. */
	message: string;
}

/**
 * The status to show, strongest first: an error, then an accepted value, then
 * a note. Null when there is nothing to say (no bar).
 */
export function cwFieldStatus(
	{ error, valid, info }: CwFieldStatusProps,
	labels: CwFieldStatusLabels = CW_FIELD_STATUS_LABELS
): CwFieldStatus | null {
	if (error) return { tone: 'danger', name: labels.statusError, message: error };
	if (valid) {
		const message = typeof valid === 'string' ? valid : labels.statusValid;
		return { tone: 'success', name: labels.statusValid, message };
	}
	if (info) return { tone: 'info', name: labels.statusInfo, message: info };
	return null;
}

/** The ids for `aria-describedby`: the caller's own, then the status, then the hint. */
export function cwDescribedBy(...ids: Array<string | false | null | undefined>): string | undefined {
	return ids.filter(Boolean).join(' ') || undefined;
}
