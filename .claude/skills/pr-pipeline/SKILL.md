---
name: pr-pipeline
description: Take a tracked change from worktree to merge in this repo. Use when verifying a change before a push, opening or updating a PR, handling a red CI or review comments, cleaning up after a merge, or working through issues unattended.
---

# PR pipeline

One issue, one worktree, one branch, one PR against `master`. Board steps are in `linear-workflow`, the worktree in `worktree-setup`.

## 1. Verify before every push

Always, from the root:

```bash
bunx biome check --write <files you changed>
bunx biome ci .
bun run ui:lint
bun check-types
bun run test
```

`ui:lint` fails on two things. A **new violation**: fix it. A **fixed one that is still listed**: run `bun run ui:lint --update` and commit `scripts/ui-lint-baseline.json`. The command never adds an entry. When you rename a listed file, rename its key in the baseline by hand. An entry added by hand needs its reason in the PR.

Then what your diff touches. CI does not cover the rows marked ✱.

| You changed | Also run |
|---|---|
| `scripts` or `.github/workflows/ci.yml` | `bun test scripts` |
| `packages/core` or `apps/web` | In `apps/web`: `bunx vite build --outDir /tmp/web-check` and `ARTIFACT_OUT_DIR=/tmp/artifact-check bun run build:artifact` |
| `packages/core` or `apps/native` ✱ | In `apps/native`: `bunx expo export --platform android --output-dir /tmp/expo-check` |
| `apps/docs` ✱ | In `apps/docs`: `bun run build` |
| `apps/server/src/db/schema` ✱ | `bun run db:generate`, and commit the migration |
| `apps/web/src-tauri` ✱ | `bun desktop:build` in `apps/web` (needs Rust), or say in the PR that nobody built it |
| UI ✱ | Open the screen in both clients: light and dark, desktop and phone width, `en` and `pt-BR` |

The server suite is the slow one. While you iterate, run single files (`bun test test/sync.test.ts`). Run the full set before the push.

## 2. Read your own diff

- Go through [.github/copilot-instructions.md](../../../.github/copilot-instructions.md) against `git diff origin/master...HEAD` and fix what it finds.
- The repo is public. Look for secrets, private URLs, personal data and names from other projects, in the diff and in the commit messages.

## 3. Open the PR

```bash
git push -u origin <branch>
gh pr create --draft --base master
```

- Title: a Conventional Commit in English plus the id, `feat(web): add the month bar (TTK-<n>)`.
- Body: the sections of the template. **Test plan** lists what you ran and what you did not. "Not run: Tauri build" is useful; a tick on something nobody ran is not.
- UI change: before and after pictures, light and dark.
- Attach the PR to the issue and set it `In Review`.
- Mark it ready (`gh pr ready`) when section 1 is green. The owner reviews and merges.

Start from `origin/master`, not from another open PR. If you depend on one, wait for its merge and rebase.

## 4. CI is red

`Lint, typecheck, test, build` only sums up the other jobs: open the one it names. `gh run view <run> --log-failed` shows the failing step. Reproduce it with the matching command of section 1, fix the cause and push. A PR that shows no CI run usually has a conflict: check `gh pr view <pr> --json mergeable`.

A test that fails only in CI is a finding, not noise. The one known sensitive test is the core hydration budget (50 ms), on a busy machine.

## 5. Review comments

For each thread:

1. **Check the claim** against the code. Reviewers, human or bot, are sometimes wrong.
2. **Right:** fix it, with a test when it is a bug. **Wrong:** say why, with the evidence. **Right but out of scope:** open an issue and name it.
3. **Reply in the thread** with what you did and the commit.

Done when every thread has an answer and CI is green on the last commit.

## 6. After the merge

1. Confirm `MERGED` with `gh pr view <pr> --json state,mergedAt`, then set the issue `Done`.
2. Remove the worktree and the branch.
3. A merge to `master` deploys the web app and the docs, and may replace the preview builds (skill `ci-release`). If one of those runs fails, tell the owner.

## Unattended

When you are told to keep going alone, take `groomed` issues of the project by priority, one at a time, through sections 1 to 5. Leave each PR ready for the owner and start the next from `origin/master`. Stop and report when an issue needs a product decision, a secret, a deploy, or a file that another open PR is changing (`gh pr list`, `gh pr diff <pr> --name-only`).
