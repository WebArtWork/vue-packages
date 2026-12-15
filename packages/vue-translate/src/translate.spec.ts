import { store } from '@wawjs/vue-core';
import { flushPromises, mount } from '@vue/test-utils';
import { createSSRApp, defineComponent, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import {
	LANGUAGE_STORE_KEY,
	T,
	htmlLangOf,
	interpolate,
	translatePlugin,
	useTranslate,
} from './translate.js';
import type { TranslateConfig } from './translate.interface.js';

const config = (): TranslateConfig => ({
	languages: [
		{ code: 'ua', name: 'Ukrainian', nativeName: 'Українська', htmlLang: 'uk' },
		{ code: 'en', name: 'English', nativeName: 'English' },
	],
	defaultLanguage: 'ua',
	translations: { ua: { Save: 'Зберегти', 'Hello, {name}': 'Привіт, {name}' } },
	load: async code => (code === 'en' ? {} : Promise.reject(new Error('missing'))),
});

const Page = defineComponent({
	setup() {
		const { t, language, ready } = useTranslate();

		return () =>
			h('p', [
				h(T, { text: 'Save' }),
				` ${t('Hello, {name}', { name: 'Ann' })} ${language.value} ${ready.value}`,
			]);
	},
});

describe('helpers', () => {
	it('interpolates and maps html lang', () => {
		expect(interpolate('Hi {a} {b}', { a: 1 })).toBe('Hi 1 {b}');
		expect(htmlLangOf(config().languages, 'ua')).toBe('uk');
		expect(htmlLangOf(config().languages, 'en')).toBe('en');
	});
});

describe('translatePlugin', () => {
	it('renders the default language on the server', async () => {
		const app = createSSRApp(Page).use(translatePlugin(config()));

		await expect(renderToString(app)).resolves.toBe('<p>Зберегти Привіт, Ann ua false</p>');
	});

	it('applies the saved language after mounting and sets html lang', async () => {
		store.set(LANGUAGE_STORE_KEY, 'en');
		const wrapper = mount(Page, {
			global: { plugins: [translatePlugin(config())] },
			attachTo: document.body,
		});

		await flushPromises();

		expect(wrapper.text()).toBe('Save Hello, Ann en true');
		expect(document.documentElement.lang).toBe('en');
		wrapper.unmount();
	});

	it('switches and saves the language, and ignores unknown ones', async () => {
		let state: ReturnType<typeof useTranslate> | undefined;
		const wrapper = mount(
			defineComponent({
				setup() {
					state = useTranslate();

					return () => h(Page);
				},
			}),
			{ global: { plugins: [translatePlugin(config())] } },
		);

		await flushPromises();
		await state?.setLanguage('en');
		await state?.setLanguage('de');
		await flushPromises();

		expect(wrapper.text()).toBe('Save Hello, Ann en true');
		expect(store.get(LANGUAGE_STORE_KEY)).toBe('en');
	});

	it('needs the plugin', () => {
		expect(() => mount(Page)).toThrow(/translatePlugin/);
	});
});
