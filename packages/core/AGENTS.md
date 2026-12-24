# `@atomic/core`

The engine every app imports as TypeScript source (no build step). Architecture: [docs/monorepo.md](../../docs/monorepo.md). Data model and sync: [v2 spec](../../docs/specs/atomic-v2.md) §2.

```bash
cd packages/core
bun test                      # everything, about 15 s
bun test test/month.test.ts   # one file
bun check-types
```

## Where it runs

The same source runs in browsers, on Hermes (React Native) and in the server image, which installs without React.

- `src/index.ts` reaches no React. Hooks live in `react.ts`, `react-*.ts` and `trackers/react.ts`, and are exported from `react.ts` (`@atomic/core/react`). `test/core-imports.test.ts` walks the import graph.
- No Node built-ins, `String.normalize` or `\p{…}` in `src` (same test). Avoid regex lookbehind too.
- Text that must match on every device (ids, sorting, the export) uses code-unit order, not `Intl` or `localeCompare`.

## Compatibility

Phones update late, self-hosted servers update later, and backups live for years. Whatever you write today is read by older code, and the other way round.

- **Schemas are additive.** New fields are optional or defaulted. Nested persisted objects use `z.looseObject`, and a discriminator that may grow is an open string, so an older app keeps what it does not understand.
- **Writes keep unknown keys**: store `{ ...candidate, ...parsed.data }`, never `parsed.data` alone.
- **`COLLECTIONS` is append-only.** A new collection also needs its slice in `persist-layout.ts`, the export schema, the wire cases (`test/wire-*.test.ts`) and a higher `SCHEMA_REV`.
- **Raise `SCHEMA_REV`** for a new collection or a widened schema. The server deploys before the clients: a client keeps pending what the server does not list yet.
- **Leave `STORE_VERSION` at 1.** zustand discards the stored state on a version change without a `migrate`. Normalize in `merge` instead.
- **Backups:** the import reads versions 1 and 2, the export writes 2. A v1 file knows nothing about the v2 collections, so importing it must not delete them.
- **Persisted and wire names are never renamed in place**: collections, fields, ids, settings keys, storage keys, tRPC paths. [ADR 0001](../../docs/adr/0001-language-policy.md#compatibility-clause) has the steps.

## Data rules

- Timestamps come from the store's `stamp()`. Sync is last-write-wins per record, so a raw `Date.now()` can lose to an older edit.
- Records that two devices can create for the same thing have deterministic ids (`habitId:date`, `habitId:type:date`). Ids have at most 80 characters and no `/`.
- A record is at most 64 KB, and a push 500 records or 4 MiB.
- Deleting a habit tombstones its children with the same timestamp.
- Selectors return stable references. Derive collections in a hook with `useMemo`.

## Strings

Shared copy goes in `src/i18n/v2/<area>.en.ts` and `<area>.pt-BR.ts`, the same key in both. The tests check parity and placeholders, and that no key is defined twice. Text only one client can show goes in that client's `lib/messages.ts`.

## Tests

- A rule change starts with a failing test here, not in an app.
- `test/hydration.test.ts` has a 50 ms budget. If it fails while the machine is busy, run it alone before you look for a regression.
- A palette change must pass the contrast test.
