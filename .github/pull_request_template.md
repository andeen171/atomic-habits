<!-- Title: Conventional Commit in English with the issue id, e.g. "fix(core): keep skipped days neutral (TTK-<n>)" -->

## What

## Why

## How to review

<!-- Where to start, and what you are unsure about. UI: before and after, light and dark. -->

## Test plan

<!-- What you ran, with the result. Then what you did not run, and why. -->

- [ ] `bunx biome ci .`, `bun run ui:lint`, `bun check-types`, `bun run test`
- [ ] The builds and screens this diff touches (skill `pr-pipeline`, section 1)

## Checklist

- [ ] Logic is in `packages/core` with a test
- [ ] Web and native both have it, or the reason is above
- [ ] New copy exists in `en` and `pt-BR`; no color or string literals
- [ ] Older apps, servers and backups still work with this change
- [ ] Docs that this change makes wrong are fixed
- [ ] No secrets, private URLs or personal data: the repo is public
