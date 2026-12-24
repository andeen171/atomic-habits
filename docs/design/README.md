# Design files

The visual side of Atomic, in [pen.dev](https://pen.dev). `docs/design.md` is still the product
spec: what each screen does and why. These files show how it looks, with the same tokens as the
code. How to edit them: the `design-first` skill (`.claude/skills/design-first/SKILL.md`).

| File | Contains |
|---|---|
| `atomic.lib.pen` | The design system: tokens, brand, components. No `imports` |
| `atomic.pen` | The screens, built from library instances |
| `emoji/` | Emoji as images (Noto Color Emoji), since pen.dev draws emoji text in one color |

Maps from frame to code: [web](../platforms/web/DESIGN_MAP.md),
[native](../platforms/native/DESIGN_MAP.md). Comparing with the app:
[reconciliation.md](reconciliation.md).

## The library

One page, one column per section. The top board is light and holds the components; the board
below it is dark and shows instances of every variant.

| Section | Holds |
|---|---|
| Brand | `Brand/*`: mark, wordmark, app icon |
| Foundations | Colors, the ten habit colors, type, radii, spacing, elevation |
| Primitives | `UI/*`: buttons, fields, chips, overlays, cards, notices |
| Principles | `Principle/*`: the principle of the day and quotes |
| Habits | `Habit/*`: ring, row, week strip, calendar, heatmap, blueprint, month goal |
| Today and tasks | `Today/*`, `Task/*` |
| Identity and journal | `Identity/*`, `Journal/*` |
| Editor | `Editor/*`: the options, templates and setup tasks of the habit editor |
| Trackers | `Tracker/*`: shelf, log rows, photo picker |
| Insights and scorecard | `Insights/*`, `Scorecard/*` |
| Navigation | `Nav/*`: sidebar, rail, tab bar, create sheet, palette and You rows |
| Settings and account | `Settings/*`, `Account/*`: sections and rows, plan, usage, server, consent |
| Onboarding | `Onboarding/*`: progress and the options to choose |
| Native | `Native/*`: only what the native app draws differently |

Not drawn yet: the clean month of break habits, the AI suggestions and the banners of the account.
The charts of the trackers are drawn inside their panels, not as components.

### Tokens

Variables are generated from `packages/core/src/theme.ts` by `scripts/pen-tokens.ts`, with the CSS
names of the web app. `pen:lint` fails when they differ.

| Name | What it is |
|---|---|
| `--bg`, `--border-strong`, … | The palette, per `mode` |
| `--habit`, `--habit-soft`, `--habit-heat-1`, … | The habit's color, per `mode` and `habit` |
| `--accent/20` | The token at 20% opacity, like Tailwind's `accent/20` |
| `--radius-*`, `--space-*`, `--text-size-*`, `--text-line-*`, `--font-*` | The scales |
| `--ui-*` | The few values the apps set outside theme.ts: shadows, the switch knob, `dark:` cases. Not checked |

## The screens

`atomic.pen` follows the information architecture of `docs/design.md` §3 and §5.

| Page | Holds |
|---|---|
| Web / Today, Habits, Tasks, Identity, Journal, Insights, Scorecard, Settings and account, Onboarding | The web app from 1024px. Habits includes the detail and the editor |
| Mobile / Today, Habits, Tasks, You, Onboarding | Phones, by tab. You includes Identity, Journal, Insights, Scorecard and Settings |

Drawn, at 1440 and at 390: Today, Habits, Habit detail, Tasks, Identity, Journal, Insights and
Scorecard. The habit editor, the timer, the writing pad, the journal editor and the dialogs of a habit
and of a log are drawn at 1440, and at 390 where the phone changes more than the width. The tracker
panels stand alone. You, settings, account and its dialogs, onboarding, the task and identity dialogs,
the command palette and the empty states follow the same rule. An empty state has one frame per
pattern. The web map lists the variations of each, and the states that have no capture and are not
drawn.

- The first row of a page has its screens, left to right in the order of the flow. Each row below it
  is one group: the editor, the trackers, the dialogs. Nothing overlaps.
- When a state changes little, it is a note in the DESIGN_MAP, not another frame.
- `bun run pen:spot atomic.pen "<page>"` says where the next one goes.
- `Mobile /` holds the phone web and the native app. A native frame says so in its name:
  `Today native`.
- Library names are `<Area>/<Name>`. Top-level names are unique in a file.

## DESIGN_MAP

One table shape: `Frame ID | Canvas Name | Route / State | File | Notes`. Library ids are tagged
`(lib)`; from the leaf they are written `atomic:<id>`. A `—` in *Frame ID* is something the app
has and the design doesn't. Update the map in the same PR as the code.

## Commands

| Command | What it does |
|---|---|
| `bun run pen …` | The pen.dev CLI, always the newest. Removes `fileToken` when it exits |
| `bun run pen:lint` | Prefixes, ids, tokens against theme.ts, overlaps. In CI |
| `bun run pen:inventory` | Every id cited in the maps and in the code exists. In CI |
| `bun run pen:audit <file> --frames <ids>` | What the last save changed, against `HEAD` |
| `bun run pen:spot <file> [page]` | Where a new frame goes |
| `bun scripts/pen-tokens.ts` | The `SetVariables(…)` call after a change in theme.ts |
