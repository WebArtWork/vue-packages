import { isBrowser } from './platform.js';

/** The part of the Web Storage API the store needs; `localStorage` and `sessionStorage` match it. */
export interface StorageLike {
	getItem(key: string): string | null;
	setItem(key: string, value: string): void;
	removeItem(key: string): void;
	readonly length?: number;
	key?(index: number): string | null;
}

export interface StoreOptions {
	/** Added before every key. Default `waStore`, the same as `@wawjs/ngx-core` and `@wawjs/react-core`. */
	prefix?: string;
	/** Where values live. Default `localStorage` in the browser; nothing is stored during pre-rendering. */
	storage?: () => StorageLike | null;
}

export interface Store {
	get(key: string): string | null;
	set(key: string, value: string): boolean;
	getJson<T>(key: string, fallback: T): T;
	setJson<T>(key: string, value: T): boolean;
	remove(key: string): void;
	/** Removes the keys of this store (those with its prefix); other keys stay. */
	clear(): void;
}

const _defaultStorage = (): StorageLike | null => {
	if (!isBrowser()) return null;

	try {
		return window.localStorage;
	} catch {
		// Private windows and some webviews throw on access.
		return null;
	}
};

/**
 * A key-value store that is safe everywhere: during pre-rendering it stores nothing and returns the fallback, and
 * when the browser blocks storage (private windows, some webviews) it does the same instead of throwing.
 */
export function createStore(options: StoreOptions = {}): Store {
	const prefix = options.prefix ?? 'waStore';
	const storage = options.storage ?? _defaultStorage;

	const _attempt = <T>(fn: (target: StorageLike) => T, fallback: T): T => {
		const target = storage();

		if (!target) return fallback;

		try {
			return fn(target);
		} catch {
			return fallback;
		}
	};

	const store: Store = {
		get: key => _attempt(target => target.getItem(prefix + key), null),
		set: (key, value) =>
			_attempt(target => {
				target.setItem(prefix + key, value);
				return true;
			}, false),
		getJson<T>(key: string, fallback: T): T {
			const raw = store.get(key);

			if (raw === null || raw.trim() === '') return fallback;

			try {
				return JSON.parse(raw) as T;
			} catch {
				// Broken data heals itself: it is removed and the fallback is used.
				store.remove(key);
				return fallback;
			}
		},
		setJson: (key, value) => store.set(key, JSON.stringify(value)),
		remove: key => _attempt(target => target.removeItem(prefix + key), undefined),
		clear: () =>
			_attempt(target => {
				if (typeof target.key !== 'function' || typeof target.length !== 'number') return;

				const keys: string[] = [];

				for (let index = 0; index < target.length; index++) {
					const key = target.key(index);

					if (key !== null && key.startsWith(prefix)) keys.push(key);
				}

				keys.forEach(key => target.removeItem(key));
			}, undefined),
	};

	return store;
}

/** The app-wide store with the default `waStore` prefix. */
export const store: Store = createStore();
