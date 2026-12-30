/**
 * `CwRuleCondition`'s built-in text, one entry per language. The control
 * picks it from its `locale`; its `labels` prop overrides any string. Add a
 * language by adding its entry here (and to CW_LANGUAGES).
 *
 * `{name}` marks where a value goes: `{value}` and `{reset}` are numbers with
 * their unit ("5 °C"), `{reading}` is the reading's name, `{when}` and
 * `{back}` are the phrases below, `{gap}` is the suggested distance.
 */
import { cwTextFor, type CwText } from '../i18n/cwLanguage.js';

export interface CwRuleConditionLabels {
	/** Label of the "drops below / rises above" picker. */
	conditionLabel: string;
	conditionPlaceholder: string;
	valueLabel: string;
	valuePlaceholder: string;
	resetLabel: string;
	resetPlaceholder: string;
	/** Placeholder of the reset field while it will be filled in from the alert value. */
	resetPlaceholderAuto: string;
	/** Tooltip of the help mark on the reset label. */
	resetHelp: string;
	/** The help mark's accessible name: "Help: … (opens in a new tab)". */
	helpName: string;
	helpNewTab: string;
	/** Accessible name of the °C / °F switch. */
	unitLabel: string;

	opBelow: string;
	opBelowOrEqual: string;
	opAbove: string;
	opAboveOrEqual: string;
	opEquals: string;

	/** Under the reset field while it holds the suggested value. */
	suggestedAbove: string;
	suggestedBelow: string;
	/** The button that puts the suggested reset in. */
	useSuggested: string;

	/** The sentence that says what the rule will do. */
	summary: string;
	/** The same for "is exactly", which has no reset value. */
	summaryExact: string;
	/** In place of the sentence until the limits are complete. */
	summaryEmpty: string;
	/** `{one}` in the sentence, set in bold. */
	summaryOne: string;
	/** `{reading}` when the reading has no name. */
	summaryReading: string;
	/** Between the `{when}` phrases of two limits. */
	summaryOr: string;
	/** Between the `{back}` phrases of two limits. */
	summaryAnd: string;
	whenBelow: string;
	whenBelowOrEqual: string;
	whenAbove: string;
	whenAboveOrEqual: string;
	whenEquals: string;
	backAbove: string;
	backAtOrAbove: string;
	backBelow: string;
	backAtOrBelow: string;

	exampleTitle: string;
	exampleNote: string;
	exampleAlertLine: string;
	exampleResetLine: string;
	exampleZone: string;
	/** @deprecated No longer shown: the example chart has a time axis. */
	exampleTime: string;
	/** What the chart shows, for screen readers. */
	exampleAria: string;
	/** Tooltip heading of the example chart's markers 1 and 4. */
	exampleAlertSent: string;
	/** Screen-reader summary of the example readings. Tokens: {label}, {count}, {min}, {max}, {latest}. */
	exampleSummary: string;
	/** Read after the summary: how to move through the example readings. */
	exampleKeyboardHint: string;
	stepAlertBelow: string;
	stepAlertBelowOrEqual: string;
	stepAlertAbove: string;
	stepAlertAboveOrEqual: string;
	stepAlertText: string;
	stepHover: string;
	stepHoverText: string;
	stepResetAbove: string;
	stepResetAtOrAbove: string;
	stepResetBelow: string;
	stepResetAtOrBelow: string;
	stepResetText: string;
	/** The fourth step: `{title}` is the first step's title. */
	stepAgain: string;
	stepAgainText: string;

	/** Between two limits on one reading. */
	orLabel: string;
	orHint: string;
	addLimit: string;
	addLimitHint: string;
	removeLimit: string;

	errorCondition: string;
	errorValueMissing: string;
	errorResetMissing: string;
	errorNumber: string;
	/** Under the reset field when it is on the alert side. */
	errorResetMustBeAbove: string;
	errorResetMustBeBelow: string;
	/** The full explanation of the same mistake. */
	errorResetWrongSideBelow: string;
	errorResetWrongSideAbove: string;
	errorOverlap: string;
	errorNeverResets: string;
}

const en: CwRuleConditionLabels = {
	conditionLabel: 'Alert when it',
	conditionPlaceholder: 'Choose…',
	valueLabel: 'Alert value',
	valuePlaceholder: 'e.g. 5',
	resetLabel: 'Reset value',
	resetPlaceholder: 'e.g. 7',
	resetPlaceholderAuto: 'Filled in for you',
	resetHelp: 'Why a reset is needed',
	helpName: 'Help',
	helpNewTab: 'opens in a new tab',
	unitLabel: 'Unit',

	opBelow: 'drops below',
	opBelowOrEqual: 'drops to or below',
	opAbove: 'rises above',
	opAboveOrEqual: 'rises to or above',
	opEquals: 'is exactly',

	suggestedAbove: 'Suggested: {gap} above the alert value',
	suggestedBelow: 'Suggested: {gap} below the alert value',
	useSuggested: 'Use {value}',

	summary:
		'Sends {one} when {reading} {when}. Then it stays quiet until the reading is {back}. After that it can alert again.',
	summaryExact:
		'Sends {one} when {reading} {when}. It can alert again once the reading has been a different value.',
	summaryEmpty: 'Fill in the values to see what the rule will do.',
	summaryOne: 'one alert',
	summaryReading: 'the reading',
	summaryOr: ' or ',
	summaryAnd: ' and ',
	whenBelow: 'drops below {value}',
	whenBelowOrEqual: 'drops to {value} or below',
	whenAbove: 'rises above {value}',
	whenAboveOrEqual: 'rises to {value} or above',
	whenEquals: 'is exactly {value}',
	backAbove: 'back above {value}',
	backAtOrAbove: 'back at {value} or above',
	backBelow: 'back below {value}',
	backAtOrBelow: 'back at {value} or below',

	exampleTitle: 'Example: what this rule does',
	exampleNote: 'Sample readings',
	exampleAlertLine: 'Alert value',
	exampleResetLine: 'Reset value',
	exampleZone: 'Alert zone',
	exampleTime: 'Time',
	exampleAlertSent: 'Alert sent',
	exampleSummary: '{label}: {count} sample readings, lowest {min}, highest {max}.',
	exampleKeyboardHint: 'Use the left and right arrow keys to move between readings.',
	exampleAria:
		'Example readings over time. The reading {when} and one alert is sent. It moves around the alert value without a new alert. Once it is {back} the rule resets. Later the reading {when} again and a new alert is sent.',
	stepAlertBelow: 'Drops below {value}',
	stepAlertBelowOrEqual: 'Drops to {value} or below',
	stepAlertAbove: 'Rises above {value}',
	stepAlertAboveOrEqual: 'Rises to {value} or above',
	stepAlertText: 'One alert is sent.',
	stepHover: 'Hovers around {value}',
	stepHoverText: 'Nothing more is sent. It has not reached {reset} yet.',
	stepResetAbove: 'Back above {value}',
	stepResetAtOrAbove: 'Back at {value} or above',
	stepResetBelow: 'Back below {value}',
	stepResetAtOrBelow: 'Back at {value} or below',
	stepResetText: "The rule resets. No message is sent; the rule's history records it.",
	stepAgain: '{title} again',
	stepAgainText: 'A new alert is sent.',

	orLabel: 'OR',
	orHint: 'Either one sends the alert',
	addLimit: 'Add a second limit for this reading',
	addLimitHint: 'For example too cold or too hot.',
	removeLimit: 'Remove this limit',

	errorCondition: 'Choose when it should alert.',
	errorValueMissing: 'Enter an alert value.',
	errorResetMissing: 'Enter a reset value.',
	errorNumber: 'Enter a number.',
	errorResetMustBeAbove: 'Must be above {value}.',
	errorResetMustBeBelow: 'Must be below {value}.',
	errorResetWrongSideBelow:
		'{reset} is inside the alert zone. The reset value must be above {value}, or the rule would alert again on every reading.',
	errorResetWrongSideAbove:
		'{reset} is inside the alert zone. The reset value must be below {value}, or the rule would alert again on every reading.',
	errorOverlap:
		'This limit overlaps the one before it: some readings would match both. Change one of the values.',
	errorNeverResets:
		"With this reset value the rule could never reset: it lies inside the other limit's alert zone."
};

const ja: CwRuleConditionLabels = {
	conditionLabel: 'アラートの条件',
	conditionPlaceholder: '選択…',
	valueLabel: 'しきい値',
	valuePlaceholder: '例：5',
	resetLabel: 'リセット値',
	resetPlaceholder: '例：7',
	resetPlaceholderAuto: '自動で入力されます',
	resetHelp: 'リセットが必要な理由',
	helpName: 'ヘルプ',
	helpNewTab: '新しいタブで開きます',
	unitLabel: '単位',

	opBelow: '下回ったとき',
	opBelowOrEqual: '以下になったとき',
	opAbove: '上回ったとき',
	opAboveOrEqual: '以上になったとき',
	opEquals: 'ちょうど同じ値のとき',

	suggestedAbove: 'おすすめ：しきい値より{gap}高い値',
	suggestedBelow: 'おすすめ：しきい値より{gap}低い値',
	useSuggested: '{value}にする',

	summary:
		'{reading}が{when}と、{one}します。その後は、測定値が{back}まで通知しません。戻った後は、再びアラートを送信できます。',
	summaryExact:
		'{reading}が{when}と、{one}します。測定値が別の値になった後は、再びアラートを送信できます。',
	summaryEmpty: '値を入力すると、ルールの動きが表示されます。',
	summaryOne: 'アラートを1回送信',
	summaryReading: '測定値',
	summaryOr: 'か、',
	summaryAnd: '、かつ',
	whenBelow: '{value}を下回る',
	whenBelowOrEqual: '{value}以下になる',
	whenAbove: '{value}を上回る',
	whenAboveOrEqual: '{value}以上になる',
	whenEquals: 'ちょうど{value}になる',
	backAbove: '{value}を上回る',
	backAtOrAbove: '{value}以上に戻る',
	backBelow: '{value}を下回る',
	backAtOrBelow: '{value}以下に戻る',

	exampleTitle: '例：このルールの動き',
	exampleNote: 'サンプルの測定値',
	exampleAlertLine: 'しきい値',
	exampleResetLine: 'リセット値',
	exampleZone: 'アラート範囲',
	exampleTime: '時間',
	exampleAlertSent: 'アラート送信',
	exampleSummary: '{label}：サンプルの測定値 {count} 件、最低 {min}、最高 {max}。',
	exampleKeyboardHint: '左右の矢印キーで測定値を移動できます。',
	exampleAria:
		'時間ごとの測定値の例。測定値が{when}とアラートを1回送信します。しきい値の近くで上下しても、新しいアラートは送信されません。測定値が{back}とルールがリセットされます。その後、測定値がふたたび{when}と新しいアラートを送信します。',
	stepAlertBelow: '{value}を下回る',
	stepAlertBelowOrEqual: '{value}以下になる',
	stepAlertAbove: '{value}を上回る',
	stepAlertAboveOrEqual: '{value}以上になる',
	stepAlertText: 'アラートを1回送信します。',
	stepHover: '{value}の前後で上下する',
	stepHoverText: '追加の通知はありません。まだ{reset}に達していません。',
	stepResetAbove: '{value}を上回る',
	stepResetAtOrAbove: '{value}以上に戻る',
	stepResetBelow: '{value}を下回る',
	stepResetAtOrBelow: '{value}以下に戻る',
	stepResetText: 'ルールがリセットされます。通知は送信されず、ルールの履歴に記録されます。',
	stepAgain: 'ふたたび{title}',
	stepAgainText: '新しいアラートを送信します。',

	orLabel: 'または',
	orHint: 'どちらかに当てはまるとアラートを送信します',
	addLimit: 'このデータ項目に2つ目のしきい値を追加',
	addLimitHint: '例：低すぎる場合と高すぎる場合の両方。',
	removeLimit: 'このしきい値を削除',

	errorCondition: 'アラートの条件を選択してください。',
	errorValueMissing: 'しきい値を入力してください。',
	errorResetMissing: 'リセット値を入力してください。',
	errorNumber: '数値を入力してください。',
	errorResetMustBeAbove: '{value}より高い値にしてください。',
	errorResetMustBeBelow: '{value}より低い値にしてください。',
	errorResetWrongSideBelow:
		'{reset}はアラート範囲の中です。リセット値は{value}より高い値にしてください。このままでは、測定のたびにアラートが送信されます。',
	errorResetWrongSideAbove:
		'{reset}はアラート範囲の中です。リセット値は{value}より低い値にしてください。このままでは、測定のたびにアラートが送信されます。',
	errorOverlap:
		'このしきい値は、前のしきい値と範囲が重なっています。どちらかの値を変更してください。',
	errorNeverResets:
		'このリセット値ではルールがリセットされません。もう一方のしきい値のアラート範囲に入っています。'
};

const es: CwRuleConditionLabels = {
	conditionLabel: 'Alertar cuando',
	conditionPlaceholder: 'Elegir…',
	valueLabel: 'Valor de alerta',
	valuePlaceholder: 'p. ej., 5',
	resetLabel: 'Valor de restablecimiento',
	resetPlaceholder: 'p. ej., 7',
	resetPlaceholderAuto: 'Se completa solo',
	resetHelp: 'Por qué se necesita un restablecimiento',
	helpName: 'Ayuda',
	helpNewTab: 'se abre en una pestaña nueva',
	unitLabel: 'Unidad',

	opBelow: 'baja de',
	opBelowOrEqual: 'baja a este valor o menos',
	opAbove: 'sube de',
	opAboveOrEqual: 'sube a este valor o más',
	opEquals: 'es exactamente',

	suggestedAbove: 'Sugerido: {gap} por encima del valor de alerta',
	suggestedBelow: 'Sugerido: {gap} por debajo del valor de alerta',
	useSuggested: 'Usar {value}',

	summary: 'Envía {one} cuando {reading} {when}. Después no avisa hasta que la lectura {back}. A partir de ahí puede volver a alertar.',
	summaryExact: 'Envía {one} cuando {reading} {when}. Puede volver a alertar una vez que la lectura haya tenido otro valor.',
	summaryEmpty: 'Complete los valores para ver qué hará la regla.',
	summaryOne: 'una alerta',
	summaryReading: 'la lectura',
	summaryOr: ' o ',
	summaryAnd: ' y ',
	whenBelow: 'baja de {value}',
	whenBelowOrEqual: 'baja a {value} o menos',
	whenAbove: 'sube de {value}',
	whenAboveOrEqual: 'sube a {value} o más',
	whenEquals: 'es exactamente {value}',
	backAbove: 'suba de {value}',
	backAtOrAbove: 'suba a {value} o más',
	backBelow: 'baje de {value}',
	backAtOrBelow: 'baje a {value} o menos',

	exampleTitle: 'Ejemplo: qué hace esta regla',
	exampleNote: 'Lecturas de ejemplo',
	exampleAlertLine: 'Valor de alerta',
	exampleResetLine: 'Valor de restablecimiento',
	exampleZone: 'Zona de alerta',
	exampleTime: 'Hora',
	exampleAlertSent: 'Alerta enviada',
	exampleSummary: '{label}: {count} lecturas de ejemplo, mínima {min}, máxima {max}.',
	exampleKeyboardHint: 'Use las flechas izquierda y derecha para pasar de una lectura a otra.',
	exampleAria: 'Lecturas de ejemplo a lo largo del tiempo. La lectura {when} y se envía una alerta. Oscila alrededor del valor de alerta sin que se envíe otra. En cuanto la lectura {back}, la regla se restablece. Más tarde la lectura {when} otra vez y se envía una alerta nueva.',
	stepAlertBelow: 'Baja de {value}',
	stepAlertBelowOrEqual: 'Baja a {value} o menos',
	stepAlertAbove: 'Sube de {value}',
	stepAlertAboveOrEqual: 'Sube a {value} o más',
	stepAlertText: 'Se envía una alerta.',
	stepHover: 'Oscila alrededor de {value}',
	stepHoverText: 'No se envía nada más. Aún no ha llegado a {reset}.',
	stepResetAbove: 'Vuelve a subir de {value}',
	stepResetAtOrAbove: 'Vuelve a subir a {value} o más',
	stepResetBelow: 'Vuelve a bajar de {value}',
	stepResetAtOrBelow: 'Vuelve a bajar a {value} o menos',
	stepResetText: 'La regla se restablece. No se envía ningún mensaje; queda registrado en el historial de la regla.',
	stepAgain: '{title} otra vez',
	stepAgainText: 'Se envía una alerta nueva.',

	orLabel: 'O',
	orHint: 'Cualquiera de los dos envía la alerta',
	addLimit: 'Agregar un segundo límite para esta lectura',
	addLimitHint: 'Por ejemplo, demasiado frío o demasiado calor.',
	removeLimit: 'Quitar este límite',

	errorCondition: 'Elija cuándo debe alertar.',
	errorValueMissing: 'Ingrese un valor de alerta.',
	errorResetMissing: 'Ingrese un valor de restablecimiento.',
	errorNumber: 'Ingrese un número.',
	errorResetMustBeAbove: 'Debe ser mayor que {value}.',
	errorResetMustBeBelow: 'Debe ser menor que {value}.',
	errorResetWrongSideBelow: '{reset} está dentro de la zona de alerta. El valor de restablecimiento debe ser mayor que {value}; de lo contrario, la regla alertaría de nuevo con cada lectura.',
	errorResetWrongSideAbove: '{reset} está dentro de la zona de alerta. El valor de restablecimiento debe ser menor que {value}; de lo contrario, la regla alertaría de nuevo con cada lectura.',
	errorOverlap: 'Este límite se superpone con el anterior: algunas lecturas cumplirían ambos. Cambie uno de los valores.',
	errorNeverResets: 'Con este valor de restablecimiento la regla nunca se restablecería: está dentro de la zona de alerta del otro límite.'
};

const vi: CwRuleConditionLabels = {
	conditionLabel: 'Cảnh báo khi số đo',
	conditionPlaceholder: 'Chọn…',
	valueLabel: 'Ngưỡng cảnh báo',
	valuePlaceholder: 'ví dụ: 5',
	resetLabel: 'Giá trị đặt lại',
	resetPlaceholder: 'ví dụ: 7',
	resetPlaceholderAuto: 'Tự động điền',
	resetHelp: 'Vì sao cần giá trị đặt lại',
	helpName: 'Trợ giúp',
	helpNewTab: 'mở trong thẻ mới',
	unitLabel: 'Đơn vị',

	opBelow: 'xuống dưới',
	opBelowOrEqual: 'xuống bằng hoặc thấp hơn',
	opAbove: 'lên trên',
	opAboveOrEqual: 'lên bằng hoặc cao hơn',
	opEquals: 'đúng bằng',

	suggestedAbove: 'Gợi ý: cao hơn ngưỡng cảnh báo {gap}',
	suggestedBelow: 'Gợi ý: thấp hơn ngưỡng cảnh báo {gap}',
	useSuggested: 'Dùng {value}',

	summary: 'Gửi {one} khi {reading} {when}. Sau đó không gửi thêm cho đến khi số đo {back}. Từ lúc đó, quy tắc có thể cảnh báo lại.',
	summaryExact: 'Gửi {one} khi {reading} {when}. Quy tắc có thể cảnh báo lại sau khi số đo đã đổi sang giá trị khác.',
	summaryEmpty: 'Điền các giá trị để xem quy tắc sẽ làm gì.',
	summaryOne: 'một cảnh báo',
	summaryReading: 'số đo',
	summaryOr: ' hoặc ',
	summaryAnd: ' và ',
	whenBelow: 'xuống dưới {value}',
	whenBelowOrEqual: 'xuống {value} hoặc thấp hơn',
	whenAbove: 'lên trên {value}',
	whenAboveOrEqual: 'lên {value} hoặc cao hơn',
	whenEquals: 'đúng bằng {value}',
	backAbove: 'trở lại trên {value}',
	backAtOrAbove: 'trở lại {value} hoặc cao hơn',
	backBelow: 'trở lại dưới {value}',
	backAtOrBelow: 'trở lại {value} hoặc thấp hơn',

	exampleTitle: 'Ví dụ: quy tắc này làm gì',
	exampleNote: 'Số đo mẫu',
	exampleAlertLine: 'Ngưỡng cảnh báo',
	exampleResetLine: 'Giá trị đặt lại',
	exampleZone: 'Vùng cảnh báo',
	exampleTime: 'Thời gian',
	exampleAlertSent: 'Đã gửi cảnh báo',
	exampleSummary: '{label}: {count} số đo mẫu, thấp nhất {min}, cao nhất {max}.',
	exampleKeyboardHint: 'Dùng phím mũi tên trái và phải để chuyển giữa các số đo.',
	exampleAria: 'Số đo mẫu theo thời gian. Số đo {when} và một cảnh báo được gửi. Số đo dao động quanh ngưỡng cảnh báo mà không có cảnh báo mới. Khi số đo {back}, quy tắc được đặt lại. Sau đó số đo lại {when} và một cảnh báo mới được gửi.',
	stepAlertBelow: 'Xuống dưới {value}',
	stepAlertBelowOrEqual: 'Xuống {value} hoặc thấp hơn',
	stepAlertAbove: 'Lên trên {value}',
	stepAlertAboveOrEqual: 'Lên {value} hoặc cao hơn',
	stepAlertText: 'Gửi một cảnh báo.',
	stepHover: 'Dao động quanh {value}',
	stepHoverText: 'Không gửi thêm gì. Số đo chưa đạt đến {reset}.',
	stepResetAbove: 'Trở lại trên {value}',
	stepResetAtOrAbove: 'Trở lại {value} hoặc cao hơn',
	stepResetBelow: 'Trở lại dưới {value}',
	stepResetAtOrBelow: 'Trở lại {value} hoặc thấp hơn',
	stepResetText: 'Quy tắc được đặt lại. Không gửi tin nhắn nào; việc này được ghi vào lịch sử của quy tắc.',
	stepAgain: '{title} lần nữa',
	stepAgainText: 'Gửi một cảnh báo mới.',

	orLabel: 'HOẶC',
	orHint: 'Chỉ cần một trong hai là gửi cảnh báo',
	addLimit: 'Thêm ngưỡng thứ hai cho số đo này',
	addLimitHint: 'Ví dụ: quá lạnh hoặc quá nóng.',
	removeLimit: 'Gỡ ngưỡng này',

	errorCondition: 'Chọn thời điểm cảnh báo.',
	errorValueMissing: 'Nhập ngưỡng cảnh báo.',
	errorResetMissing: 'Nhập giá trị đặt lại.',
	errorNumber: 'Nhập một số.',
	errorResetMustBeAbove: 'Phải cao hơn {value}.',
	errorResetMustBeBelow: 'Phải thấp hơn {value}.',
	errorResetWrongSideBelow: '{reset} nằm trong vùng cảnh báo. Giá trị đặt lại phải cao hơn {value}, nếu không quy tắc sẽ cảnh báo lại ở mỗi số đo.',
	errorResetWrongSideAbove: '{reset} nằm trong vùng cảnh báo. Giá trị đặt lại phải thấp hơn {value}, nếu không quy tắc sẽ cảnh báo lại ở mỗi số đo.',
	errorOverlap: 'Ngưỡng này trùng với ngưỡng trước: một số số đo sẽ khớp với cả hai. Hãy đổi một trong các giá trị.',
	errorNeverResets: 'Với giá trị đặt lại này, quy tắc sẽ không bao giờ được đặt lại: nó nằm trong vùng cảnh báo của ngưỡng kia.'
};

/** Every language the rule condition control has text for. */
export const RULE_CONDITION_TEXT: CwText<CwRuleConditionLabels> = { en, ja, es, vi };

/** The control's text for a locale ("ja-JP" → Japanese), English when there is none. */
export function cwRuleConditionText(locale?: string | null): CwRuleConditionLabels {
	return cwTextFor(RULE_CONDITION_TEXT, locale);
}
