# Server (`apps/server`)

Configuration, endpoints and operations: [README.md](README.md). Production: [deploy/](../../deploy/README.md). Sync rules: [v2 spec](../../docs/specs/atomic-v2.md) §2.7 and §4.

```bash
bun dev                        # http://localhost:3000, no configuration needed
bun test test/sync.test.ts     # one suite; the full run takes over a minute
bun check-types
```

## Traps

- `src/config.ts` is the only reader of the environment. A new variable goes there, in `.env.example` and in the README. A half-configured feature refuses to start in production.
- Migrations run at startup. Change `src/db/schema`, run `bun run db:generate` and commit the result. Never edit a migration that has shipped.
- `0001_v2.sql` ends with hand-written SQL (a backfill and the `sync_record_bytes_*` triggers) that drizzle-kit does not know. `db:push` skips it, so use `db:push` only on a throwaway database.
- Write with `batch` or single statements. An interactive transaction held across an `await` blocks every other write until it times out (`src/db/index.ts` explains why).
- Logs carry no user content: only tags, codes, route templates and counts; no prompts, documents, record ids or emails. `test/logging.test.ts` checks it.
- The API is bearer-only and strips cookies, which is why any origin may call it. Adding a cookie would open it to CSRF.
- Clients branch on `error.data.atomic.reason` (`AtomicCause`), never on a message.
- Every route has a body limit (`bodyLimitFor`). A new route needs one.
- Rate limits are in memory, so the server runs as one replica.
- Import `@atomic/core` or `@atomic/core/sync`, never `@atomic/core/react`: the image has no React.
- Text in emails and server pages comes from the core `server` catalog, in both languages.

## Compatibility

Released apps never update at once. Add procedures and fields; keep the existing ones. Sync rejection codes (`REJECT_CODES` in core) are a closed enum in released apps: a new code makes them fail to read the whole push answer. The server deploys before the clients.

## Tests

Each suite builds its own server with `test/helpers.ts`: a temporary database, a test environment (never `process.env`) and local fakes for Stripe, Google, Resend, S3 and the model. Nothing needs the network.
