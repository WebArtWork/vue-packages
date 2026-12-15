// Builds every package into packages/<name>/dist in dependency order (a package is built after the packages it
// imports, because TypeScript reads their dist typings). Release order is the same (scripts/release.mjs).
import { rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const packages = ['vue-core', 'vue-translate'];

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	// TypeScript runs through Node directly, so no shell is needed on any platform.
	const tsc = path.join(rootDir, 'node_modules', 'typescript', 'bin', 'tsc');

	for (const name of packages) {
		const dir = path.join(rootDir, 'packages', name);

		rmSync(path.join(dir, 'dist'), { recursive: true, force: true });
		console.log(`Building @wawjs/${name}`);

		const result = spawnSync(process.execPath, [tsc, '-p', 'tsconfig.build.json'], {
			cwd: dir,
			stdio: 'inherit',
		});

		if (result.status !== 0) process.exit(result.status ?? 1);
	}
}
