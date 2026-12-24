# Atomic

A local-first habit, task and journal app inspired by *Atomic Habits*: web, desktop (Tauri) and mobile, in English and Brazilian Portuguese. The device owns the data. An account (Atomic Cloud or a self-hosted server) is optional and adds sync, photo backup and the AI beta.

This repository is **public**: issues, commits, PRs and docs are read by anyone. Keep secrets, private URLs and other projects' details out of all of them.

## Map

| Path | What it is |
|---|---|
| `packages/core` | `@atomic/core`: model, rules, store, sync, i18n, theme. Every app runs on it |
| `apps/web` | React web app; the same build is the PWA, the Tauri desktop app and the claude.ai artifact |
| `apps/native` | Expo app for Android and iOS |
| `apps/server` | Optional sync, account, billing, AI and photo server (Hono + tRPC) |
| `apps/e2e` | Playwright tests of the web app, a native smoke test, and versioned screenshots of every web screen |
| `apps/docs` | Public documentation site (Starlight, en + pt-BR) |
| `deploy/` | Production recipes for the server |
| `docs/` | Internal docs. [docs/README.md](docs/README.md) routes you to the one you need |

Each app and `packages/core` has its own `AGENTS.md` with the traps of that area. Read it before you edit there. `CLAUDE.md` is always a symlink to the `AGENTS.md` beside it: edit `AGENTS.md`.

## Commands

Run from the root. Every script is in `package.json`; these are the ones with a catch.

| Command | Catch |
|---|---|
| `bun install --frozen-lockfile` | New worktree: run `scripts/setup-worktree.sh` instead, it installs too |
| `bunx biome check --write <paths>` | Fixes the files you changed. `bun check` rewrites the whole repo |
| `bun run lint` | Read-only. CI runs `bunx biome ci .` |
| `bun run ui:lint` | New color or text literals, system controls and files over 500 lines in the UI. After you fix a listed one: `bun run ui:lint --update` |
| `bun check-types` | core, server, web, native and e2e |
| `bun run test` | core and server. Keep the `run`: bare `bun test` starts Bun's own runner on the whole tree |
| `bun run build` | Every app. Same `run` catch: `bun build` is Bun's bundler |
| `bun dev:web`, `bun dev:server`, `bun dev:native` | Ports 3001, 3000 and 8081. The server needs no configuration |

## Rules that hold everywhere

The full list is [docs/standards.md](docs/standards.md). Breaking one of these loses user data or splits the two clients:

- **Logic goes in `packages/core`, with a test.** The apps hold UI and platform glue.
- **Web and native ship together.** A feature lands in core, then in both clients. The accepted differences are in [the v2 spec, §1.3](docs/specs/atomic-v2.md#13-parity-exceptions).
- **No string or color literals in UI.** Copy comes from the i18n catalogs, in `en` and `pt-BR` in the same change. Colors come from the `@atomic/core/theme` tokens.
- **Days are local day keys** (`YYYY-MM-DD`), handled with the helpers in `dates.ts`. A day never passes through UTC.
- **Deletes are tombstones** (`deletedAt`). A hard delete comes back from the next device that syncs.
- **Old app versions keep working.** Synced records, stored state and backup files only grow. Read "Compatibility" in [packages/core/AGENTS.md](packages/core/AGENTS.md#compatibility) before you touch a schema, a collection, a sync message or the export.

Text for developers is English, copy for users is English and Portuguese ([ADR 0001](docs/adr/0001-language-policy.md)). Domain words come from the [glossary](docs/glossary.md).

## Source of truth

- Behavior: the code and its tests, then [docs/specs/atomic-v2.md](docs/specs/atomic-v2.md) and its annexes, then [docs/design.md](docs/design.md).
- Look and interaction: [docs/design.md](docs/design.md).
- Work: Linear. An issue that disagrees with the code gets a comment, not a silent reinterpretation.

If a doc is wrong, fix it in the same change.

## Workflow

Every tracked change is one Linear issue, one worktree, one branch and one PR against `master`.

1. Issue and board: skill `linear-workflow` (team TTK, project "Atomic Habits").
2. Worktree: skill `worktree-setup`.
3. Verify, open the PR, handle review: skill `pr-pipeline`.
4. Workflows, preview builds, the Play bundle: skill `ci-release`.

Commits are English Conventional Commits. Merging, releasing, deploying and GitHub settings belong to the owner: a merge to `master` publishes to production on Vercel and replaces the preview builds.

A hook formats each file you edit with the repo's Biome (`scripts/format-edited.sh`, wired in `.claude/settings.json` and `.codex/hooks.json`). It needs `jq` and an installed `node_modules`, and does nothing without them.

## Agent skills

- Issue tracker: Linear, see [docs/agents/issue-tracker.md](docs/agents/issue-tracker.md).
- Triage labels: [docs/agents/triage-labels.md](docs/agents/triage-labels.md).
- Domain docs: single context, see [docs/agents/domain.md](docs/agents/domain.md).
- graphify: when `graphify-out/graph.json` exists, start codebase questions with `graphify query "<question>"`. `graphify update .` builds or refreshes it, locally and without an LLM. The folder is never committed.
