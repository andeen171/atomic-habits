# Design map: web

> Frames and components to route and file. Paths are relative to `apps/web/src/`.
> Ids tagged `(lib)` live in `docs/design/atomic.lib.pen`: from the leaf, write them
> `atomic:<id>`. Table shape and how to edit: [docs/design/README.md](../../design/README.md).
> Counterpart: [native](../native/DESIGN_MAP.md).

## Screens

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `HiGu9` | Today desktop | `/`, from 1280px | `routes/_app/index.tsx` | Page Web / Today. A past day has a link back in place of the greeting, and no banners. The last week of the month adds Habit/MonthBehind, a habit ready to grow adds Habit/LevelUpBanner, and logging shows UI/Toast |
| `CnvAj` | Today mobile | `/`, below 768px | `routes/_app/index.tsx` | Page Mobile / Today. A past day has a link back in place of the greeting, and no banners. The last week of the month adds Habit/MonthBehind, a habit ready to grow adds Habit/LevelUpBanner, and logging shows UI/Toast |
| `YdW0c` | Habits desktop | `/habits`, from 1280px | `routes/_app/habits/index.tsx` | Page Web / Habits. A filter only hides cards |
| `HgIMw` | Habits mobile | `/habits`, below 768px | `routes/_app/habits/index.tsx` | Page Mobile / Habits. A filter only hides cards |
| `Op146` | Habit detail desktop | `/habits/$habitId`, from 1280px | `routes/_app/habits/$habitId.tsx` | Page Web / Habits. A counted habit without a tracker. With one, its panel comes first and the hero has a single button to log. A habit to break has I slipped in the hero, the laws inverted in the blueprint, and Habit/CleanMonth |
| `X7WQy` | Habit detail mobile | `/habits/$habitId`, below 768px | `routes/_app/habits/$habitId.tsx` | Page Mobile / Habits. A counted habit without a tracker. With one, its panel comes first and the hero has a single button to log. A habit to break has I slipped in the hero, the laws inverted in the blueprint, and Habit/CleanMonth |
| `JEIIK` | Tasks desktop | `/tasks`, from 1280px | `routes/_app/tasks.tsx` | Page Web / Tasks |
| `Kl39e` | Tasks mobile | `/tasks`, below 768px | `routes/_app/tasks.tsx` | Page Mobile / Tasks |
| `B0OWXp` | Identity desktop | `/identity`, from 1280px | `routes/_app/identity.tsx` | Page Web / Identity |
| `CuXZW` | Identity mobile | `/identity`, below 768px | `routes/_app/identity.tsx` | Page Mobile / You |
| `Upafc` | Journal desktop | `/journal`, from 1280px | `routes/_app/journal/index.tsx` | Page Web / Journal |
| `NCZSn` | Journal mobile | `/journal`, below 768px | `routes/_app/journal/index.tsx` | Page Mobile / You |
| `hWX06` | Insights desktop | `/insights`, from 1280px | `routes/_app/insights.tsx` | Page Web / Insights. Last 30 days. Year draws the daily completion as an area |
| `IW12E` | Insights mobile | `/insights`, below 768px | `routes/_app/insights.tsx` | Page Mobile / You. Last 30 days. Year draws the daily completion as an area |
| `Z8OZxK` | Scorecard desktop | `/scorecard`, from 1280px | `routes/_app/scorecard.tsx` | Page Web / Scorecard |
| `jnfVR` | Scorecard mobile | `/scorecard`, below 768px | `routes/_app/scorecard.tsx` | Page Mobile / You |

A dialog is drawn on its scrim, without the page beneath. Where there is only a desktop frame, the phone
has the same content: a dialog becomes a sheet, a panel takes the width of the page.

### Habit editor

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `UTqRt` | Editor 1 identity desktop | `/habits/new`, step 1 | `components/editor/editor-steps.tsx` | |
| `hNfAH` | Editor 1 identity mobile | `/habits/new`, step 1 | `components/editor/editor-steps.tsx` | |
| `BF968` | Editor 2 what desktop | `/habits/new`, step 2 | `components/editor/editor-steps.tsx` | Without a name, Next shows the error of UI/Input and keeps the step |
| `VeMfc` | Editor 2 what mobile | `/habits/new`, step 2 | `components/editor/editor-steps.tsx` | |
| `e3zsZV` | Editor 3 obvious desktop | `/habits/new`, step 3 | `components/editor/editor-steps.tsx` | |
| `jfUoO` | Editor 3 obvious mobile | `/habits/new`, step 3 | `components/editor/editor-steps.tsx` | |
| `omIgY` | Editor 4 easy desktop | `/habits/new`, step 4 | `components/editor/editor-steps.tsx` | Reading log. The card under the options holds the settings of the chosen tracker |
| `qmaHs` | Editor 4 easy mobile | `/habits/new`, step 4 | `components/editor/editor-steps.tsx` | |
| `YWif7` | Editor 5 satisfying desktop | `/habits/new`, step 5 | `components/editor/editor-steps.tsx` | |
| `V8QqCx` | Editor 5 satisfying mobile | `/habits/new`, step 5 | `components/editor/editor-steps.tsx` | |
| `jeYtv` | Editor 6 review desktop | `/habits/new`, step 6 | `components/editor/setup-tasks-review.tsx` | |
| `oCQmA` | Editor 6 review mobile | `/habits/new`, step 6 | `components/editor/setup-tasks-review.tsx` | |
| `Yw7Mj` | Editor break habit desktop | `/habits/new`, Quick, a habit to break | `components/editor/habit-editor.tsx` | Quick shows every step in one page; for a habit to build, the fields are those of the steps. Editing (`/habits/$habitId/edit`) opens in Quick, with the type locked and no templates |
| `jpAtV` | Editor break habit mobile | `/habits/new`, Quick, a habit to break | `components/editor/habit-editor.tsx` | |
| `HMRb4` | Icon picker desktop | Popover of the icon button | `components/editor/editor-fields.tsx` | The same on phones |

### Habit dialogs

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `jD9Ty` | Habit menu desktop | `/habits/$habitId`, more | `routes/_app/habits/$habitId.tsx` | The same on phones. The menu of a row on Today starts with the actions of the day: `components/habit/habit-actions-menu.tsx` |
| `Oy1hf` | Blueprint slot desktop | `/habits/$habitId`, a slot of the blueprint | `components/habit/blueprint-slot-editor.tsx` | Popover on desktop, sheet on phones. Each slot has its own field |
| `K0iti` | Blueprint slot mobile | `/habits/$habitId`, a slot of the blueprint | `components/habit/blueprint-slot-editor.tsx` | |
| `tE0di` | New book desktop | `/habits/$habitId`, new book | `components/trackers/book-dialog.tsx` | Editing a book fills the fields and adds Delete |
| `bRSdw` | Tracker settings desktop | `/habits/$habitId`, tracker settings | `components/trackers/tracker-settings-dialog.tsx` | Expense log. Other trackers have their own fields, in `components/trackers/tracker-settings.tsx` |
| `D9sGH6` | Tracker settings mobile | `/habits/$habitId`, tracker settings | `components/trackers/tracker-settings-dialog.tsx` | |
| `U7TY04` | Attach tracker desktop | `/habits/$habitId`, change how it is logged | `components/trackers/tracker-settings-dialog.tsx` | |
| `AGeGC` | Log amount desktop | `/habits/$habitId`, a day of the calendar | `components/habit/log-amount-dialog.tsx` | A counted habit without a tracker |
| `wwi4Y` | Day note desktop | `/`, note of a habit's day | `components/dialogs/note-dialog.tsx` | |
| `YnBwY` | Delete habit desktop | `/habits/$habitId`, delete | `components/ui/confirm-dialog.tsx` | Every confirmation uses this dialog |
| `M1C3I` | Delete habit mobile | `/habits/$habitId`, delete | `components/ui/confirm-dialog.tsx` | |

### Tracker panels

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `w2yEFw` | Reading log desktop | Reading log | `components/trackers/tracker-panel.tsx` | The panels stand alone: the page around them is Habit detail |
| `O9iqxJ` | Reading log mobile | Reading log | `components/trackers/tracker-panel.tsx` | |
| `xUjaj` | Expense log desktop | Expense log | `components/trackers/tracker-panel.tsx` | |
| `p1kGw` | Expense log mobile | Expense log | `components/trackers/tracker-panel.tsx` | |
| `Qkb8P` | Timer log desktop | Timer | `components/trackers/tracker-panel.tsx` | |
| `drthk` | Writing pad log desktop | Writing pad | `components/trackers/tracker-panel.tsx` | |
| `axN5E` | Workout log desktop | Workout log | `components/trackers/tracker-panel.tsx` | |
| `E924J` | Number log desktop | Number log | `components/trackers/tracker-panel.tsx` | |
| `O2KPV` | Photo journal desktop | Photo journal | `components/trackers/tracker-panel.tsx` | |
| `OEBAb` | Plan tomorrow desktop | Plan tomorrow | `components/trackers/tracker-panel.tsx` | |
| `RiVax` | Connection log desktop | Connection log | `components/trackers/tracker-panel.tsx` | |
| `BBuuE` | Bedtime log desktop | Bedtime log | `components/trackers/tracker-panel.tsx` | The wake-up check-in has no capture, so it is not drawn |
| `zXr99` | Slip journal desktop | Slip journal, a habit to break | `components/trackers/tracker-panel.tsx` | |

### Log dialogs

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `ZL9pw` | Log expense desktop | Expense log | `components/trackers/entry-composer.tsx` | Editing an entry fills the fields, adds Delete and drops Save & add another |
| `T9Q7v1` | Log expense mobile | Expense log | `components/trackers/entry-composer.tsx` | |
| `e1q6ru` | Log reading desktop | Reading log | `components/trackers/entry-composer.tsx` | |
| `AVGLo` | Log workout desktop | Workout log | `components/trackers/entry-composer.tsx` | |
| `A8i1Kj` | Log workout mobile | Workout log | `components/trackers/entry-composer.tsx` | |
| `PLkM8` | Log connection desktop | Connection log | `components/trackers/entry-composer.tsx` | |
| `T49JqI` | Log photo desktop | Photo journal | `components/trackers/entry-composer.tsx` | |
| `z5qy8` | Log plan desktop | Plan tomorrow | `components/trackers/entry-composer.tsx` | |
| `baP5a` | Log sleep desktop | Bedtime log | `components/trackers/entry-composer.tsx` | |
| `S6egKP` | Log slip desktop | Slip journal | `components/trackers/entry-composer.tsx` | |
| `eEBF7` | Log number desktop | Number log | `components/trackers/entry-composer.tsx` | |

### Timer and writing

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `oocxn` | Timer desktop | `/habits/$habitId/timer`, before the start | `components/trackers/timer-screen.tsx` | Stopwatch hides the lengths and shows 00:00 |
| `A9Hn85` | Timer mobile | `/habits/$habitId/timer`, before the start | `components/trackers/timer-screen.tsx` | |
| `e6i5j4` | Timer running desktop | `/habits/$habitId/timer`, running | `components/trackers/timer-screen.tsx` | Paused: Resume takes the place of Pause. After Finish: a note, Discard, Resume and Save; it has no capture |
| `b7010d` | Timer running mobile | `/habits/$habitId/timer`, running | `components/trackers/timer-screen.tsx` | |
| `VrIgu` | Writing pad desktop | `/habits/$habitId/write` | `components/trackers/write-screen.tsx` | |
| `Ei6bl` | Writing pad mobile | `/habits/$habitId/write` | `components/trackers/write-screen.tsx` | |

### Journal editor

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `XIGvX` | New entry kind desktop | `/journal/new` | `components/journal/kind-picker.tsx` | |
| `C7DVDW` | New entry kind mobile | `/journal/new` | `components/journal/kind-picker.tsx` | |
| `PUtyy` | New entry habit desktop | `/journal/new`, a kind that needs a habit | `components/journal/kind-picker.tsx` | |
| `W8kwP` | Entry evidence desktop | `/journal/new`, evidence | `components/journal/journal-editor.tsx` | A saved entry (`/journal/$entryId`) is the same screen, filled |
| `YVxFx` | Entry notice a habit desktop | `/journal/new`, awareness | `components/journal/journal-blocks.tsx` | |
| `m4MEj` | Entry rewrite a belief desktop | `/journal/new`, belief | `components/journal/journal-blocks.tsx` | |
| `Q5Qab` | Entry check-in desktop | `/journal/new`, check-in | `components/journal/journal-blocks.tsx` | |
| `c5aPE` | Entry contract desktop | `/journal/new`, contract | `components/journal/journal-blocks.tsx` | |
| `e2x0U` | Entry contract mobile | `/journal/new`, contract | `components/journal/journal-blocks.tsx` | |
| `jyhll` | Entry integrity report desktop | `/journal/new`, integrity | `components/journal/journal-blocks.tsx` | |
| `DTDjQ` | Entry free note desktop | `/journal/new`, free note | `components/journal/journal-blocks.tsx` | |
| `Y5XHVR` | Entry comeback plan desktop | `/journal/new`, recovery | `components/journal/journal-blocks.tsx` | |
| `KBjse` | Entry review desktop | `/journal/new`, weekly review | `components/journal/journal-blocks.tsx` | Month and Year change the period. A saved review fills the answers |
| `U9a763` | Entry review mobile | `/journal/new`, weekly review | `components/journal/journal-blocks.tsx` | |
| `n7BM3` | Entry signed contract desktop | `/journal/$entryId`, a signed contract | `components/journal/journal-blocks.tsx` | |
| `xSYXg` | Entry signed contract mobile | `/journal/$entryId`, a signed contract | `components/journal/journal-blocks.tsx` | |

### You, settings and account

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `qK5lI` | You mobile | `/you`, phones only | `routes/_app/you.tsx` | Without a name the title is You, and without habits the numbers are gone |
| `AuzHn` | Settings desktop | `/settings`, signed out | `routes/_app/settings.tsx` | Reset all data asks with the dialog of Delete habit |
| `JoUi9` | Settings mobile | `/settings`, signed out | `routes/_app/settings.tsx` | |
| `RwS9s` | Settings account section desktop | `/settings`, signed in | `components/account/account-section.tsx` | The only section that changes |
| `mPS7W` | Account desktop | `/account`, signed in, a server without plans | `routes/_app/account.tsx` | |
| `D5JZn` | Account mobile | `/account`, signed in, a server without plans | `routes/_app/account.tsx` | |
| `g0LrgU` | Account signed out desktop | `/account`, signed out | `routes/_app/account.tsx` | |
| `XVj1M` | Account signed out mobile | `/account`, signed out | `routes/_app/account.tsx` | |

### Account dialogs

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `EEet9` | Sign in desktop | Sign in | `components/account/auth-dialog.tsx` | A wrong password shows a line with the error above the button |
| `nLV9D` | Sign in mobile | Sign in | `components/account/auth-dialog.tsx` | |
| `JkGMX` | Create account desktop | Create account | `components/account/auth-dialog.tsx` | |
| `ZbvUT` | Create account mobile | Create account | `components/account/auth-dialog.tsx` | |
| `BBF3U` | Sign in to another server desktop | Sign in, server open | `components/account/auth-dialog.tsx` | The app opens it with the focus on the address |
| `VtOW9` | Merge data desktop | Sign in, with data on the device | `components/account/merge-dialog.tsx` | |
| `iNteW` | Merge data mobile | Sign in, with data on the device | `components/account/merge-dialog.tsx` | |
| `OSWWi` | Change password desktop | `/account`, change password | `components/account/change-password-dialog.tsx` | At rest the button is off until both fields are filled |
| `hON4V` | Delete account desktop | `/account`, delete account | `components/account/delete-account-dialog.tsx` | |
| `QgDgf` | Delete account mobile | `/account`, delete account | `components/account/delete-account-dialog.tsx` | |
| `u75J9s` | AI consent desktop | The first use of AI | `components/ai/ai-consent-dialog.tsx` | The translation switch shows only when the server translates |
| `GfgMz` | AI consent mobile | The first use of AI | `components/ai/ai-consent-dialog.tsx` | |

### Onboarding screens

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `g9TWr` | Onboarding 1 welcome desktop | `/onboarding`, step 1 | `routes/onboarding.tsx` | |
| `JFKR7` | Onboarding 1 welcome mobile | `/onboarding`, step 1 | `routes/onboarding.tsx` | |
| `Sol2d` | Onboarding 2 compound desktop | `/onboarding`, step 2 | `routes/onboarding.tsx` | |
| `IiKDO` | Onboarding 2 compound mobile | `/onboarding`, step 2 | `routes/onboarding.tsx` | |
| `LiwnZ` | Onboarding 3 systems desktop | `/onboarding`, step 3 | `routes/onboarding.tsx` | |
| `L3A0J` | Onboarding 3 systems mobile | `/onboarding`, step 3 | `routes/onboarding.tsx` | |
| `WCuiH` | Onboarding 4 name desktop | `/onboarding`, step 4 | `routes/onboarding.tsx` | |
| `M45F2` | Onboarding 4 name mobile | `/onboarding`, step 4 | `routes/onboarding.tsx` | |
| `HZI4A` | Onboarding 5 identities desktop | `/onboarding`, step 5 | `routes/onboarding.tsx` | Up to three. With three chosen, the others are off |
| `LdFSX` | Onboarding 5 identities mobile | `/onboarding`, step 5 | `routes/onboarding.tsx` | |
| `LZ6u4` | Onboarding 6 habits desktop | `/onboarding`, step 6 | `routes/onboarding.tsx` | Up to three |
| `GiQuJ` | Onboarding 6 habits mobile | `/onboarding`, step 6 | `routes/onboarding.tsx` | |
| `hHxuK` | Onboarding 7 ready desktop | `/onboarding`, step 7 | `routes/onboarding.tsx` | |
| `N11lt` | Onboarding 7 ready mobile | `/onboarding`, step 7 | `routes/onboarding.tsx` | |

### Task and identity dialogs

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `kJOQ0` | New task desktop | New task | `components/tasks/task-dialog.tsx` | Editing changes the title, fills the fields, adds Delete and says Save |
| `NU9Fj` | New task mobile | New task | `components/tasks/task-dialog.tsx` | |
| `Oiss3` | Task series desktop | Edit, a task that repeats | `components/tasks/task-dialog.tsx` | |
| `XzTsc` | Task series mobile | Edit, a task that repeats | `components/tasks/task-dialog.tsx` | |
| `J3n14` | Repeat menu desktop | Repeat, open | `components/tasks/repeat-field.tsx` | The same in the quick add, and on phones |
| `s3Y55K` | Custom repeat desktop | Repeat, custom | `components/tasks/repeat-field.tsx` | By weeks. By days has no weekdays, and by months has a day of the month in their place |
| `mXhhp` | Custom repeat mobile | Repeat, custom | `components/tasks/repeat-field.tsx` | |
| `UBqr9` | Date picker desktop | Pick a date | `components/ui/date-picker.tsx` | The same on phones |
| `x3lqFv` | Edit identity desktop | `/identity`, edit | `components/identity/identity-dialog.tsx` | Delete asks with the dialog of Delete habit |

### Dialogs of the whole app

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `L23B1z` | Command palette desktop | Ctrl K | `components/dialogs/command-palette.tsx` | Toggle theme has a sun in dark |
| `hLYUS` | Keyboard shortcuts desktop | `?` | `components/dialogs/shortcuts-dialog.tsx` | The same list is in Settings |
| `CwMHo` | Four laws desktop | The four laws | `components/dialogs/four-laws-dialog.tsx` | |
| `jUkYS` | Four laws mobile | The four laws | `components/dialogs/four-laws-dialog.tsx` | |
| `IKWr0` | Create sheet mobile | The + of the tab bar, phones only | `components/layout/create-sheet.tsx` | |

### Empty states

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `rHeyJ` | Today empty desktop | `/`, no habits | `routes/_app/index.tsx` | Explore with sample data shows only when there is no data at all. Insights, Journal and Identity use the same block with their own copy, on their own page; Identity has no button |
| `FKURT` | Today empty mobile | `/`, no habits | `routes/_app/index.tsx` | |
| `nxsuy` | Habits empty desktop | `/habits`, no habits | `routes/_app/habits/index.tsx` | The Archived filter uses the compact block, with the title only |
| `B7Ls8w` | Tasks empty desktop | `/tasks`, no tasks | `routes/_app/tasks.tsx` | The compact block. Scorecard, and a new journal entry without habits, use it too |
| `A6vPTS` | Journal no results desktop | `/journal`, a filter without matches | `routes/_app/journal/index.tsx` | The compact block with a button |
| `sk5hr` | Not found desktop | Any unknown address | `components/layout/fallback-screens.tsx` | The same on phones. A habit or an entry that is gone uses the empty state, inside the app |

### Not drawn yet

These states have no capture in `apps/e2e/screens/`. Take a print of the running app before drawing one.

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| — | — | Error screen | `components/layout/fallback-screens.tsx` | |
| — | — | `/`, every habit archived | `routes/_app/index.tsx` | Today empty with other copy and a link to the archive |
| — | — | Timer paused, and after Finish | `components/trackers/timer-screen.tsx` | |
| — | — | Bedtime log, wake-up check-in | `components/trackers/tracker-panel.tsx` | |
| — | — | Task series paused, ended or finished | `components/tasks/task-dialog.tsx` | A notice above the fields |
| — | — | Reset password, and the Google button | `components/account/auth-dialog.tsx` | |
| — | — | Set password | `components/account/set-password-dialog.tsx` | An account made with Google |
| — | — | Email not verified | `components/account/verify-banner.tsx` | |
| — | — | Free, paid, trial and ending plans | `components/account/plan-card.tsx` | |
| — | — | Cloud banners | `components/account/cloud-banners.tsx` | |
| — | — | AI suggestions | `components/ai/ai-suggest.tsx` | The popover of the button |
| — | — | Suggestions while typing | `components/ui/smart-input.tsx` | |

## Brand

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `fXu3q` (lib) | Brand/LogoMark | size: 28, 32, 40, 48, 64, 96 | `components/brand/logo.tsx` | |
| `wmLGo` (lib) | Brand/Wordmark | | `components/brand/logo.tsx` | |
| `RI8fp` (lib) | Brand/AppIcon | | — | Art in `assets/brand/app-icon.svg` |

## Primitives

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `Uzoq4` (lib) | UI/Button | variant: primary, secondary, ghost, soft, destructive, destructive-ghost, link; size: sm, md, lg | `components/ui/button.tsx` | Heights 32, 40 and 48. Same looks as Native/Button, which is taller |
| `trq7s` (lib) | UI/IconButton | variant: ghost, secondary, primary; size: sm, md, lg | `components/ui/icon-button.tsx` | |
| `HlVMh` (lib) | UI/Input | state: empty, filled, focus, error | `components/ui/field.tsx` | |
| `dM4mS` (lib) | UI/Switch | state: on, off | `components/ui/switch.tsx` | |
| `rYPLK` (lib) | UI/Checkbox | state: open, done, skipped, upcoming | `components/tasks/task-row.tsx` | Drawn inside the task row |
| `osmi7` (lib) | UI/Chip | state: selected, idle | `components/ui/chip.tsx` | |
| `BBxfJ` (lib) | UI/Tag | | `components/ui/chip.tsx` | |
| `eRohb` (lib) | UI/Kbd | | `components/ui/kbd.tsx` | |
| `cPsDy` (lib) | UI/BetaBadge | | `components/ai/ai-ui.tsx` | |
| `X7uB1D` (lib) | UI/Segment | state: selected, idle; size: md, sm | `components/ui/segmented.tsx` | One option of the control |
| `J3b0p` (lib) | UI/SegmentedControl | | `components/ui/segmented.tsx` | |
| `KdBW1` (lib) | UI/ProgressBar | tone: accent, habit, success; size: md, sm | `components/ui/progress-bar.tsx` | |
| `xhTJc` (lib) | UI/Tooltip | | `components/ui/tooltip.tsx` | |
| `bWN7v` (lib) | UI/MenuItem | tone: default, destructive, highlighted | `components/ui/menu.tsx` | |
| `HIoiE` (lib) | UI/Menu | | `components/ui/menu.tsx` | |
| `G1R48C` (lib) | UI/Popover | | `components/ui/popover.tsx` | |
| `rTWGs` (lib) | UI/Toast | | `components/layout/app-toaster.tsx` | Inverted surface: the toaster swaps in the other mode’s palette, drawn here with the inverse variables |
| `m8MUzZ` (lib) | UI/Card | | `components/ui/card.tsx` | |
| `IyKox` (lib) | UI/CardHeader | | `components/ui/card.tsx` | |
| `Gozls` (lib) | UI/Notice | tone: danger, warning, info, success | `components/account/account-ui.tsx` | |
| `hiLhf` (lib) | UI/EmptyState | | `components/ui/empty-state.tsx` | |
| `XgTX2` (lib) | UI/Dialog | | `components/ui/dialog.tsx` | From 768px. Drawn at the 420 width |
| `fEdNi` (lib) | UI/Sheet | | `components/ui/dialog.tsx` | The same component below 768px |
| `mnL7h` (lib) | UI/StatTile | hint: none, text, fraction | `components/ui/stat-tile.tsx` | |
| `shHo1` (lib) | UI/PageHeader | layout: desktop, mobile | `components/layout/page.tsx` | |
| `NobAi` (lib) | UI/SectionHeader | | `routes/_app/tasks.tsx` | Heading of a task group. The journal's pinned strip has the same one |
| `xQuL0` (lib) | UI/InfoNote | | `routes/_app/habits/$habitId.tsx` | Line with an icon. Also under the journal |
| `zTdbS` (lib) | UI/SunkenNote | | `components/habit/setup-tasks-card.tsx` | Empty card. Also in the habit's journal section |
| `fCFGd` (lib) | UI/ArrowLink | | `components/journal/habit-journal-section.tsx` | Link at the end of a card |
| `JYet6` (lib) | UI/BackLink | | `routes/_app/habits/$habitId.tsx` | Back to the list |
| `C6XyaY` (lib) | UI/LinkChip | | `components/identity/identity-card.tsx` | A habit of the identity. Also the suggestions of a new one |
| `v0Dy77` (lib) | UI/AddChip | | `components/identity/identity-card.tsx` | Also adds evidence |
| `fUQb3` (lib) | UI/FilterButton | | `components/journal/journal-filters.tsx` | |
| `uLWgM` (lib) | UI/Textarea | state: empty, filled | `components/ui/textarea.tsx` | |
| `VXtPa` (lib) | UI/Toggle | state: selected, idle; size: sm, md | `components/ui/toggle-group.tsx` | One option of the group |
| `ImBeQ` (lib) | UI/ChoiceChip | state: selected, idle | `components/trackers/field-renderers.tsx` | Also the choices of the journal |
| `uGpwT` (lib) | UI/QuickChip | | `components/trackers/field-renderers.tsx` | |
| `DLipm` (lib) | UI/Stepper | | `components/editor/editor-fields.tsx` | |
| `jtzTA` (lib) | UI/EmptyStateCompact | | `components/ui/empty-state.tsx` | `compact` |
| `xUpxs` (lib) | UI/PasswordField | state: empty, filled | `components/account/password-input.tsx` | |
| `wLWVp` (lib) | UI/MenuRadioItem | state: selected, idle | `components/tasks/repeat-field.tsx` | |
| `Tk7JB` (lib) | UI/RadioCard | state: selected, idle | `components/account/delete-account-dialog.tsx` | |
| `XOCAc` (lib) | UI/ShortcutRow | | `components/dialogs/shortcuts-dialog.tsx` | One line |

## Principles

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `iew86` (lib) | Principle/LawChip | | `components/today/principle-card.tsx` | |
| `v2F8I0` (lib) | Principle/Hero | layout: desktop, mobile, collapsed | `components/today/principle-card.tsx` | |
| `kAtWd` (lib) | Principle/Quote | | `components/principles/principle-quote.tsx` | `variant="card"` |
| `w9aY2c` (lib) | Principle/Inline | | `components/principles/principle-quote.tsx` | `variant="inline"` |
| `OyW7M` (lib) | Principle/LawCard | | `components/dialogs/four-laws-dialog.tsx` | One law of the dialog |

## Habits

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `A1dSb` (lib) | Habit/Ring | state: pending, partial, done, over, missed, skipped, clean, slipped; size: 44, 72 | `components/habit/habit-ring.tsx` | Clean and slipped carry a shield, as on native |
| `cGiKR` (lib) | Habit/StreakChip | tone: hot, atRisk, clean, cold | `components/habit/streak-chip.tsx` | |
| `OEKyS` (lib) | Habit/Row | layout: desktop, mobile; state: due, done | `components/habit/habit-row.tsx` | |
| `wdUlm` (lib) | Habit/Group | | `components/today/habit-group.tsx` | |
| `Fea5V` (lib) | Habit/WeekDay | state: done, partial, today, todaySelected, future, empty | `components/habit/week-strip.tsx` | One day of the strip |
| `Y8cg5` (lib) | Habit/WeekStrip | layout: desktop, mobile | `components/habit/week-strip.tsx` | |
| `qMTOB` (lib) | Habit/Card | | `components/habit/habit-card.tsx` | |
| `Ym9nw` (lib) | Habit/MonthBehind | | `components/habit/month-behind-card.tsx` | Last week of the month |
| `m0U5j` (lib) | Habit/MonthStatus | status: won, onTrack, ahead, behind, outOfReach, missed | `components/habit/month-goal-card.tsx` | |
| `i51UW` (lib) | Habit/MonthBars | | `components/habit/month-bars.tsx` | |
| `fgS8N` (lib) | Habit/CalendarDay | state: done, partial, clean, today, missed, slipped, skipped, future | `components/habit/month-calendar.tsx` | One day of the calendar |
| `Whify` (lib) | Habit/MonthGoal | | `components/habit/month-goal-card.tsx` | A habit to build |
| `smqm9` (lib) | Habit/CleanMonth | | `components/habit/month-goal-card.tsx` | The same card for a habit to break |
| `RVx6V` (lib) | Habit/MonthCalendar | | `components/habit/month-calendar.tsx` | |
| `d2HphJ` (lib) | Habit/Heatmap | | `components/habit/heatmap.tsx` | |
| `yUeYs` (lib) | Habit/HeatmapView | view: detail, detailMobile, yearMobile | `components/habit/heatmap.tsx` | The same heatmap at the sizes of the screens |
| `UTvQd` (lib) | Habit/HeatLegend | | `components/habit/heatmap.tsx` | |
| `AV6hW` (lib) | Habit/BlueprintSlot | state: filled, empty | `components/habit/blueprint-board.tsx` | One slot of the board |
| `L7lnqP` (lib) | Habit/LawBadge | state: filled, started, empty | `components/habit/blueprint-board.tsx` | |
| `mHmVe` (lib) | Habit/BlueprintBoard | | `components/habit/blueprint-board.tsx` | The four-column layout |
| `BpJOa` (lib) | Habit/BlueprintStack | | `components/habit/blueprint-board.tsx` | One column, below 768px |
| `aWY4R` (lib) | Habit/SetupTasks | layout: desktop, mobile | `components/habit/setup-tasks-card.tsx` | Without tasks |
| `CTba0` (lib) | Habit/DetailHero | layout: desktop, mobile | `routes/_app/habits/$habitId.tsx` | With the log control |
| `VnKnH` (lib) | Habit/LevelUpCard | | `components/habit/level-up-card.tsx` | `variant="card"` |
| `rHFAQ` (lib) | Habit/LevelUpBanner | | `components/habit/level-up-card.tsx` | `variant="banner"` |
| `l38n5y` (lib) | Habit/RunningTimer | | `components/trackers/running-timer-banner.tsx` | |

## Editor

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `iyN7K` (lib) | Editor/KindOption | state: selected, idle | `components/editor/editor-fields.tsx` | One of the two options |
| `tA0zZ` (lib) | Editor/IdentityOption | state: selected, idle | `components/editor/editor-steps.tsx` | |
| `KOf0B` (lib) | Editor/TrackerBadge | | `components/trackers/tracker-badge.tsx` | |
| `xAF0q` (lib) | Editor/Template | state: idle, selected | `components/editor/editor-steps.tsx` | |
| `S0h7D` (lib) | Editor/TrackerOption | state: selected, idle | `components/trackers/tracker-picker.tsx` | One option |
| `lPeQW` (lib) | Editor/ColorSwatch | state: selected, idle | `components/editor/editor-fields.tsx` | One color |
| `sLpH5` (lib) | Editor/SetupTaskAdder | | `components/editor/setup-task-adder.tsx` | Closed |
| `ypCrk` (lib) | Editor/SetupTaskToggle | | `components/editor/setup-task-toggle.tsx` | Off |
| `wG2sC` (lib) | Editor/SuggestedSetupTask | | `components/editor/setup-tasks-review.tsx` | One suggestion of the review |
| `BesCj` (lib) | Editor/HabitPreview | | `components/editor/habit-preview.tsx` | |

## Trackers

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `jopLE` (lib) | Tracker/ReadingCard | | `components/trackers/shelf.tsx` | |
| `L5uE0j` (lib) | Tracker/BookChip | | `components/trackers/shelf.tsx` | |
| `TMZP2` (lib) | Tracker/FinishedRow | | `components/trackers/shelf.tsx` | |
| `CVhYd` (lib) | Tracker/BreakdownRow | | `components/trackers/summary-blocks.tsx` | One line |
| `bSGPU` (lib) | Tracker/ListRow | | `components/trackers/summary-blocks.tsx` | One line |
| `uq29f` (lib) | Tracker/EntryRow | | `components/trackers/tracker-entries-list.tsx` | |
| `Q40vO` (lib) | Tracker/PhotoPicker | | `components/trackers/photo-field.tsx` | |

## Today and tasks

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `Ye1Jq` (lib) | Today/DayProgress | state: inProgress, perfect | `components/today/day-progress.tsx` | |
| `j2P3Be` (lib) | Today/NeverMissTwice | layout: desktop, mobile | `components/today/banners.tsx` | One habit with a plan |
| `ytHpW` (lib) | Today/FreshStart | layout: desktop, mobile | `components/today/banners.tsx` | On mobile the two actions stack: they do not fit in one row at 390px |
| `VHhJs` (lib) | Today/AllDone | | `components/today/status-cards.tsx` | |
| `EmNHd` (lib) | Today/NothingDue | | `components/today/status-cards.tsx` | |
| `C0p4i8` (lib) | Today/Tasks | | `components/today/today-tasks.tsx` | |
| `KKtCl` (lib) | Today/IdentityVotes | | `components/today/identity-votes-card.tsx` | |
| `D8b4JU` (lib) | Task/Priority | level: high, medium, low | `components/tasks/priority.tsx` | |
| `Sx95f` (lib) | Task/Row | state: open, done, skipped, upcoming | `components/tasks/task-row.tsx` | |
| `uxp2m` (lib) | Task/List | | `routes/_app/tasks.tsx` | |
| `RNze5` (lib) | Task/QuickAdd | layout: desktop, mobile | `components/tasks/task-quick-add.tsx` | |
| `BKcfl` (lib) | Task/CompletedHeader | | `routes/_app/tasks.tsx` | Closed |
| `bH5Su` (lib) | Task/PickerDay | state: day, today, outside | `components/ui/date-picker.tsx` | One day |
| `pVvX8` (lib) | Task/WeekdayToggle | state: selected, idle | `components/tasks/repeat-field.tsx` | One weekday of the repeat editor |
| `wZ1xr` (lib) | Task/Occurrence | | `components/tasks/task-dialog.tsx` | |
| `jJ4DQ` (lib) | Task/SeriesHistory | | `components/tasks/series-history.tsx` | |

## Identity and journal

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `fBhDe` (lib) | Identity/VoteRow | | `components/today/identity-votes-card.tsx` | One line of the votes card |
| `ikvfu` (lib) | Identity/AtomField | | `components/identity/atom-field.tsx` | |
| `t3ipoA` (lib) | Identity/Card | | `components/identity/identity-card.tsx` | |
| `ahnEk` (lib) | Identity/Values | | `components/journal/identity-journal.tsx` | |
| `g2Z8V` (lib) | Identity/Add | layout: desktop, mobile | `components/identity/add-identity.tsx` | |
| `Byvh4` (lib) | Journal/KindIcon | kind: evidence, awareness, recovery, checkin, contract, belief, review, integrity, note; size: sm, md | `components/journal/kind-icon.tsx` | |
| `JUOTx` (lib) | Journal/Pill | tone: default, unfinished, kept | `components/journal/entry-card.tsx` | |
| `RkbsO` (lib) | Journal/EntryCard | | `components/journal/entry-card.tsx` | |
| `LEgKr` (lib) | Journal/DayNote | | `components/journal/day-note-card.tsx` | |
| `H5pug` (lib) | Journal/Nudge | | `components/journal/journal-nudge-card.tsx` | |
| `SNEep` (lib) | Journal/ContractNudge | | `components/journal/journal-nudge-card.tsx` | A contract that ended |
| `sxvSU` (lib) | Journal/DayGutter | | `components/journal/journal-timeline.tsx` | From 1024px |
| `bYl8k` (lib) | Journal/CheckinPrompt | | `components/journal/habit-journal-section.tsx` | |
| `O9KSt` (lib) | Journal/RequiredTag | | `components/journal/journal-blocks.tsx` | |
| `M8cle` (lib) | Journal/KindOption | | `components/journal/kind-picker.tsx` | |
| `KShod` (lib) | Journal/HabitOption | | `components/journal/kind-picker.tsx` | |
| `V0iGX` (lib) | Journal/IdentityBar | | `components/journal/journal-blocks.tsx` | |

## Insights and scorecard

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `ywTwr` (lib) | Insights/CompoundChart | | `components/insights/compound-chart.tsx` | |
| `SH7fN` (lib) | Insights/CompoundLegend | | `components/insights/compound-chart.tsx` | |
| `cmCYa` (lib) | Insights/Compound | layout: desktop, mobile | `routes/_app/insights.tsx` | |
| `TlgU2` (lib) | Insights/CompletionChart | layout: desktop, mobile | `components/insights/completion-chart.tsx` | |
| `IQl1u` (lib) | Insights/Plateau | | `components/insights/plateau-card.tsx` | |
| `iAnEA` (lib) | Insights/PlateauMobile | | `components/insights/plateau-card.tsx` | Below 640px |
| `jQ1kb` (lib) | Insights/WeekdayBars | | `components/insights/weekday-bars.tsx` | |
| `G8VpPU` (lib) | Insights/StrengthRow | | `components/insights/strongest-habits.tsx` | |
| `gCzlO` (lib) | Insights/CleanRun | | `components/insights/strongest-habits.tsx` | |
| `mqVmh` (lib) | Scorecard/Rating | value: positive, neutral, negative | `routes/_app/scorecard.tsx` | |
| `kNMV0` (lib) | Scorecard/Row | | `routes/_app/scorecard.tsx` | |
| `r7Y2g` (lib) | Scorecard/RowMobile | | `routes/_app/scorecard.tsx` | Below 640px |
| `gLGiJ` (lib) | Scorecard/Intro | | `routes/_app/scorecard.tsx` | Drawn inside the screen |
| `ofvwK` (lib) | Scorecard/Add | layout: desktop, mobile | `routes/_app/scorecard.tsx` | |
| `j1jtnY` (lib) | Scorecard/Summary | | `routes/_app/scorecard.tsx` | |

## Navigation

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `RgbE1` (lib) | Nav/SidebarItem | state: active, idle | `components/layout/sidebar.tsx` | Expanded |
| `NVQuO` (lib) | Nav/RailItem | state: active, idle | `components/layout/sidebar.tsx` | Collapsed |
| `o4uOPv` (lib) | Nav/Sidebar | | `components/layout/sidebar.tsx` | From 1024px |
| `u2I86a` (lib) | Nav/Rail | | `components/layout/sidebar.tsx` | 768 to 1023px |
| `KvkG9` (lib) | Nav/Tab | state: active, idle | `components/layout/bottom-tabs.tsx` | |
| `x6Yw5` (lib) | Nav/TabBar | | `components/layout/bottom-tabs.tsx` | Below 768px |
| `WZH3L` (lib) | Nav/CreateOption | | `components/layout/create-sheet.tsx` | |
| `T1k2wI` (lib) | Nav/CreateSheet | | `components/layout/create-sheet.tsx` | |
| `adSi5` (lib) | Nav/SyncStatus | | `components/layout/sync-indicator.tsx` | |
| `kVdcU` (lib) | Nav/PaletteItem | state: selected, idle | `components/dialogs/command-palette.tsx` | |
| `DwG6r` (lib) | Nav/YouRow | | `routes/_app/you.tsx` | One line of the menu |

## Settings and account

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `XJCFz` (lib) | Settings/Section | | `components/settings/settings-section.tsx` | |
| `kIYRg` (lib) | Settings/Row | layout: inline, stacked | `components/settings/settings-section.tsx` | |
| `vketU` (lib) | Account/Avatar | size: md, lg | `components/account/account-ui.tsx` | |
| `E8J7kg` (lib) | Account/PlanBadge | size: sm, md | `components/account/account-ui.tsx` | |
| `u2JqQg` (lib) | Account/YouRow | | `components/account/account-row.tsx` | |
| `kis3V` (lib) | Account/SignedOut | | `components/account/signed-out-panel.tsx` | |
| `aiY0P` (lib) | Account/Summary | | `components/account/account-section.tsx` | |
| `GSzSD` (lib) | Account/UsageMeter | | `components/account/usage-meter.tsx` | |
| `VXxGh` (lib) | Account/DeviceRow | | `components/account/security-card.tsx` | One device of the list |
| `i4pOO` (lib) | Account/Server | state: closed, open | `components/account/auth-dialog.tsx` | |
| `Ape82` (lib) | Account/MergeChoice | tone: default, danger | `components/account/merge-dialog.tsx` | |
| `o6AKnM` (lib) | Account/ConsentPoint | | `components/ai/ai-consent-dialog.tsx` | |

## Onboarding

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `BrlFb` (lib) | Onboarding/Steps | | `routes/onboarding.tsx` | Progress of the steps |
| `rPdP1` (lib) | Onboarding/HabitPill | | `routes/onboarding.tsx` | A habit of the last step |
| `wlIqF` (lib) | Onboarding/IdentityOption | state: selected, idle | `routes/onboarding.tsx` | |
| `Wpk5A` (lib) | Onboarding/HabitOption | | `routes/onboarding.tsx` | |
