# Changesets

Every pull request that changes what a package ships adds a file here (`.changeset/<topic>.md`). Its
text becomes the changelog entry for app developers. See `CONTRIBUTING.md`.

```md
---
'@wawjs/vue-core': patch
---

`store.getJson()` now returns the fallback for an empty string.
```

`patch` for fixes, `minor` for new exports or options, `major` only for the next Vue major.
