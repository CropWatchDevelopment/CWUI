import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CwTabs, { type CwTabItem } from './CwTabs.svelte';
import { cwTabAfterKey, cwTabsScrollLeft } from './cwTabs.js';

describe('cwTabAfterKey', () => {
	it.each([
		['ArrowRight', 0, 1],
		['ArrowRight', 2, 0],
		['ArrowLeft', 2, 1],
		['ArrowLeft', 0, 2],
		['Home', 2, 0],
		['End', 0, 2]
	])('%s on tab %i of three moves to tab %i', (key, position, next) => {
		expect(cwTabAfterKey(key, position, 3)).toBe(next);
	});

	it('leaves every other key alone', () => {
		for (const key of ['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Tab', 'a']) {
			expect(cwTabAfterKey(key, 1, 3)).toBeUndefined();
		}
	});
});

describe('cwTabsScrollLeft', () => {
	/** Tabs of 100 px each in a box of 250 px. */
	const tab = (position: number) => ({ offsetLeft: position * 100, offsetWidth: 100 });
	const row = (scrollLeft: number) => ({ scrollLeft, clientWidth: 250 });

	it('stays put when the tab is in sight', () => {
		expect(cwTabsScrollLeft(row(0), tab(1), 40)).toBe(0);
		expect(cwTabsScrollLeft(row(60), tab(1), 40)).toBe(60);
	});

	it('scrolls right to a tab past the end, with a piece of the next one', () => {
		expect(cwTabsScrollLeft(row(0), tab(3), 40)).toBe(190);
	});

	it('scrolls back to a tab before the start, with a piece of the one before', () => {
		expect(cwTabsScrollLeft(row(300), tab(1), 40)).toBe(60);
		expect(cwTabsScrollLeft(row(300), tab(0), 40)).toBe(0);
	});

	it('shows the start of a tab that is wider than the box', () => {
		expect(cwTabsScrollLeft(row(0), { offsetLeft: 200, offsetWidth: 400 }, 40)).toBe(160);
	});
});

describe('CwTabs', () => {
	const snippet = (text: string) => createRawSnippet(() => ({ render: () => `<p>${text}</p>` }));
	const tabs: CwTabItem[] = [
		{ id: 'table', label: 'Table', content: snippet('The table') },
		{ id: 'chart', label: 'Chart', content: snippet('The chart') },
		{ id: 'notes', label: 'Notes', content: snippet('The notes') }
	];

	let view: ReturnType<typeof mount> | undefined;

	function show(props: Partial<Parameters<typeof CwTabs>[1]> = {}) {
		view = mount(CwTabs, {
			target: document.body,
			props: { id: 'readings', label: 'Readings', tabs, ...props }
		});
		flushSync();
	}

	afterEach(() => {
		if (view) void unmount(view);
		view = undefined;
	});

	const tab = (id: string) => document.getElementById(`readings-${id}`)!;
	const panel = () => document.querySelector('.cw-tabs__panel');
	const openTabs = () =>
		[...document.querySelectorAll('[aria-selected="true"]')].map((each) => each.id);

	function press(id: string, init: KeyboardEventInit) {
		const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
		tab(id).dispatchEvent(event);
		flushSync();
		return event;
	}

	it('opens the first tab and shows only its snippet', () => {
		show();

		expect(openTabs()).toEqual(['readings-table']);
		expect(panel()?.textContent).toBe('The table');
		expect(panel()?.getAttribute('aria-labelledby')).toBe('readings-table');
		expect(tab('table').getAttribute('aria-controls')).toBe(panel()?.id);
	});

	it('opens the tab named by `value`, and the first one for a name it does not know', () => {
		show({ value: 'chart' });
		expect(panel()?.textContent).toBe('The chart');
		void unmount(view!);

		show({ value: 'gone' });
		expect(panel()?.textContent).toBe('The table');
	});

	it('opens a clicked tab and says so once', () => {
		const onchange = vi.fn();
		show({ onchange });

		tab('notes').click();
		tab('notes').click();
		flushSync();

		expect(openTabs()).toEqual(['readings-notes']);
		expect(panel()?.textContent).toBe('The notes');
		expect(onchange.mock.calls).toEqual([['notes']]);
	});

	it('moves with the arrow keys and stays one stop for the Tab key', () => {
		show();

		expect(press('table', { key: 'ArrowLeft' }).defaultPrevented).toBe(true);

		expect(openTabs()).toEqual(['readings-notes']);
		expect(document.activeElement).toBe(tab('notes'));
		expect(tabs.map(({ id }) => tab(id).tabIndex)).toEqual([-1, -1, 0]);
	});

	it("leaves the browser's own shortcuts alone", () => {
		show();

		expect(press('table', { key: 'ArrowLeft', altKey: true }).defaultPrevented).toBe(false);
		expect(openTabs()).toEqual(['readings-table']);
	});

	it('shows what is inside the component for a tab without a snippet of its own', () => {
		show({ tabs: [{ id: 'table', label: 'Table' }], children: snippet('Inside') });

		expect(panel()?.textContent).toBe('Inside');
	});

	it.each([
		['tabs', undefined],
		['links', '/admin']
	])('draws the icon of a tab before its label (%s)', (_, href) => {
		const icon = 'data:image/svg+xml,receipt';
		show({
			tabs: [
				{ id: 'image', label: 'Image', icon, href },
				{ id: 'snippet', label: 'Snippet', icon: snippet('★'), href },
				{ id: 'none', label: 'None', href }
			]
		});

		const text = (id: string) => tab(id).textContent?.replace(/\s+/g, ' ').trim();
		const image = tab('image').querySelector<HTMLElement>('.cw-tabs__icon');
		expect(image?.style.getPropertyValue('--cw-tabs-icon')).toBe(`url("${icon}")`);
		expect([text('image'), text('snippet'), text('none')]).toEqual(['Image', '★ Snippet', 'None']);
		// Screen readers only hear the label.
		expect(document.querySelectorAll('.cw-tabs__icon')).toHaveLength(2);
		expect(document.querySelectorAll('.cw-tabs__icon[aria-hidden="true"]')).toHaveLength(2);
	});

	it('makes tabs with an address links, with the open page below', () => {
		const pages = ['billing', 'audit'].map((id) => ({ id, label: id, href: `/admin/${id}` }));
		show({ tabs: pages, value: 'audit', children: snippet('The audit log') });

		const links = [...document.querySelectorAll('nav[aria-label="Readings"] a')];
		expect(links.map((link) => [link.getAttribute('href'), link.getAttribute('aria-current')])).toEqual([
			['/admin/billing', null],
			['/admin/audit', 'page']
		]);
		expect(panel()?.textContent).toBe('The audit log');
		expect(document.querySelector('[role="tab"], [role="tabpanel"]')).toBeNull();
	});

	it('marks no link on a page that is none of them', () => {
		show({ tabs: [{ id: 'audit', label: 'Audit', href: '/admin/audit' }], value: 'other' });

		expect(document.querySelector('[aria-current]')).toBeNull();
		expect(panel()).toBeNull();
	});
});
