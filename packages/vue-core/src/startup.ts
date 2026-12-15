import { isBrowser } from './platform.js';

/** The class the inline `<head>` script adds to `<html>` while the startup screen covers the page. */
export const STARTUP_PENDING_CLASS = 'wstartup-pending';

/**
 * Hides the startup screen (see `startup.css`). Call it once the first render is in its final state, for example
 * after the saved language is applied. The screen stays at least `minDuration` ms after the page started loading
 * (the inline script shows it then), so it never flashes.
 */
export function releaseStartup(options: { minDuration?: number } = {}): void {
	if (!isBrowser()) return;

	const root = document.documentElement;

	if (!root.classList.contains(STARTUP_PENDING_CLASS)) return;

	const wait = Math.max(0, (options.minDuration ?? 250) - performance.now());

	window.setTimeout(() => root.classList.remove(STARTUP_PENDING_CLASS), wait);
}

/**
 * The inline `<head>` script that shows the startup screen before first paint when the saved language differs
 * from the pre-rendered one (`<html data-startup-language>`), or always with `<html data-startup="always">`.
 * `languageKey` is the full storage key of the saved language.
 */
export function startupScript(languageKey = 'waStoretranslate.language'): string {
	return `(function(){var r=document.documentElement,s=r.getAttribute('data-startup')==='always';if(!s){try{var l=localStorage.getItem('${languageKey}'),b=r.getAttribute('data-startup-language');s=!!l&&!!b&&l!==b}catch(e){}}if(s){r.classList.add('${STARTUP_PENDING_CLASS}');setTimeout(function(){r.classList.remove('${STARTUP_PENDING_CLASS}')},15000)}})();`;
}
