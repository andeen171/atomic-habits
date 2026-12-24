---
name: worktree-setup
description: Create and set up a git worktree for this repo (own node_modules, shared Rust target, .env files) and remove it afterwards. Use when starting a tracked change, or when a worktree has missing modules or .env files.
---

# Worktree setup

One issue, one worktree. If your tool already created one, go straight to the script.

```bash
git fetch origin
git worktree add ../atomic-ttk-<n> -b <type>/ttk-<n>-<slug> origin/master
cd ../atomic-ttk-<n>
scripts/setup-worktree.sh
```

The setup is done when the script prints `Ready:`. It can run again at any time.

| It sets up | Because |
|---|---|
| Its own `node_modules` | A symlink to the main checkout makes `@atomic/core` resolve to the main checkout's source: you would test the wrong code |
| `apps/web/src-tauri/target` as a symlink to the main checkout's | A first Tauri build compiles every crate. Two worktrees cannot build Tauri at the same time: cargo locks the folder |
| `.env` in `apps/server`, `apps/web`, `apps/native` | Copied from the main checkout, or from `.env.example` when it has none. A file that exists is kept |

## Check the copied `.env`

- `DATABASE_URL=file:./local.db` is relative, so each worktree gets its own database. If the main checkout points at a remote database, the copy does too: change it before you run the server.
- Vite puts `VITE_SERVER_URL` in the build. With the example file, a local build talks to `http://localhost:3000`.

## Two worktrees at once

The dev ports are fixed: 3000 server, 3001 web, 4321 docs, 8081 Expo. Run one of each, or pass another port (`bunx vite --port=3011` in `apps/web`, `PORT=3010 bun dev` in `apps/server`).

`git stash` is shared by every worktree. Set work aside with a WIP commit.

## Remove it

After the PR is merged, from another checkout:

```bash
git worktree remove ../atomic-ttk-<n>
git branch -D <type>/ttk-<n>-<slug>
```

`remove` refuses when there are uncommitted files. Look at them before you use `--force`.
