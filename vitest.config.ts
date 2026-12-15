import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		environment: 'jsdom',
		globals: true,
		include: ['packages/*/src/**/*.spec.ts'],
		setupFiles: ['./vitest.setup.ts'],
	},
});
