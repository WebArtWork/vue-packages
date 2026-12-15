import { onScopeDispose } from 'vue';

export type EmitterHandler<T = unknown> = (data: T) => void;

export interface Emitter {
	/** Calls every handler of `id` now, in the order they were added. */
	emit<T = unknown>(id: string, data?: T): void;
	/** Adds a handler and returns the function that removes it. */
	on<T = unknown>(id: string, handler: EmitterHandler<T>): () => void;
	/** Removes every handler of `id`. */
	off(id: string): void;
	has(id: string): boolean;
}

/** A small synchronous event bus: every `emit` reaches every handler, nothing is replayed. */
export function createEmitter(): Emitter {
	const channels = new Map<string, Set<EmitterHandler<never>>>();

	return {
		emit(id, data) {
			for (const handler of Array.from(channels.get(id) ?? [])) {
				(handler as EmitterHandler<typeof data>)(data);
			}
		},
		on(id, handler) {
			let handlers = channels.get(id);

			if (!handlers) {
				handlers = new Set();
				channels.set(id, handlers);
			}

			handlers.add(handler as EmitterHandler<never>);

			return () => {
				handlers.delete(handler as EmitterHandler<never>);

				if (!handlers.size) channels.delete(id);
			};
		},
		off(id) {
			channels.delete(id);
		},
		has(id) {
			return channels.has(id);
		},
	};
}

/** The app-wide emitter. */
export const emitter: Emitter = createEmitter();

/**
 * Listens to `id` until the component (or effect scope) that called it is disposed. Call it in `setup`; the
 * handler is removed by itself.
 */
export function useEmitter<T = unknown>(
	id: string,
	handler: EmitterHandler<T>,
	target: Emitter = emitter,
): void {
	onScopeDispose(target.on<T>(id, handler));
}
