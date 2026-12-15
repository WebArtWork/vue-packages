import { isBrowser, store as defaultStore } from '@wawjs/vue-core';
import {
	defineComponent,
	inject,
	readonly,
	ref,
	shallowRef,
	watchEffect,
	type App,
	type InjectionKey,
	type PropType,
} from 'vue';
import type {
	Language,
	TranslateConfig,
	TranslateParams,
	TranslateState,
	Translations,
} from './translate.interface.js';

/** The store key of the chosen language (`waStoretranslate.language` with the default store prefix). */
export const LANGUAGE_STORE_KEY = 'translate.language';

const TRANSLATE: InjectionKey<TranslateState> = Symbol('wawjs-translate');

/** Replaces `{name}` with `params.name`; unknown placeholders stay as they are. */
export function interpolate(text: string, params?: TranslateParams): string {
	if (!params) return text;

	return text.replace(/\{(\w+)\}/g, (match, key: string) =>
		key in params ? String(params[key]) : match,
	);
}

/** The `<html lang>` value of a language code. */
export function htmlLangOf(languages: Language[], code: string): string {
	return languages.find(language => language.code === code)?.htmlLang ?? code;
}

/**
 * Creates the translation state. The first render, in the browser and during pre-rendering, uses the default
 * language, so hydration matches the pre-rendered HTML; `restore()` applies the saved language after that.
 */
export function createTranslate(config: TranslateConfig): TranslateState & {
	/** Applies the saved language. The plugin calls it after the app is mounted. */
	restore: () => Promise<void>;
} {
	const store = config.store ?? defaultStore;
	const language = ref(config.defaultLanguage);
	const dictionaries = shallowRef<Record<string, Translations>>({ ...config.translations });
	const ready = ref(false);

	const ensure = async (code: string): Promise<boolean> => {
		if (dictionaries.value[code]) return true;

		if (!config.load) return code === config.defaultLanguage;

		try {
			const dictionary = await config.load(code);

			dictionaries.value = { ...dictionaries.value, [code]: dictionary };

			return true;
		} catch {
			return false;
		}
	};

	const setLanguage = async (code: string) => {
		if (!config.languages.some(item => item.code === code)) return;
		if (!(await ensure(code))) return;

		language.value = code;
		store.set(LANGUAGE_STORE_KEY, code);
	};

	const restore = async () => {
		const saved = config.restore === false ? null : store.get(LANGUAGE_STORE_KEY);

		if (
			saved &&
			saved !== config.defaultLanguage &&
			config.languages.some(item => item.code === saved)
		) {
			if (await ensure(saved)) language.value = saved;
		}

		ready.value = true;
	};

	return {
		// Reading language.value and dictionaries.value here makes every template that calls t() update on a switch.
		t: (text, params) =>
			interpolate(dictionaries.value[language.value]?.[text] ?? text, params),
		language: readonly(language),
		defaultLanguage: config.defaultLanguage,
		languages: config.languages,
		setLanguage,
		ready: readonly(ready),
		restore,
	};
}

/**
 * The Vue plugin: `app.use(translatePlugin(config))`. It provides the state to `useTranslate()`, keeps
 * `<html lang>` in step in the browser and applies the saved language once the app is mounted.
 */
export function translatePlugin(config: TranslateConfig) {
	return {
		install(app: App) {
			const state = createTranslate(config);

			app.provide(TRANSLATE, state);

			if (!isBrowser()) return;

			const mount = app.mount;

			// Restore after mounting (hydration renders the default language, like the pre-rendered HTML).
			app.mount = (...args: Parameters<App['mount']>) => {
				const instance = mount(...args);

				watchEffect(() => {
					document.documentElement.lang = htmlLangOf(
						config.languages,
						state.language.value,
					);
				});
				void state.restore();

				return instance;
			};
		},
	};
}

/** The translation state provided by `translatePlugin`. Call it in `setup`. */
export function useTranslate(): TranslateState {
	const state = inject(TRANSLATE, null);

	if (!state) throw new Error('useTranslate() needs app.use(translatePlugin(config)).');

	return state;
}

/** Translates its text: `<T text="Save" />`. Use `useTranslate().t` for attributes and placeholders. */
export const T = defineComponent({
	name: 'T',
	props: {
		text: { type: String, required: true },
		params: { type: Object as PropType<TranslateParams>, default: undefined },
	},
	setup(props) {
		const { t } = useTranslate();

		return () => t(props.text, props.params);
	},
});
