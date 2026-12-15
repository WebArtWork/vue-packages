# @wawjs/vue-core

Vue 3 essentials for [App ITKP](https://app.itkamianets.com) apps and pre-rendered sites: a storage wrapper, page
meta and JSON-LD, OS detection, an event emitter, a hydration flag, light and dark mode and the startup screen.
Everything is safe during server rendering and pre-rendering (vite-ssg).

```bash
npm install @wawjs/vue-core @unhead/vue
```

`@unhead/vue` is a peer: vite-ssg installs the head manager for you; other apps `app.use(createHead())` once.

## Page meta

```ts
// App.vue (setup): defaults for every page
provideMetaDefaults({
	siteUrl: 'https://acme.example',
	titleSuffix: ' | Acme',
	image: '/share.webp',
});

// about.page.vue (setup)
usePageMeta({ title: 'About us', description: 'Who we are', canonical: '/about' });
useJsonLd({ '@context': 'https://schema.org', '@type': 'Organization', name: 'Acme' });
```

`usePageMeta` writes the title, description, robots, canonical link and the Open Graph and Twitter tags. Pass a
ref or a getter to keep them in step (for example after a language switch). Canonical URLs of paths other than `/`
end with `/`, as static hosts serve pre-rendered pages. `noindex` pages get no canonical link.

## The rest

| Export                                     | What it does                                                                                  |
| ------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `store`, `createStore({ prefix })`         | `get`, `set`, `getJson`, `setJson`, `remove`, `clear`; nothing breaks when storage is blocked |
| `useHydrated()`                            | `false` on the server and during hydration, `true` once mounted                               |
| `useOs()`, `detectOs(input)`               | operating system, version, form factor (a UX hint)                                            |
| `emitter`, `createEmitter()`, `useEmitter` | a small synchronous event bus; `useEmitter` stops with the component                          |
| `useThemeMode()`, `themeModeScript()`      | `{ mode, setMode }` and the inline script that sets `<html data-mode>` first                  |
| `startupScript()`, `releaseStartup()`      | the startup screen that hides a language switch (`@wawjs/vue-core/startup.css`)               |
| `isBrowser()`                              | `false` during server rendering                                                               |

Versions follow Vue: `3.x.y` for Vue 3. Agents: [AI.md](AI.md). Changes: [CHANGELOG.md](CHANGELOG.md),
[BREAKING.md](BREAKING.md). License: MIT.
