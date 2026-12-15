import { detectOs } from './os.util.js';

describe('OS detection', () => {
	it('detects from a user agent', () => {
		expect(
			detectOs({
				userAgent:
					'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36',
			}).name,
		).toBe('windows');
		expect(
			detectOs({
				userAgent:
					'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36',
			}).formFactor,
		).toBe('mobile');
	});

	it('falls back to unknown without a user agent', () => {
		expect(detectOs().name).toBe('unknown');
		expect(detectOs().label).toBe('Unknown');
	});
});
