/**
 * Built-in text of the language controls, one entry per language. They pick it
 * from the language in use; a `labels` prop overrides any string.
 */
import { cwTextFor, type CwText } from '../i18n/cwLanguage.js';

export interface CwLanguageSwitcherLabels {
	/** Name of the language row and of the choice. */
	language: string;
	/** Trigger label when no visible `label`. `{language}` is replaced with the current language. */
	change: string;
	/** Accessible label for the options list when no visible `label`. */
	options: string;
	/** Shown when `options` is empty. */
	empty: string;
	/** Announced while `setLocale` is pending. */
	applying: string;
	/** Screen-reader hint on the trigger. */
	open: string;
}

/** Every language the language controls have text for. */
export const LANGUAGE_TEXT: CwText<CwLanguageSwitcherLabels> = {
	en: {
		language: 'Language',
		change: 'Change language, current {language}',
		options: 'Language options',
		empty: 'No languages configured',
		applying: 'Applying language…',
		open: 'Open language menu'
	},
	ja: {
		language: '言語',
		change: '言語を変更（現在：{language}）',
		options: '言語の選択肢',
		empty: '言語が設定されていません',
		applying: '言語を切り替えています…',
		open: '言語メニューを開く'
	},
	es: {
		language: 'Idioma',
		change: 'Cambiar idioma, actual: {language}',
		options: 'Opciones de idioma',
		empty: 'No hay idiomas configurados',
		applying: 'Cambiando el idioma…',
		open: 'Abrir el menú de idiomas'
	},
	vi: {
		language: 'Ngôn ngữ',
		change: 'Đổi ngôn ngữ, hiện tại: {language}',
		options: 'Các ngôn ngữ',
		empty: 'Chưa thiết lập ngôn ngữ',
		applying: 'Đang đổi ngôn ngữ…',
		open: 'Mở menu ngôn ngữ'
	}
};

/** The language controls' text for a locale, English when there is none. */
export function cwLanguageText(locale?: string | null): CwLanguageSwitcherLabels {
	return cwTextFor(LANGUAGE_TEXT, locale);
}
