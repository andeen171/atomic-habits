# Design map: native

> Frames and components to route and file. Paths are relative to `apps/native/`.
> Ids tagged `(lib)` live in `docs/design/atomic.lib.pen`: from the leaf, write them
> `atomic:<id>`. Table shape and how to edit: [docs/design/README.md](../../design/README.md).
> Counterpart: [web](../web/DESIGN_MAP.md).

The library has a `Native/…` component only where the native app renders something differently from
the web. Everything else follows the component of the web map. The differences are listed in
[reconciliation.md](../../design/reconciliation.md#web-and-native).

## Components

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| `Xj6Af` (lib) | Native/Button | variant: primary, secondary, ghost, destructive, soft, ink; size: lg, md, sm | `components/ui/button.tsx` | Heights 36, 46 and 54. Same looks as UI/Button, which is shorter |
| `C32fd` (lib) | Native/Chip | state: selected, idle; size: md, sm | `components/ui/chip.tsx` | |
| `uuia3` (lib) | Native/Switch | state: on, off | `components/ui/switch.tsx` | |
| `J4mnkq` (lib) | Native/SegmentedControl | | `components/ui/segmented-control.tsx` | Pill, as on the web |
| `l7ACr` (lib) | Native/TextField | state: filled, focus, error | `components/ui/text-field.tsx` | |
| `f23GDK` (lib) | Native/StatTile | | `components/ui/stat-tile.tsx` | |
| `R5Pa0S` (lib) | Native/HabitRing | state: pending, partial, done, over, missed, skipped, clean, slipped | `components/habit/habit-ring.tsx` | 44px, the size of the web row |
| `I7GDc3` (lib) | Native/HabitRow | state: due, done | `components/habit/habit-row.tsx` | |
| `T220l` (lib) | Native/WeekStrip | | `components/today/week-strip.tsx` | |
| `AEZKt` (lib) | Native/PrincipleCard | | `components/today/principle-card.tsx` | |
| `cIdQv` (lib) | Native/Banner | kind: neverMissTwice, freshStart | `components/today/banners.tsx` | Never miss twice and Fresh start |
| `o9vy4` (lib) | Native/EmptyState | | `components/empty-state.tsx` | |
| `LBVyz` (lib) | Native/Tab | state: active, idle | `components/tab-bar.tsx` | |
| `H5b9z` (lib) | Native/TabBar | | `components/tab-bar.tsx` | |
| `A9kP5` (lib) | Native/Toast | | `components/toast-host.tsx` | |
| `QggSb` (lib) | Native/Sheet | | `components/sheet/sheet.tsx` | |

## Screens not drawn yet

The phone web's version of the main screens is drawn: see the web map. Start from the captures of the
Android app, in `apps/e2e/screens/native-*`. Page: `Mobile / <tab>`.

| Frame ID | Canvas Name | Route / State | File | Notes |
|---|---|---|---|---|
| — | — | `/` | `app/(tabs)/index.tsx` | |
| — | — | `/habits` | `app/(tabs)/habits.tsx` | |
| — | — | `/habit/[id]` | `app/habit/[id].tsx` | |
| — | — | `/habit/editor` | `app/habit/editor.tsx` | |
| — | — | `/habit/timer` | `app/habit/timer.tsx` | |
| — | — | `/habit/write` | `app/habit/write.tsx` | |
| — | — | `/tasks` | `app/(tabs)/tasks.tsx` | |
| — | — | `/task/[id]` | `app/task/[id].tsx` | |
| — | — | `/you` | `app/(tabs)/you.tsx` | |
| — | — | `/identity` | `app/identity.tsx` | |
| — | — | `/journal` | `app/journal/index.tsx` | |
| — | — | `/journal/editor` | `app/journal/editor.tsx` | |
| — | — | `/insights` | `app/insights.tsx` | |
| — | — | `/scorecard` | `app/scorecard.tsx` | |
| — | — | `/settings` | `app/settings.tsx` | |
| — | — | `/account` | `app/account.tsx` | |
| — | — | `/onboarding` | `app/onboarding.tsx` | |
