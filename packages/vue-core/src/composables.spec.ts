import { mount } from '@vue/test-utils';
import { createSSRApp, defineComponent, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { useHydrated } from './hydrated.js';
import { useOs } from './os.js';
import { THEME_MODE_KEY, setThemeMode, themeModeScript, useThemeMode } from './theme.js';

const Probe = defineComponent({
	setup() {
		const hydrated = useHydrated();
		const os = useOs();
		const { mode } = useThemeMode();

		return () => h('p', `${hydrated.value} ${os.value.name} ${mode.value}`);
	},
});

describe('browser-only values', () => {
	it('render the pre-render values on the server', async () => {
		document.documentElement.setAttribute('data-mode', 'dark');

		await expect(renderToString(createSSRApp(Probe))).resolves.toBe(
			'<p>false unknown light</p>',
		);
	});

	it('switch to the real values once mounted', async () => {
		document.documentElement.setAttribute('data-mode', 'dark');
		const wrapper = mount(Probe);

		await wrapper.vm.$nextTick();

		expect(wrapper.text()).toMatch(/^true \S+ dark$/);
	});
});

describe('theme mode', () => {
	it('sets the attribute, saves the choice and updates every user', async () => {
		const wrapper = mount(Probe);

		setThemeMode('dark');
		await wrapper.vm.$nextTick();

		expect(document.documentElement.getAttribute('data-mode')).toBe('dark');
		expect(localStorage.getItem(THEME_MODE_KEY)).toBe('dark');
		expect(wrapper.text()).toMatch(/dark$/);
	});

	it('has an inline script that falls back when nothing is saved', () => {
		new Function(themeModeScript('dark'))();

		expect(document.documentElement.getAttribute('data-mode')).toBe('dark');

		localStorage.setItem(THEME_MODE_KEY, 'light');
		new Function(themeModeScript('dark'))();

		expect(document.documentElement.getAttribute('data-mode')).toBe('light');
	});
});
