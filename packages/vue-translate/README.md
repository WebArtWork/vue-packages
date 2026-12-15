# @wawjs/vue-translate

Translations for Vue 3 [App ITKP](https://app.itkamianets.com) apps and pre-rendered sites. The English source text
is the key (`{ "Save": "Зберегти" }`), the chosen language is saved, and the first render always uses the default
language, so hydration matches the pre-rendered HTML.

```bash
npm install @wawjs/vue-translate
```

```ts
// main.ts
import { translatePlugin } from '@wawjs/vue-translate';
import ua from './i18n/ua.json';

app.use(
	translatePlugin({
		languages: [
			{ code: 'ua', name: 'Ukrainian', nativeName: 'Українська', htmlLang: 'uk' },
			{ code: 'en', name: 'English', nativeName: 'English' },
		],
		defaultLanguage: 'ua',
		translations: { ua, en: {} },
	}),
);
```

```vue
<script setup lang="ts">
import { T, useTranslate } from '@wawjs/vue-translate';

const { t, language, languages, setLanguage, ready } = useTranslate();
</script>

<template>
	<button type="button" :aria-label="t('Save the form')"><T text="Save" /></button>
</template>
```

`t(text, params)` fills `{name}` placeholders. `setLanguage(code)` loads a dictionary through `load` when it is not
bundled, switches and saves. After mounting, the plugin applies the saved language and sets `<html lang>`;
`ready` turns `true` then, the moment to release a startup screen (`@wawjs/vue-core`).

Versions follow Vue: `3.x.y` for Vue 3. Agents: [AI.md](AI.md). Changes: [CHANGELOG.md](CHANGELOG.md),
[BREAKING.md](BREAKING.md). License: MIT.
