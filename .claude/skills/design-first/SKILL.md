---
name: design-first
description: >
  The entry point for anything pen.dev in Atomic, and for the design side of a UI change on web
  or native. Invoke it when a PR changes what a screen shows, and before touching a .pen file,
  running the `pen` CLI, changing a token in packages/core/src/theme.ts or editing a
  DESIGN_MAP.md. Holds the rule (order is free, reconciliation in the same PR), the design
  files, where a new frame goes, the headless workflow, what breaks silently and how to verify.
---

# Design and code together (pen.dev)

## The rule

**Design and code move in the same PR. Which one goes first is free.**

| Entry | When | Path |
|---|---|---|
| Code first | A visual bug, a tweak, a feature that starts in code | Iterate on the screen. Once it is stable, reconcile the component or frame. |
| pen.dev first | The owner created or changed a frame | Frame id → DESIGN_MAP row → code. |

What wins when they differ:

- Product and behavior: `docs/design.md`. The `.pen` files show it, they don't replace it.
- Token values: `packages/core/src/theme.ts`.
- What a screen looks like today: the running app. Reconciling **reproduces** it; improving the
  design is another task.

The frame id is the link and never changes. It is cited in `// pen.dev: <id> "<name>"` above the
export and in the row of `docs/platforms/{web,native}/DESIGN_MAP.md`. To go from an id or a name
to the code, `rg "<id>"` in those maps.

Read before editing a frame: [pen-gotchas.md](reference/pen-gotchas.md),
`docs/design/README.md` (files, pages, naming), `docs/design/reconciliation.md` (how to compare).

**Never Read or Grep a `.pen`**: it is megabytes of JSON. Use `bun run pen interactive`, or a
script that parses it.

## Not there yet

These depend on the versioned screen captures (TTK-1231), which don't exist yet:

- **Every screen except Today.** `atomic.pen` has its pages, but only Today is drawn (web at
  1440, phone web at 390). A DESIGN_MAP row with `—` as id is a screen without a frame.
- **Capture per frame.** No command produces the screenshot to reconcile against. Until then,
  take your own print of the running app with sample data (`docs/design/reconciliation.md`).
- **Native screens.** The library has the native components that differ from the web. The native
  Today is not drawn.

Don't draw the missing screens from memory or from the spec: wait for the print of the real one.

## The files (`docs/design/`)

| File | Holds |
|---|---|
| `atomic.lib.pen` | The design system: tokens, brand, every component with its variants, in light and dark |
| `atomic.pen` | The leaf: the screens, one page per context, `imports: {"atomic": "atomic.lib.pen"}` |
| `emoji/*.png` | The emoji the sample data uses: pen.dev draws emoji text in one color |

## Workflow

```bash
bun run pen status   # must say it is signed in
bun run pen interactive --in "$PWD/docs/design/atomic.pen" --out "$PWD/docs/design/atomic.pen" < script.txt
```

`script.txt` has lines of `execute({ input: '<js>' })`, then `save()` and `exit()`. Paths are
absolute. The API is in the shell: `read_skill()`, `read_skill({ path: "execute.md" })`,
`read_skill({ path: "pen-schema.md" })`.

- **Library first:** `atomic.lib.pen` → `save()` → `exit()` → then the leaf. One shell per file.
- Rehearse a long script on a copy, with the library, `emoji/` and `assets/` at the same relative
  paths. Ids differ in each run: cite only the ones of the real, saved run.
- Never pass `--prompt`: it calls the paid agent. `pen --export` without it does the same.
- Not signed in, or over the plan's limit: stop the design part, say so in the PR. Never run
  `pen login`, never print a credential.
- Every save writes a `fileToken`, which pen.dev's share API accepts, and this repo is public:
  `bun run pen` drops it on exit and `pen:lint` fails if it is there (after a save in the app, run
  `bun run pen status`).
- The owner has the file open in the app: don't run the CLI on that copy. Work in your worktree.

### A new screen

1. `bun run pen:spot atomic.pen "Web / Habits"` prints the free `x`, `y`. A variant of a screen
   goes under it: `bun run pen:spot atomic.pen --under <id>`.
2. Build it from library instances (`ref: "atomic:<id>"`). Something missing is a new library
   component, not a loose drawing on the leaf.
3. Give it a fixed `width` and `height`, a name that says the screen and the platform
   (`Today desktop`), and look at it in both modes.

### A component

Edit it in `atomic.lib.pen`. One component is one node: states and sizes are its variants. The
light board holds the component, the dark board shows instances of the same variants; keep both.
Native has its own component (`Native/…`) only where it renders differently from the web.

### A token

`packages/core/src/theme.ts` changes first. Then `bun scripts/pen-tokens.ts` prints the
`SetVariables(…)` call to run on the library. `pen:lint` fails while they differ.

### Themes

`mode` (light, dark) and `habit` (the ten habit colors). `theme: {mode: "dark"}` on a node applies
to everything inside it, instances included. On the leaf the axis takes the prefix:
`{"atomic:mode": "dark"}`. To see a screen in dark, change it, export and change it back.

## What breaks silently

pen.dev reports none of these. `pen:lint` catches them once saved, except where noted.

1. On the leaf, whatever belongs to the library takes `atomic:`: `ref`, `$atomic:--token`, every id
   in `slot`, **every segment** of a `descendants` key, theme axes.
2. Written without the prefix **inside `execute`**, an override is dropped and a token is baked to
   black before the save, so the lint can't see it. After writing, `Print` the node again and
   look at the export.
3. The library imports nothing and never writes `atomic:`.
4. A variant or theme value that doesn't exist draws the default one.
5. An id cited in code but never saved renders fine and exists nowhere: `bun run pen:inventory`.

## Verify

1. `Export(["<id>"], "png", "<absolute dir>")` and **look at the PNG**, in light and dark, beside
   the app's print. After changing a shared component, look at every screen that uses it.
2. After every save: `bun run pen:audit docs/design/<file>.pen --frames <ids you meant to change>`.
   It compares with `HEAD` and fails if a frame vanished or an undeclared one lost nodes.
3. `bun run pen:lint` and `bun run pen:inventory`. Both read the JSON, need no login and run in CI.

Two branches can change the same `.pen`, merge cleanly and leave two frames on one spot. After
merging `master`, run `pen:lint` again and move **your** frame. Library edits are one session at
a time.

## Before the PR

- [ ] `// pen.dev: <id> "<name>"` above the export, and the DESIGN_MAP row (web, native or both).
- [ ] What the PR changed on screen matches its component or frame, or the PR says what is behind.
- [ ] `pen:audit`, `pen:lint` and `pen:inventory` pass.
- [ ] The PNG of each changed frame is in the PR, beside the app's print.
