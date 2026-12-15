import type { Store } from '@wawjs/vue-core';
import type { Ref } from 'vue';

export interface Language {
	/** The code the app uses, for example `ua` or `en`. */
	code: string;
	/** English name, for example `Ukrainian`. */
	name: string;
	/** Name in the language itself, for example `Українська`. */
	nativeName: string;
	/** `<html lang>` value when it differs from `code`, for example `uk` for `ua`. */
	htmlLang?: string;
	/** Path of a flag image, if the app shows one. */
	flag?: string;
}

/** One language: the English source text is the key, the translation the value. */
export type Translations = Record<string, string>;

export interface TranslateConfig {
	languages: Language[];
	/** The language of the pre-rendered HTML and of visitors who never chose one. */
	defaultLanguage: string;
	/**
	 * Dictionaries bundled with the app, by language code. Bundle at least the default language, so the first
	 * render and the pre-rendered HTML are translated without waiting.
	 */
	translations?: Record<string, Translations>;
	/** Loads a dictionary that is not bundled, for example `code => fetch(`/i18n/${code}.json`).then(r => r.json())`. */
	load?: (code: string) => Promise<Translations>;
	/** Where the chosen language is saved (key `translate.language`). Default: the `store` of `@wawjs/vue-core`. */
	store?: Store;
	/** Apply the saved language after hydration. Default `true`. */
	restore?: boolean;
}

export type TranslateParams = Record<string, string | number>;

export interface TranslateState {
	/** Translates `text` (the English source) into the current language; `{name}` placeholders take `params`. */
	t: (text: string, params?: TranslateParams) => string;
	/** The current language code. */
	language: Readonly<Ref<string>>;
	defaultLanguage: string;
	languages: Language[];
	/** Loads the language if needed, switches to it and saves the choice. */
	setLanguage: (code: string) => Promise<void>;
	/**
	 * False until the saved language is applied after hydration. Release a startup screen once it is true, so the
	 * visitor never sees the text change.
	 */
	ready: Readonly<Ref<boolean>>;
}
