# Documentation site (`apps/docs`)

The public Starlight site: guides for users and self-hosters, plus a development section. Internal docs are in [docs/](../../docs/README.md).

```bash
bun dev          # http://localhost:4321
bun run build    # CI does not build this site: run it before you push
```

## Traps

- Every page exists twice with the same file name: English in `src/content/docs/`, Portuguese in `src/content/docs/pt-br/`. Change both.
- Internal links are absolute, and Portuguese pages link with the `/pt-br/` prefix. The build does not check links.
- The **Guides** sidebar is a list in `astro.config.mjs`: a new guide needs an entry with its `pt-BR` label. **Development** and **Reference** are generated from the folders and ordered by `sidebar.order`.
- Name a button or a screen exactly as the app does. The text is in the core catalogs; the [glossary](../../docs/glossary.md) has the main terms in both languages.
- A change to the sync protocol, the backup format or the server configuration has a page here. Update it in the same PR.
