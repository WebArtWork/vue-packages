import { getCurrentInstance, onMounted, readonly, ref, type Ref } from 'vue';

/**
 * False during server rendering, pre-rendering and hydration; true once the component is mounted in the browser.
 * Render browser-only content (values read from `localStorage`, the user agent, the window size) only when it is
 * true, so the hydrated HTML matches the pre-rendered HTML. Call it in `setup`.
 */
export function useHydrated(): Readonly<Ref<boolean>> {
	const hydrated = ref(false);

	if (getCurrentInstance()) {
		onMounted(() => {
			hydrated.value = true;
		});
	}

	return readonly(hydrated);
}
