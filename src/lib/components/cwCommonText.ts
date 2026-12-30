/** Words of components that have no text file of their own. They follow `setCwLocale`. */
import { cwTextFor, type CwText } from '../i18n/cwLanguage.js';

export interface CwCommonText {
	closeDialog: string;
	dismissToast: string;
	toasts: string;
	loading: string;
	noReadings: string;
	options: string;
}

export const COMMON_TEXT: CwText<CwCommonText> = {
	en: {
		closeDialog: 'Close dialog',
		dismissToast: 'Dismiss notification',
		toasts: 'Notifications',
		loading: 'Loading…',
		noReadings: 'No detailed readings available yet.',
		options: 'Options'
	},
	ja: {
		closeDialog: 'ダイアログを閉じる',
		dismissToast: '通知を閉じる',
		toasts: '通知',
		loading: '読み込み中…',
		noReadings: '詳細な測定値はまだありません。',
		options: '選択肢'
	},
	es: {
		closeDialog: 'Cerrar el cuadro de diálogo',
		dismissToast: 'Cerrar la notificación',
		toasts: 'Notificaciones',
		loading: 'Cargando…',
		noReadings: 'Aún no hay lecturas detalladas.',
		options: 'Opciones'
	},
	vi: {
		closeDialog: 'Đóng hộp thoại',
		dismissToast: 'Đóng thông báo',
		toasts: 'Thông báo',
		loading: 'Đang tải…',
		noReadings: 'Chưa có số đo chi tiết.',
		options: 'Lựa chọn'
	}
};

export function cwCommonText(locale?: string | null): CwCommonText {
	return cwTextFor(COMMON_TEXT, locale);
}
