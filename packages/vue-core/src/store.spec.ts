import { createStore, type StorageLike } from './store.js';

describe('createStore', () => {
	it('prefixes keys and reads them back', () => {
		const store = createStore({ prefix: 'app.' });

		expect(store.set('name', 'Kyiv')).toBe(true);
		expect(localStorage.getItem('app.name')).toBe('Kyiv');
		expect(store.get('name')).toBe('Kyiv');
	});

	it('uses the waStore prefix by default, like ngx-core', () => {
		createStore().set('translate.language', 'en');

		expect(localStorage.getItem('waStoretranslate.language')).toBe('en');
	});

	it('returns the fallback for missing or broken JSON and removes broken data', () => {
		const store = createStore();

		expect(store.getJson('missing', { a: 1 })).toEqual({ a: 1 });

		localStorage.setItem('waStorebroken', '{not json');
		expect(store.getJson('broken', [])).toEqual([]);
		expect(localStorage.getItem('waStorebroken')).toBeNull();

		store.setJson('list', [1, 2]);
		expect(store.getJson<number[]>('list', [])).toEqual([1, 2]);
	});

	it('clears only its own keys', () => {
		const store = createStore({ prefix: 'mine.' });

		store.set('a', '1');
		localStorage.setItem('other', '2');
		store.clear();

		expect(store.get('a')).toBeNull();
		expect(localStorage.getItem('other')).toBe('2');
	});

	it('never throws when storage is blocked or missing', () => {
		const blocked: StorageLike = {
			getItem: () => {
				throw new Error('SecurityError');
			},
			setItem: () => {
				throw new Error('QuotaExceededError');
			},
			removeItem: () => {
				throw new Error('SecurityError');
			},
		};
		const store = createStore({ storage: () => blocked });

		expect(store.get('a')).toBeNull();
		expect(store.set('a', '1')).toBe(false);
		expect(store.getJson('a', 'fallback')).toBe('fallback');
		expect(() => store.remove('a')).not.toThrow();

		const none = createStore({ storage: () => null });
		expect(none.set('a', '1')).toBe(false);
		expect(none.get('a')).toBeNull();
	});
});
