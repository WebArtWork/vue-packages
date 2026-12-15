import { releaseStartup, startupScript, STARTUP_PENDING_CLASS } from './startup.js';

describe('startup screen', () => {
	afterEach(() => {
		document.documentElement.removeAttribute('data-startup-language');
		vi.useRealTimers();
	});

	it('shows the screen only when the saved language differs from the pre-rendered one', () => {
		const root = document.documentElement;

		root.setAttribute('data-startup-language', 'ua');
		new Function(startupScript())();
		expect(root.classList.contains(STARTUP_PENDING_CLASS)).toBe(false);

		localStorage.setItem('waStoretranslate.language', 'ua');
		new Function(startupScript())();
		expect(root.classList.contains(STARTUP_PENDING_CLASS)).toBe(false);

		localStorage.setItem('waStoretranslate.language', 'en');
		new Function(startupScript())();
		expect(root.classList.contains(STARTUP_PENDING_CLASS)).toBe(true);
	});

	it('releases the screen after the minimum duration', () => {
		vi.useFakeTimers();
		document.documentElement.classList.add(STARTUP_PENDING_CLASS);

		releaseStartup({ minDuration: 100000 });
		expect(document.documentElement.classList.contains(STARTUP_PENDING_CLASS)).toBe(true);

		vi.advanceTimersByTime(100000);
		expect(document.documentElement.classList.contains(STARTUP_PENDING_CLASS)).toBe(false);
	});
});
