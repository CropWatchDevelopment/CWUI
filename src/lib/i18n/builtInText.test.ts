import { describe, expect, it } from 'vitest';
import { ALERT_LEVELS_TEXT } from '../components/cwAlertLevelsText.js';
import { COMMON_TEXT } from '../components/cwCommonText.js';
import { COMPARE_TEXT } from '../components/cwCompareText.js';
import { LANGUAGE_TEXT } from '../components/cwLanguageText.js';
import { RULE_CONDITION_TEXT } from '../components/cwRuleConditionText.js';
import { DLI_CARD_TEXT } from '../components/dliCardText.js';
import { CW_LANGUAGES } from './cwLanguage.js';

type Text = Record<string, unknown>;

/** The values a text takes: its `{tokens}`, or the arguments it puts in. */
function values(text: unknown): string[] {
	if (typeof text === 'function') {
		const args = Array.from({ length: text.length }, (_, index) => `«${index}»`);
		const result = String(text(...args));
		return args.filter((arg) => result.includes(arg));
	}
	return [...new Set(String(text).match(/\{\w+\}/g))].sort();
}

const TEXTS: [string, Partial<Record<string, object>>][] = [
	['alert levels', ALERT_LEVELS_TEXT],
	['common', COMMON_TEXT],
	['compare', COMPARE_TEXT],
	['language', LANGUAGE_TEXT],
	['rule condition', RULE_CONDITION_TEXT],
	['DLI card', DLI_CARD_TEXT]
];

describe.each(TEXTS)('built-in text: %s', (_, text) => {
	it.each(CW_LANGUAGES)('is complete in %s, with the values the English has', (language) => {
		const english = text.en as Text;
		const translated = text[language] as Text;
		expect(Object.keys(translated)).toEqual(Object.keys(english));
		for (const key of Object.keys(english)) {
			expect(translated[key], key).toBeTruthy();
			expect(values(translated[key]), key).toEqual(values(english[key]));
		}
	});
});
