import { effectScope } from 'vue';
import { createEmitter, useEmitter } from './emitter.js';

describe('emitter', () => {
	it('reaches every handler in order and replays nothing', () => {
		const emitter = createEmitter();
		const calls: string[] = [];

		emitter.emit('saved', 1);
		emitter.on<number>('saved', value => calls.push(`a${value}`));
		emitter.on<number>('saved', value => calls.push(`b${value}`));
		emitter.emit('saved', 2);

		expect(calls).toEqual(['a2', 'b2']);
	});

	it('removes handlers', () => {
		const emitter = createEmitter();
		const handler = vi.fn();
		const off = emitter.on('x', handler);

		off();
		emitter.emit('x');

		expect(handler).not.toHaveBeenCalled();
		expect(emitter.has('x')).toBe(false);
	});

	it('stops listening when the scope is disposed', () => {
		const emitter = createEmitter();
		const handler = vi.fn();
		const scope = effectScope();

		scope.run(() => useEmitter('x', handler, emitter));
		emitter.emit('x', 1);
		scope.stop();
		emitter.emit('x', 2);

		expect(handler).toHaveBeenCalledTimes(1);
		expect(handler).toHaveBeenCalledWith(1);
	});
});
