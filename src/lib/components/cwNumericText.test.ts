import { flushSync, mount, unmount } from 'svelte';
import { describe, expect, it } from 'vitest';
import CwInput from './CwInput.svelte';
import { normalizeNumericText } from './cwNumericText.js';

describe('normalizeNumericText', () => {
	it('keeps digits, one minus and one decimal point', () => {
		expect(['-2.5', '2.5 °C', '1.2.3', '--4-', 'abc', '.5'].map((text) => normalizeNumericText(text))).toEqual([
			'-2.5',
			'2.5',
			'1.23',
			'-4',
			'',
			'.5'
		]);
	});

	it('reads a comma as the decimal sign where the language writes it so', () => {
		expect(['2,5', '-18,25', '1.200,5', '1.200.000,5', '2,'].map((text) => normalizeNumericText(text, 'vi-VN'))).toEqual([
			'2.5',
			'-18.25',
			'1200.5',
			'1200000.5',
			'2.'
		]);
	});

	it('reads it as a thousands sign elsewhere', () => {
		expect(['en-US', 'ja-JP', 'es-MX', undefined].map((locale) => normalizeNumericText('1,200.5', locale))).toEqual(
			Array(4).fill('1200.5')
		);
	});
});

describe('CwInput type="numeric"', () => {
	it('turns a typed comma into the decimal point in any language', () => {
		const view = mount(CwInput, { target: document.body, props: { type: 'numeric', label: 'Limit' } });
		const input = document.body.querySelector('input')!;
		const type = (char: string) => {
			input.value += char;
			input.dispatchEvent(new InputEvent('input', { data: char, inputType: 'insertText', bubbles: true }));
			flushSync();
		};
		['-', '2', ',', '5'].forEach(type);
		expect(input.value).toBe('-2.5');
		void unmount(view);
	});
});
