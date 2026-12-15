import { getCurrentInstance, onMounted, readonly, shallowRef, type Ref } from 'vue';
import { isBrowser } from './platform.js';

export type ThemeMode = 'light' | 'dark';

/**
 * The key the mode is saved under. It has no store prefix, because the inline script in `index.html` reads it
 * before the app loads, to set `<html data-mode>` before first paint.
 */
export const THEME_MODE_KEY = 'theme.mode';

// One mode for the whole app. It starts as `light` on the server and in the hydration render, and takes the value
// of `<html data-mode>` once a component using it is mounted.
const _mode = shallowRef<ThemeMode>('light');

const _read = (): ThemeMode =>
	isBrowser() && document.documentElement.getAttribute('data-mode') === 'dark' ? 'dark' : 'light';

/** Sets `<html data-mode>` and saves the choice. Every `useThemeMode()` updates. */
export function setThemeMode(mode: ThemeMode): void {
	if (!isBrowser()) return;

	document.documentElement.setAttribute('data-mode', mode);

	try {
		localStorage.setItem(THEME_MODE_KEY, mode);
	} catch {
		// Storage blocked: the mode still applies until the page is closed.
	}

	_mode.value = mode;
}

export interface ThemeModeState {
	/** `light` during pre-rendering and hydration; styles that must be right before that read `html[data-mode]`. */
	mode: Readonly<Ref<ThemeMode>>;
	setMode: (mode: ThemeMode) => void;
}

/** The light or dark mode and its setter. Call it in `setup`. */
export function useThemeMode(): ThemeModeState {
	if (getCurrentInstance()) {
		onMounted(() => {
			_mode.value = _read();
		});
	}

	return { mode: readonly(_mode), setMode: setThemeMode };
}

/**
 * The inline `<head>` script that applies the saved mode before first paint. Put it in `index.html`; it falls back
 * to `fallback` when nothing is saved or storage is blocked.
 */
export function themeModeScript(fallback: ThemeMode = 'light'): string {
	return `try{var m=localStorage.getItem('${THEME_MODE_KEY}');document.documentElement.setAttribute('data-mode',m==='dark'||m==='light'?m:'${fallback}')}catch(e){document.documentElement.setAttribute('data-mode','${fallback}')}`;
}
