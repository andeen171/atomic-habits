# 0001: Language policy

## Status

Accepted, 2026-12-23.

## Context

The app ships in English and Brazilian Portuguese, from catalogs in `packages/core/src/i18n` that TypeScript and the tests keep in step. The owner works in Portuguese, the repository is public, and agents copy the language of whatever they read. Without a rule, the languages mix in identifiers, commits and docs.

## Decision

1. **Text for developers is English**: identifiers, comments, test titles, commit messages, branch slugs and the docs in this repo. Domain words follow the `Code` column of the [glossary](../glossary.md).
2. **Copy for users is English and Brazilian Portuguese**, both in the same change, and never as a literal in a component.
   - Copy that two apps can show goes in the core catalogs, `packages/core/src/i18n/v2/<area>.{en,pt-BR}.ts`.
   - Copy that only one client can show goes in that client's `lib/messages.ts`.
   - Emails and server pages use the core `server` catalog.
3. **Portuguese copy is written, not translated word by word.** It uses the terms of the glossary.
4. **The documentation site has both languages**, page by page.
5. Linear issues are in Portuguese. PR titles are English; a PR description may be in either language.

## Compatibility clause

A persisted or wire name is a contract with app versions already installed, with self-hosted servers and with old backup files. That covers collections, entity fields, enum values, record ids, settings keys, storage keys, export keys, tRPC paths and error reasons. It is never renamed in place, not even to fix its English:

1. **Expand.** Readers accept both names. The server deploys first.
2. **Switch.** Writers use the new name once the released clients and the server read both.
3. **Contract.** Drop the old name only when no supported version writes it. Import keeps reading it for as long as a backup can carry it.

Most renames are not worth this. Change the label in the catalog and keep the stored name.

## Consequences

The tests catch a key that is missing in one language. They do not catch a literal in a component or a Portuguese comment: review does, with [the checklist](../../.github/copilot-instructions.md).
