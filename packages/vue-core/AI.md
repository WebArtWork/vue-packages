# AI usage guide for @wawjs/vue-core

Context for Codex, Claude Code, Cursor and other coding agents in a Vue 3 project that depends on `@wawjs/vue-core`.

## Agent instructions

Copy these notes into the project's `AGENTS.md` or `CLAUDE.md`:

```md
- This Vue 3 project uses `@wawjs/vue-core` for storage, page meta, OS detection, events, theme mode and the
  startup screen. Import from `@wawjs/vue-core`.
- Storage: use `store` or `createStore({ prefix })`, never `localStorage` directly. It is safe during
  pre-rendering and when storage is blocked; `getJson(key, fallback)` always returns a value.
- Page meta: call `usePageMeta({ title, description, canonical, image, robots })` in the setup of each page, under one
  `provideMetaDefaults({ siteUrl, titleSuffix, description, image })` in the root. Do not write `document.title` or
  head tags by hand. Pages that must not be indexed pass `robots: 'noindex, nofollow'` and get no canonical link.
- Structured data: `useJsonLd(data)`.
- Browser-only values (user agent, saved settings, window size) are rendered only when `useHydrated()` is true, so
  the hydrated HTML matches the pre-rendered HTML. Never read `window` or `document` at module load or in setup.
- Theme: `useThemeMode()` gives `{ mode, setMode }`; styles read `html[data-mode='dark']`.
- Events between distant components: `emitter.emit(id, data)` and `useEmitter(id, handler)` in setup.
- The package major is the Vue major (`3.x.y`).
```

## Boundaries

- Translations: `@wawjs/vue-translate` (uses this package's store).
- UI components: `@wawjs/vue-prime`.
- Nothing here calls an API or holds a secret.
