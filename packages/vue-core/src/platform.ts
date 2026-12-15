/**
 * True in a browser, false during server rendering and pre-rendering (Node has no `window` or `document`).
 * Call it inside functions, not at module load, so a module can be imported by the pre-render step.
 */
export function isBrowser(): boolean {
	return typeof window !== 'undefined' && typeof document !== 'undefined';
}
