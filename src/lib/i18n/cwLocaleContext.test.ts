import { mount, unmount } from 'svelte';
import { describe, expect, it } from 'vitest';
import CwSpinner from '../components/CwSpinner.svelte';
import { setCwLocale, useCwLocale } from './cwLocaleContext.js';

/** What `CwSpinner` says with `setCwLocale` called by a parent. */
async function spinnerText(locale?: string) {
	let text = '';
	const Parent = (anchor: Node, props: Record<string, never>) => {
		if (locale) setCwLocale(() => locale);
		return CwSpinner(anchor as never, { ...props, showLabel: true } as never);
	};
	const view = mount(Parent as never, { target: document.body });
	text = document.body.textContent?.trim() ?? '';
	await unmount(view as never);
	return text;
}

describe('setCwLocale', () => {
	it('gives components their own words in the language of the app', async () => {
		expect(await spinnerText('vi-VN')).toBe('Đang tải…');
		expect(await spinnerText('es')).toBe('Cargando…');
		expect(await spinnerText('ja-JP')).toBe('読み込み中…');
	});

	it('leaves them in English without it', async () => {
		expect(await spinnerText()).toBe('Loading…');
		expect(useCwLocale).toBeTypeOf('function');
	});
});
