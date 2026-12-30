/** Built-in text of the compare components, one entry per language. */
import { cwTextFor, type CwText } from '../i18n/cwLanguage.js';

export interface CwCompareLabels {
	/** Name of the first column, for screen readers. */
	measurement: string;
	difference: string;
	/** The same on a narrow screen. */
	differenceShort: string;
	higher: string;
	lower: string;
	same: string;
	average: string;
	chart: string;
	legend: string;
	noData: string;
	/** Legend of the green band. */
	target: string;
	/** Under a row's name: "target 25–30". */
	targetRange: (range: string) => string;
	/** First mark under the days: "Day 1". */
	day: (day: number) => string;
	/** Legend of the area between two lines. */
	warmer: (side: string) => string;
}

const en: CwCompareLabels = {
	measurement: 'Measurement',
	difference: 'Difference',
	differenceShort: 'Diff.',
	higher: 'higher',
	lower: 'lower',
	same: 'about the same',
	average: 'average',
	chart: 'Day by day',
	legend: 'Legend',
	noData: 'No data',
	target: 'Target',
	targetRange: (range) => `target ${range}`,
	day: (day) => `Day ${day}`,
	warmer: (side) => `${side} warmer`
};

const ja: CwCompareLabels = {
	measurement: '項目',
	difference: '差',
	differenceShort: '差',
	higher: '高い',
	lower: '低い',
	same: 'ほぼ同じ',
	average: '平均',
	chart: '日ごとの推移',
	legend: '凡例',
	noData: 'データなし',
	target: '目標',
	targetRange: (range) => `目標 ${range}`,
	day: (day) => `${day}日目`,
	warmer: (side) => `${side} の方が高温`
};

const es: CwCompareLabels = {
	measurement: 'Medición',
	difference: 'Diferencia',
	differenceShort: 'Dif.',
	higher: 'más alto',
	lower: 'más bajo',
	same: 'casi igual',
	average: 'promedio',
	chart: 'Día por día',
	legend: 'Leyenda',
	noData: 'Sin datos',
	target: 'Objetivo',
	targetRange: (range) => `objetivo ${range}`,
	day: (day) => `Día ${day}`,
	warmer: (side) => `${side} más cálido`
};

const vi: CwCompareLabels = {
	measurement: 'Phép đo',
	difference: 'Chênh lệch',
	differenceShort: 'Lệch',
	higher: 'cao hơn',
	lower: 'thấp hơn',
	same: 'gần như nhau',
	average: 'trung bình',
	chart: 'Theo từng ngày',
	legend: 'Chú giải',
	noData: 'Không có dữ liệu',
	target: 'Mục tiêu',
	targetRange: (range) => `mục tiêu ${range}`,
	day: (day) => `Ngày ${day}`,
	warmer: (side) => `${side} ấm hơn`
};

export const COMPARE_TEXT: CwText<CwCompareLabels> = { en, ja, es, vi };

/** The text for a locale with your own strings on top. */
export function cwCompareText(
	locale?: string | null,
	labels?: Partial<CwCompareLabels>
): CwCompareLabels {
	return { ...cwTextFor(COMPARE_TEXT, locale), ...labels };
}
