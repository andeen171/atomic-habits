# Design map: web

> Frames and components to route and file. Paths are relative to `apps/web/src/`.
> Ids tagged `(lib)` live in `docs/design/atomic.lib.pen`: from the leaf, write them
> `atomic:<id>`. Table shape and how to edit: [docs/design/README.md](../../design/README.md).
> Counterpart: [native](../native/DESIGN_MAP.md).

## Screens

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `HiGu9` | Today desktop | `/`, from 1280px | `routes/_app/index.tsx` | Page Web / Today |
| `CnvAj` | Today mobile | `/`, below 768px | `routes/_app/index.tsx` | Page Mobile / Today |
| `YdW0c` | Habits desktop | `/habits`, from 1280px | `routes/_app/habits/index.tsx` | Page Web / Habits |
| `HgIMw` | Habits mobile | `/habits`, below 768px | `routes/_app/habits/index.tsx` | Page Mobile / Habits |
| `Op146` | Habit detail desktop | `/habits/$habitId`, from 1280px | `routes/_app/habits/$habitId.tsx` | Page Web / Habits. A counted habit without a tracker |
| `X7WQy` | Habit detail mobile | `/habits/$habitId`, below 768px | `routes/_app/habits/$habitId.tsx` | Page Mobile / Habits. A counted habit without a tracker |
| `JEIIK` | Tasks desktop | `/tasks`, from 1280px | `routes/_app/tasks.tsx` | Page Web / Tasks |
| `Kl39e` | Tasks mobile | `/tasks`, below 768px | `routes/_app/tasks.tsx` | Page Mobile / Tasks |
| `B0OWXp` | Identity desktop | `/identity`, from 1280px | `routes/_app/identity.tsx` | Page Web / Identity |
| `CuXZW` | Identity mobile | `/identity`, below 768px | `routes/_app/identity.tsx` | Page Mobile / You |
| `Upafc` | Journal desktop | `/journal`, from 1280px | `routes/_app/journal/index.tsx` | Page Web / Journal |
| `NCZSn` | Journal mobile | `/journal`, below 768px | `routes/_app/journal/index.tsx` | Page Mobile / You |
| `hWX06` | Insights desktop | `/insights`, from 1280px | `routes/_app/insights.tsx` | Page Web / Insights. Last 30 days |
| `IW12E` | Insights mobile | `/insights`, below 768px | `routes/_app/insights.tsx` | Page Mobile / You. Last 30 days |
| `Z8OZxK` | Scorecard desktop | `/scorecard`, from 1280px | `routes/_app/scorecard.tsx` | Page Web / Scorecard |
| `jnfVR` | Scorecard mobile | `/scorecard`, below 768px | `routes/_app/scorecard.tsx` | Page Mobile / You |

### Not drawn yet

`apps/e2e/screens/` has their captures. Page: `Web / <context>`, and `Mobile / <tab>` for the phone.

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| — | — | `/habits/new`, `/habits/$habitId/edit` | `components/editor/habit-editor.tsx` | |
| — | — | `/habits/$habitId/timer` | `components/trackers/timer-screen.tsx` | |
| — | — | `/habits/$habitId/write` | `components/trackers/write-screen.tsx` | |
| — | — | `/journal/new`, `/journal/$entryId` | `components/journal/journal-editor.tsx` | |
| — | — | `/you` | `routes/_app/you.tsx` | Phones only |
| — | — | `/settings` | `routes/_app/settings.tsx` | |
| — | — | `/account` | `routes/_app/account.tsx` | |
| — | — | `/onboarding` | `routes/onboarding.tsx` | |

## Brand

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `fXu3q` (lib) | Brand/LogoMark | size: 28, 32, 96 | `components/brand/logo.tsx` | |
| `wmLGo` (lib) | Brand/Wordmark | | `components/brand/logo.tsx` | |
| `RI8fp` (lib) | Brand/AppIcon | | — | Art in `assets/brand/app-icon.svg` |

## Primitives

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `Uzoq4` (lib) | UI/Button | variant: primary, secondary, ghost, soft, destructive, destructive-ghost, link; size: sm, md, lg | `components/ui/button.tsx` | |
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
| `rTWGs` (lib) | UI/Toast | | `components/layout/app-toaster.tsx` | |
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

## Principles

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `iew86` (lib) | Principle/LawChip | | `components/today/principle-card.tsx` | |
| `v2F8I0` (lib) | Principle/Hero | layout: desktop, mobile, collapsed | `components/today/principle-card.tsx` | |
| `kAtWd` (lib) | Principle/Quote | | `components/principles/principle-quote.tsx` | `variant="card"` |
| `w9aY2c` (lib) | Principle/Inline | | `components/principles/principle-quote.tsx` | `variant="inline"` |

## Habits

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `A1dSb` (lib) | Habit/Ring | state: pending, partial, done, over, missed, skipped, clean, slipped; size: 44, 72 | `components/habit/habit-ring.tsx` | |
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
| `Whify` (lib) | Habit/MonthGoal | | `components/habit/month-goal-card.tsx` | Build habits. The clean month of break habits is not drawn |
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

## Today and tasks

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `Ye1Jq` (lib) | Today/DayProgress | state: inProgress, perfect | `components/today/day-progress.tsx` | |
| `j2P3Be` (lib) | Today/NeverMissTwice | layout: desktop, mobile | `components/today/banners.tsx` | One habit with a plan |
| `ytHpW` (lib) | Today/FreshStart | layout: desktop, mobile | `components/today/banners.tsx` | |
| `VHhJs` (lib) | Today/AllDone | | `components/today/status-cards.tsx` | |
| `EmNHd` (lib) | Today/NothingDue | | `components/today/status-cards.tsx` | |
| `C0p4i8` (lib) | Today/Tasks | | `components/today/today-tasks.tsx` | |
| `KKtCl` (lib) | Today/IdentityVotes | | `components/today/identity-votes-card.tsx` | |
| `D8b4JU` (lib) | Task/Priority | level: high, medium, low | `components/tasks/priority.tsx` | |
| `Sx95f` (lib) | Task/Row | state: open, done, skipped, upcoming | `components/tasks/task-row.tsx` | |
| `uxp2m` (lib) | Task/List | | `routes/_app/tasks.tsx` | |
| `RNze5` (lib) | Task/QuickAdd | layout: desktop, mobile | `components/tasks/task-quick-add.tsx` | |
| `BKcfl` (lib) | Task/CompletedHeader | | `routes/_app/tasks.tsx` | Closed |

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
| `sxvSU` (lib) | Journal/DayGutter | | `components/journal/journal-timeline.tsx` | |
| `bYl8k` (lib) | Journal/CheckinPrompt | | `components/journal/habit-journal-section.tsx` | |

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
