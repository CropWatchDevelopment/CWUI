import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CwLanguageChoice from './CwLanguageChoice.svelte';
import CwLanguageSwitcher from './CwLanguageSwitcher.svelte';
import CwProfileMenu from './CwProfileMenu.svelte';

const OPTIONS = [
	{ locale: 'ja', label: '日本語' },
	{ locale: 'en', label: 'English' },
	{ locale: 'es', label: 'Español' },
	{ locale: 'vi', label: 'Tiếng Việt' }
];

let view: Record<string, unknown> | undefined;
afterEach(async () => {
	if (view) await unmount(view);
	view = undefined;
	document.body.innerHTML = '';
});

const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const labels = (selector: string) => all(selector).map((each) => each.textContent?.trim());
function click(element: HTMLElement) {
	element.click();
	flushSync();
}

describe('CwLanguageSwitcher', () => {
	it('as an icon shows the language sign, named in the language in use', async () => {
		const setLocale = vi.fn();
		view = mount(CwLanguageSwitcher, {
			target: document.body,
			props: { options: OPTIONS, locale: 'es', variant: 'icon', setLocale }
		});
		const [trigger] = all('button');
		expect(trigger.querySelector('.cw-language-icon')).not.toBeNull();
		expect(trigger.getAttribute('aria-label')).toBe('Cambiar idioma, actual: Español');

		click(trigger);
		expect(labels('[role="option"] .cw-language-switcher__name')).toEqual(
			OPTIONS.map(({ label }) => label)
		);
		click(all('[role="option"]')[3]);
		await vi.waitFor(() => expect(setLocale).toHaveBeenCalledWith('vi'));
	});
});

describe('CwLanguageChoice', () => {
	it('asks in every offered language and answers with the locale', () => {
		const onchoose = vi.fn();
		view = mount(CwLanguageChoice, { target: document.body, props: { options: OPTIONS, onchoose } });
		expect(labels('h2')).toEqual(['言語 · Language · Idioma · Ngôn ngữ']);
		expect(all('button').map((each) => each.lang)).toEqual(['ja', 'en', 'es', 'vi']);
		click(all('button')[2]);
		expect(onchoose).toHaveBeenCalledWith('es');
	});
});

describe('CwProfileMenu', () => {
	const menuItems = [{ id: 'settings', label: 'Settings' }];

	it('offers the languages in its first row', () => {
		const onlanguage = vi.fn();
		view = mount(CwProfileMenu, {
			target: document.body,
			props: { name: 'Jane', menuItems, languages: OPTIONS, locale: 'vi', onlanguage }
		});
		click(all('.cw-profile-menu__trigger')[0]);
		const [row] = all('[role="menuitem"]');
		expect(row.textContent?.replace(/\s+/g, ' ').trim()).toBe('Ngôn ngữ Tiếng Việt');
		expect(all('[role="menuitemradio"]')).toEqual([]);

		click(row);
		expect(labels('[role="menuitemradio"]')).toEqual(OPTIONS.map(({ label }) => label));
		expect(labels('[aria-checked="true"]')).toEqual(['Tiếng Việt']);
		click(all('[role="menuitemradio"]')[1]);
		expect(onlanguage).toHaveBeenCalledWith('en');
		expect(all('[role="menu"]')).toEqual([]);
	});

	it('does nothing when the language in use is picked again, and has no row without languages', async () => {
		const onlanguage = vi.fn();
		view = mount(CwProfileMenu, {
			target: document.body,
			props: { name: 'Jane', languages: OPTIONS, locale: 'en', onlanguage }
		});
		click(all('.cw-profile-menu__trigger')[0]);
		click(all('[role="menuitem"]')[0]);
		click(all('[role="menuitemradio"]')[1]);
		expect(onlanguage).not.toHaveBeenCalled();

		await unmount(view);
		view = mount(CwProfileMenu, { target: document.body, props: { name: 'Jane', menuItems } });
		click(all('.cw-profile-menu__trigger')[0]);
		expect(labels('[role="menuitem"]')).toEqual(['Settings']);
	});
});
