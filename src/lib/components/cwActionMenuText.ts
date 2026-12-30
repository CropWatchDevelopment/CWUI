/**
 * `CwActionMenu`'s built-in text, one entry per language. The menu picks it
 * from its `locale`; its `labels` prop overrides any string.
 */
import { cwTextFor, type CwText } from '../i18n/cwLanguage.js';
import type { CwActionMenuLabels } from './CwActionMenu.svelte';

const TEXT: CwText<Required<CwActionMenuLabels>> = {
	en: { trigger: 'More actions' },
	ja: { trigger: 'その他の操作' },
	es: { trigger: 'Más acciones' },
	vi: { trigger: 'Thao tác khác' }
};

export function cwActionMenuText(locale?: string | null): Required<CwActionMenuLabels> {
	return cwTextFor(TEXT, locale);
}
