# vue-packages: agent guide

`WebArtWork/vue-packages` is the monorepo of the published `@wawjs/vue-*` packages, the Vue side of App ITKP (the
counterpart of `ngx/ngx-packages` and `react-packages`). Packages only: the demos live in `vue-app`, the UI library
in `vue-prime`.

Rule order: `../../AGENTS.md` (workspace), `../AGENTS.md` (App ITKP, section 12 for packages), then this file.
Plan and progress: `../plans/react-vue.md`, `../roadmap.md`.

## Packages

| Package                | What it holds                                                                                                   | Depends on        |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------- |
| `@wawjs/vue-core`      | store, page meta and JSON-LD (`@unhead/vue`), OS detection, emitter, hydration flag, theme mode, startup screen | nothing of ours   |
| `@wawjs/vue-translate` | `translatePlugin`, `useTranslate`, `T`; dictionaries keyed by the English text                                  | `@wawjs/vue-core` |

The API mirrors `@wawjs/react-core` and `@wawjs/react-translate` with Vue idioms (composables return refs, a plugin
instead of a provider component), so an agent moving between the two finds the same names. Planned when a template
or app needs it: `vue-http` (API calls with problem-details errors).

## Rules

- **Versions follow Vue.** Every package is `3.x.y` for Vue 3 and stays on `3` until Vue 4; then all are released as
  `4.0.0` together, with a `BREAKING.md` section each. `minor` for new exports or options, `patch` for fixes and for
  changes to only `README.md` or `AI.md`.
- **Dependencies** (`../AGENTS.md` section 12): our packages are `dependencies` with `^3`; `vue` (`^3.5.0`) and
  `@unhead/vue` (`^3.0.0`, the head manager vite-ssg installs) are peers; never `>=` without an upper bound.
  `updateInternalDependencies: "minor"`, so internal ranges are never edited by hand. `vue-core` imports nothing of
  ours.
- **Safe everywhere.** Every export works during server rendering and pre-rendering: no `window`, `document` or
  storage at module load or in `setup`; browser work in `onMounted` and handlers. Storage access is in try/catch.
- **Code.** TypeScript `strict` (with `noUncheckedIndexedAccess`), ESM with `.js` import specifiers (`NodeNext`),
  Composition API, no `.vue` files (packages build with `tsc`), no `any`. Prettier: tabs, single quotes, width 100.
- **Tests.** Vitest specs next to the code (`*.spec.ts`, jsdom); server output is tested with
  `vue/server-renderer` and `@unhead/vue/server` (`// @vitest-environment node`).
- **Docs.** Each package has `README.md`, `AI.md`, `CHANGELOG.md` (Changesets) and `BREAKING.md`.

## Pull requests and releases (agents open them, the owner merges)

1. `git switch master && git pull`, then `git switch -c <type>/<package>-<topic>`.
2. Change, add specs, update docs. `npm run format:check`, `npm run typecheck`, `npm run build`, `npm test`.
3. `.changeset/<package>-<topic>.md` (see `.changeset/README.md`).
4. Plain conventional commit (`fix(core): ...`), push, `gh pr create --base master`.
5. When it is ready: `gh pr edit <n> --repo WebArtWork/vue-packages --add-reviewer @copilot`; fix each comment or
   reply with a one-line reason for skipping it.
6. Watch CI to the end. The Preview job publishes pkg.pr.new builds; try them in `vue-app` or a template.
7. After the merge the Release workflow opens "chore(release): publish"; merging it publishes the changed packages
   with trusted publishing and provenance, tags `<name>@<version>` and creates GitHub releases. Agents never merge,
   publish or tag.

A new package: add it to `workspaces` in `package.json`, to `packages` in `scripts/build.mjs` (dependency order) and
to `paths` in `tsconfig.json` when another package imports it; publish its first version by hand once, then the
owner runs `npx -y npm@latest trust github @wawjs/<name> --repository WebArtWork/vue-packages --file release.yml
--allow-publish`.

## Layout

```text
packages/<name>/src/        sources and specs
packages/<name>/dist/       build output (tsc), published
scripts/build.mjs           builds every package in dependency order
scripts/release.mjs         publishes the versions npm does not have, tags them (run by release.yml)
```
