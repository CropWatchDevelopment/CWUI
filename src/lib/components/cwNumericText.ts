/** Whether a locale writes 2.5 as "2,5". */
function usesDecimalComma(locale: string | undefined): boolean {
	return new Intl.NumberFormat(locale ?? 'en').format(2.5).includes(',');
}

/**
 * What stays of the text typed or pasted into a number field: an optional
 * minus, digits and one decimal point. In a language that writes "1.200,5" the
 * comma is the decimal sign and becomes the point; dropping it would turn
 * 2,5 into 25.
 */
export function normalizeNumericText(input: string, locale?: string): string {
	let text = input;
	if (text.includes(',') && usesDecimalComma(locale)) {
		const comma = text.lastIndexOf(',');
		const whole = text.slice(0, comma);
		// Points before the comma group thousands, unless a point is the decimal
		// sign already in the field and the comma was typed after it.
		text = `${whole.replace(/\.(?=\d{3}(\D|$))/g, '')}.${text.slice(comma + 1)}`;
	}

	const cleaned = text.replace(/[^0-9.-]/g, '');
	const unsigned = cleaned.replace(/-/g, '');
	const [whole = '', ...fraction] = unsigned.split('.');
	return `${cleaned.startsWith('-') ? '-' : ''}${whole}${fraction.length > 0 ? `.${fraction.join('')}` : ''}`;
}
