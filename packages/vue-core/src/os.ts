import { computed, type ComputedRef } from 'vue';
import { useHydrated } from './hydrated.js';
import type { OsInfo } from './os.interface.js';
import { detectOs } from './os.util.js';
import { isBrowser } from './platform.js';

interface NavigatorWithHints extends Navigator {
	userAgentData?: { platform?: string };
}

/** The operating system of this browser, or `unknown` during pre-rendering. A UX hint, never a security check. */
export function detectBrowserOs(): OsInfo {
	if (!isBrowser()) return detectOs();

	const navigatorWithHints = navigator as NavigatorWithHints;

	return detectOs({
		userAgent: navigator.userAgent,
		platform: navigatorWithHints.userAgentData?.platform,
		maxTouchPoints: navigator.maxTouchPoints,
	});
}

/**
 * The operating system of the visitor (download buttons, store links, install steps). It is `unknown` during
 * pre-rendering and hydration, then the detected value. Call it in `setup`.
 */
export function useOs(): ComputedRef<OsInfo> {
	const hydrated = useHydrated();

	return computed(() => (hydrated.value ? detectBrowserOs() : detectOs()));
}
