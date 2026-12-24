# Server (`apps/server`)

The server behind Atomic Cloud, and the one anyone can host: Bun + Hono + tRPC (plain HTTP) + Better
Auth (email and password, Google, bearer tokens) + Drizzle on libSQL/Turso. It starts with no
configuration as a plain sync server. Email, Google sign-in, Stripe billing, photo backup and the AI
beta each switch on with their own environment variables. Migrations run on startup.

- Health: `GET /`, `GET /healthz` · capabilities: `GET /trpc/meta` · auth: `/api/auth/*`
- Sync: `POST /trpc/sync.push` (validated last-write-wins upsert with per-user sequence numbers) and
  `GET /trpc/sync.pull` (pages by cursor)
- Accounts, billing, AI and photos: see the endpoint table in the README
- Bearer-only: cookies are stripped both ways, so any origin may call the API.

[apps/server/README.md](../../apps/server/README.md) has configuration, Docker, operations and every
endpoint. [AGENTS.md](../../apps/server/AGENTS.md) has the traps, `apps/server/test/` the API and
end-to-end tests, and [deploy/](../../deploy/README.md) the production recipes.
