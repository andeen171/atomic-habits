# Review instructions

Atomic is a local-first habit app: React web and Tauri, Expo mobile, an optional sync server, and a shared core. The rules are in `AGENTS.md` and in the `AGENTS.md` of each app; the domain words are in `docs/glossary.md`.

Flag only lines that the PR adds or changes. Say what breaks and for whom. Biome owns formatting. PR descriptions may be in Portuguese.

## Data safety

1. A hard delete of a synced record. Deletes set `deletedAt`.
2. A schema change that is not additive: a removed, renamed or newly required field, a nested persisted object that is not `z.looseObject`, a closed enum for a value that may grow.
3. A write that stores `parsed.data` alone and drops the keys a newer app added.
4. A new collection or a widened schema without a higher `SCHEMA_REV`, or a higher `STORE_VERSION` without a `migrate`.
5. An import path that stops reading backup version 1 or 2, or that deletes collections the file does not know.
6. A persisted or wire name renamed without the steps of `docs/adr/0001-language-policy.md`.
7. A day computed through UTC (`toISOString().slice(0, 10)`, `new Date("YYYY-MM-DD")`) instead of the helpers in `dates.ts`.
8. A new sync rejection code, or a changed error reason, that released apps cannot read.
9. An applied migration that was edited, or a schema change without its migration.

## Shared behavior

10. Habit, task, journal, tracker or sync logic inside an app instead of `packages/core`.
11. A rule change in core without a test.
12. A feature or fix in only one of `apps/web` and `apps/native`, unless it is a parity exception of `docs/specs/atomic-v2.md` §1.3 or the PR says why.
13. React, a Node built-in or an API that Hermes lacks, reachable from `packages/core/src/index.ts`.

## UI

14. User-facing text as a literal, or a key missing in `en` or `pt-BR`. Copy both clients can show belongs in core.
15. A color, radius or type size as a literal instead of a token.
16. An icon button without an accessible name, an action with no keyboard path on web, or motion that ignores reduced motion.
17. A selector that returns a new array or object on every call.
18. A purchase link or price in the native app that ignores `EXPO_PUBLIC_BILLING_UI=status`.

## Server and privacy

19. User content, an email, a token or a record id in a log line or an error message.
20. A new route without authentication, a body limit or a rate limit, when its neighbors have one.
21. `process.env` read outside `src/config.ts`, or a new variable missing from `.env.example`.
22. A secret, a private URL or personal data anywhere in the diff. This repository is public.

## Text

23. Identifiers, comments, test titles or internal docs that are not in English.
24. A comment that tells history ("used to", "moved from", an issue id as the subject) or repeats the code.
25. A doc that the change makes wrong, including both languages of `apps/docs`.
