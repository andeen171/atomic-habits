# Standards

## Code
- **Biome 1.9.4** formats and lints everything; tabs, double quotes, 100 columns. Fix your own files
  with `bunx biome check --write <paths>`: `bun check` rewrites the whole repo.
- Strict TypeScript, no `any`. Validate untrusted data (imports, sync, API input) with the Zod
  schemas from `@atomic/core`.
- Logic that must behave the same on web and native lives in `packages/core` with tests. Apps
  contain UI and platform glue only.
- Never hard-code user-facing strings: use `useT()` (`t()` / `tp()` for core keys). Copy both clients
  can show goes in `packages/core/src/i18n/v2/<area>.{en,pt-BR}.ts`. Copy only one client can show
  goes in its `lib/messages.ts`, read with `at()` on the web and `x()` on native. Always both
  locales in the same change ([ADR 0001](adr/0001-language-policy.md)).
- Never hard-code colors: use the tokens from `@atomic/core/theme` (CSS variables on web, theme
  context on native).
- zustand selectors return stable references; derive collections with `useMemo` or core hooks.
- Dates are local day keys (`toDayKey`, `addDays`, …); no `toISOString().split("T")`.
- Deletes set `deletedAt`; nothing is removed from a collection.
- Stored, synced and exported shapes only grow
  ([compatibility](../packages/core/AGENTS.md#compatibility)).
- `bun run ui:lint` checks four rules in the UI of both apps: no color literals, no text outside the
  catalogs, no system control where the app has its own (`Switch`, `TextField`, `TimeField`, …), and
  at most 500 lines a file. What was there before is in `scripts/ui-lint-baseline.json`, which only
  shrinks. Biome catches `alert`, `confirm` and `prompt`.
- A comment says why, in the present tense. What changed and when belongs in the commit.
- Text for developers is English, with the words of the [glossary](glossary.md).

## UX
Follow [design.md](design.md): optimistic local writes, undo instead of confirm for reversible
actions, accessible names on icon controls, keyboard support on web, reduced motion respected,
both themes and both languages checked.

## Testing
- `cd packages/core && bun test`: every rule, the store, persistence, sync, i18n parity.
- `cd apps/server && bun test`: the API with local fakes, and end to end through the core client.
- `cd apps/e2e && bun e2e`: the main flows of the web app in a browser, and sync between two of
  them. `bun e2e:native` is a smoke test of the native app's web build. See its
  [README](../apps/e2e/README.md).
- The tests do not judge how a screen looks. Open the changed screen in a browser or on a device:
  light and dark, desktop and phone width, en and pt-BR.
- What to run before a push: skill [pr-pipeline](../.claude/skills/pr-pipeline/SKILL.md).

## Git
Conventional commits in English (`feat:`, `fix:`, `docs:`, `chore:`, `ci:`). Husky runs Biome on
staged files. Branches are `<type>/ttk-<n>-<slug>`.
