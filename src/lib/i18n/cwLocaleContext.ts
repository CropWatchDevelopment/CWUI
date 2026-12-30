/**
 * The locale of a whole app, set once near its root. Components with a word or
 * two of their own ("Close dialog") follow it, so no call site has to pass text.
 */
import { getContext, hasContext, setContext } from 'svelte';

const KEY = Symbol('cw-locale');

/** Call it while the root layout initialises. A function, so the locale can change. */
export function setCwLocale(locale: () => string | undefined): void {
	setContext(KEY, locale);
}

/** The app's locale, undefined when none is set. Only while a component initialises. */
export function useCwLocale(): () => string | undefined {
	return hasContext(KEY) ? getContext<() => string | undefined>(KEY) : () => undefined;
}
