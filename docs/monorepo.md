# Monorepo architecture

Atomic is a Bun workspace orchestrated by Turborepo. Every client is **local-first**: the
device owns the data. The optional server syncs it between devices, and adds accounts, photo
backup, billing and the AI beta.

```text
.
├── apps/
│   ├── web/          React 19 + Vite + TanStack Router + Tailwind v4 (web, PWA, Tauri desktop)
│   ├── native/       Expo SDK 57 + Expo Router (Android, iOS)
│   ├── server/       Bun + Hono + tRPC + Drizzle + Better Auth (optional: sync, accounts, billing, AI)
│   ├── e2e/          Playwright (end-to-end tests, versioned screenshots of the web app)
│   └── docs/         Astro Starlight (public documentation, en + pt-BR)
├── packages/
│   └── core/         @atomic/core — shared engine (see below)
├── deploy/           production recipes for the server (one VM, or Railway + Turso)
├── scripts/          worktree setup, the format-on-edit hook, the pen.dev and UI checks, the CI plan
├── assets/brand/     logo/icon SVG sources and rendered PNGs
├── docs/             internal docs (this folder), routed by README.md
├── .github/workflows CI, Android APK, Play Store bundle, Tauri desktop
├── .claude/ .agents/ .codex/  agent skills and hooks (see AGENTS.md)
├── patches/          fixes to dependencies, applied by `bun install` (see stack.md)
├── bunfig.toml       hoisted node_modules (required by React Native / Metro)
├── turbo.json        task pipeline
└── biome.json        lint + format rules (tabs, 100 columns)
```

## `@atomic/core`

Imported as TypeScript source by every app (no build step). Entry points:

| Import | Contents |
| --- | --- |
| `@atomic/core` | model + Zod schemas, day math (`dates`), habit science (`habits`), agenda/insights/identity selectors (`agenda`), tasks and recurrence, monthly goals, journal, trackers, blueprint sentences, content (principles, templates), sample data, i18n, store, storage adapters, sync protocol/engine/controller, HTTP, account, AI and photo clients, theme. Never loads React |
| `@atomic/core/react` | `AtomicProvider` and hooks (`useDayAgenda`, `useHabitStats`, `useI18n`, …) |
| `@atomic/core/theme` | design tokens only (safe for build tooling) |
| `@atomic/core/sync` | sync protocol: wire schemas, limits, rejection codes, record validation |

Key rules encoded in core:

- **Day keys** (`YYYY-MM-DD`) are local calendar days; never convert through UTC.
- **Streaks** follow "never miss twice": one missed scheduled period doesn't reset the streak,
  two consecutive misses do; skipped days are neutral; weekly habits count weeks.
- **Habit strength** is an EMA of outcomes with a 14-scheduled-day half-life (3 weeks weekly).
- **Votes**: build habits earn one per repetition up to the target; break habits one per clean day.
- **Entities** carry `updatedAt` + `deletedAt` tombstones; the store marks changed documents as
  pending for sync. Never hard-delete.
- **Compatibility** with older apps, servers and backups:
  [packages/core/AGENTS.md](../packages/core/AGENTS.md#compatibility).

## Data flow

1. Each app creates one store: `createAtomicStore({ storage })`, with IndexedDB on web (falling back
   to localStorage) and `expo-sqlite/kv-store` on native. The state is split over several keys
   (`persist-layout.ts`). Writes are debounced and flushed when the app backgrounds.
2. UI reads through `@atomic/core/react` hooks; zustand selectors must return stable slices.
3. Optional sync: `createSyncController({ store, sessionStorage })` signs in with bearer tokens,
   pushes pending documents to `POST /trpc/sync.push` and pulls `GET /trpc/sync.pull` until caught
   up. Conflicts resolve last-write-wins per document.

## Tasks

| Command | Scope |
| --- | --- |
| `bun dev` / `bun run build` | all apps (turbo) |
| `bun check-types` | `tsc --noEmit` in core, web, native, server and e2e |
| `bun run test` | `bun test` in core and server |
| `bun check` | Biome with fixes, on the whole repo |
| `bunx turbo -F <app> <task>` | one app |
