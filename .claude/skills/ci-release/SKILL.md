---
name: ci-release
description: How the GitHub Actions workflows, preview builds, Play Store bundle and deployments of this repo work. Use when a workflow is red or did not run, when you edit .github/workflows, or when preparing a release or checking what a merge will publish.
---

# CI and releases

Releases, deploys, secrets and variables belong to the owner. Prepare them, then ask.

## What runs when

| Workflow | Trigger | Result |
|---|---|---|
| `ci.yml` | Every PR; push to `master`, `main`, `claude/**` | Biome, `ui:lint`, design files and script tests always; types, tests, builds and end-to-end tests of the apps the PR can affect. A push runs everything. Uploads `atomic-web` when the web job runs |
| `android.yml` | Push to those branches that touches `apps/native`, `packages/core` or `bun.lock`; by hand | Replaces the `android-preview` prerelease (APK and dev client, arm64 and x86_64) |
| `desktop.yml` | Push to those branches that touches `apps/web`, `packages/core` or `bun.lock`; by hand | Replaces the `desktop-preview` prerelease (Linux, Windows, macOS, unsigned) |
| `android-release.yml` | By hand only | A signed `.aab` as a workflow artifact, for the Play Console. Publishes nothing |

- **A push to `claude/**` publishes.** The two preview releases are rolling and shared by every branch, and the newest run cancels the one before. Use `feat/`, `fix/` or `chore/` branches, where only the PR runs CI.
- A PR never builds Android, Tauri or the docs site. Those break after the merge, so run what you can first (skill `pr-pipeline`).
- `master` requires one check, `Lint, typecheck, test, build`: the name of the `gate` job in `ci.yml`, set in the ruleset "CI on master". It passes when every job in its `needs` passed or was skipped by the plan. `End-to-end tests`, GitGuardian and Vercel do not block a merge, so read them yourself.
- `scripts/ci.ts` holds both decisions, with tests: `plan` says which jobs a PR needs, `gate` says if the check passes. `packages/core`, `bun.lock`, the root config, `ci.yml` and any path it does not know run everything.

## Reading a failure

```bash
gh run list --branch <branch>
gh run view <run> --log-failed
```

| Symptom | Cause |
|---|---|
| Run `cancelled` | A newer push replaced it. Read the newer run |
| No CI run on a PR | Merge conflict with `master` |
| Merge blocked, the check is "Expected" | CI did not run on the last commit, or its job was renamed |
| A job of `ci.yml` is "Skipped" on a PR | The plan left it out. The log of `What changed` says why |
| `Lint, typecheck, test, build` failed in seconds | Another job failed or was cancelled. Its log names it |
| Preview run missing after a merge | The merge touched none of its paths |
| Vercel deployment "Canceled" | The commit did not touch that project. Expected |
| Vercel preview asks for a login | Previews are private. Production is public |

## Variables and secrets

| Name | Used by | Without it |
|---|---|---|
| `ATOMIC_SERVER_URL` (variable) | The three app builds | Previews ask for a server URL; `android-release` stops |
| `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` (secrets) | Both Android builds | The preview APK gets the debug key; `android-release` stops |

An APK signed with another key does not install over the old one. Tell the owner before a change that affects signing.

## Release order

**Server, then web and desktop, then Android.** A client keeps pending whatever its server does not list yet, so the other order loses nothing but backs nothing up. It matters most after a `SCHEMA_REV` change.

1. **Server:** [deploy/README.md](../../../deploy/README.md) (one VM) or [deploy/railway.md](../../../deploy/railway.md) (Railway and Turso).
2. **Web and docs:** Vercel deploys `master` by itself. **Desktop:** the preview builds.
3. **Android:** raise `expo.version` in `apps/native/app.json`, run `android-release.yml` with a `version_code` higher than the last upload, then follow [docs/play-store/README.md](../../../docs/play-store/README.md).

## Editing a workflow

- Renaming the `gate` job blocks every PR until the owner changes the ruleset. Plan both together.
- A new job in `ci.yml` goes in the `needs` of `gate`, or it blocks nothing. One that only some changes need also goes in `scripts/ci.ts` and in the `outputs` of `changes`. `bun test scripts` fails when these disagree.
- A job that starts to read files outside its app needs their path in `scripts/ci.ts`. The server tests read `deploy/`, for example.
- `ci.yml` never gets a `paths` filter: a required check that does not report blocks the PR for good.
- The Bun version is written in each workflow and in `packageManager`. Change them together.
- Keep the `concurrency` groups of the preview workflows: two runs at once would delete each other's release.
- `workflow_dispatch` only appears for workflows that are already on `master`.
