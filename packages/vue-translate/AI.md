# AI usage guide for @wawjs/vue-translate

Copy these notes into the project's `AGENTS.md` or `CLAUDE.md`:

```md
- Every visible string goes through `t('English text')` from `useTranslate()` or `<T text="English text" />`. The
  English text is the key; `src/i18n/<lang>.json` maps it to the translation. Add the translation of every new
  string in the same change.
- Never hard-code a language check in a component; read `language` (a ref) from `useTranslate()`.
- Switch with `setLanguage(code)`; it saves the choice. Do not write the language to storage yourself.
- The first render uses the default language (pre-rendered HTML); the saved one applies after mounting, while the
  startup screen covers the page. Release it when `ready` is true.
- No em dash in any translation.
```

Depends on `@wawjs/vue-core` (its store). The package major is the Vue major (`3.x.y`).
