import { afterEach } from 'vitest';

afterEach(() => {
	// Specs that render on the server run in Node, which has no DOM.
	if (typeof document === 'undefined') return;

	localStorage.clear();
	document.documentElement.removeAttribute('data-mode');
	document.documentElement.removeAttribute('lang');
	document.documentElement.className = '';
});
