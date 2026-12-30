# Reconciling design and code

Read this before changing a frame to match the app, or the other way around.

## Getting the print

`apps/e2e/screens/` has a capture of every web screen; `manifest.json` there gives the route and
the state of each. The sets and how to take them again: [apps/e2e/README.md](../../apps/e2e/README.md).

- Compare a frame with the English sets, `desktop-en-light` and `mobile-en-light`: the frames are
  in English, with the same sample data and day (Wednesday, 2026-10-14).
- `mobile-en-light` only has the main screens. For the others, compare with `mobile-pt-BR-dark`: the
  text changes, the layout and the colors do not. For the same text, take your own print:
  `bun dev:web`, "Explore with sample data", the clock fixed on that day, full page.
- `native-en-light` and `native-pt-BR-dark` have the screens of the Android app, with the same ids and
  the same sample day.

Put the frame's export and the print side by side, at the same scale.

## Which side wins

| The difference is in… | Then |
|---|---|
| Structure, style or fixed copy | The app wins: fix the frame |
| Sample data (names, numbers, how many rows) | Keep the frame, if it still makes sense |
| A state (hover, focus, open menu) | Neither: a screen is drawn at rest, states are variants |
| `docs/design.md` against the app | Draw the app, and list it below or open an issue |
| Web against native | Both are right about themselves: the component gets a `Native/` twin |

Numbers in a frame must add up. "1 of 10 done" means ten habits due, one of them checked.

## What pen.dev can't match

Don't chase these:

- Arcs end flat; the app's are round.
- Text metrics differ a little, so a line can wrap one word earlier or later.
- Text can't flow around other text: the title of `Principle/Inline` sits on its own line, and in the
  app the paragraph starts beside it.
- A shadow has no spread: the `+` of the tab bar uses a smaller blur instead.
- A CSS border takes 1px of layout and a stroke takes none: a card can be 2px shorter.
- Fixed and sticky elements sit at a chosen place: the sidebar is one viewport high (900) and the
  phone's tab bar is at the end of the frame.
- No backdrop blur behind the tab bar or a dialog. A dialog is drawn on a plain scrim, without the page.
- An icon the app fills with `fill-current`, like the square of Finish, draws as an outline.
- The native select, radio and time fields and the resize handle of a textarea belong to the browser.
- A tall dialog stops at a share of the window's height, so its size depends on the window of the print.
  The captures grow the window until it fits: use the size of the PNG, or the two end a few pixels
  apart.

## Known differences

The design draws what each app does today. These are for the owner to decide, not to fix in a
reconciliation.

One difference is decided, not open: button heights follow the platform, 48, 40 and 32 on the web and
54, 46 and 36 on native ([docs/design.md](../design.md#4-core-components-both-platforms)).

### Web and native

| What | Web | Native |
|---|---|---|
| Button | Has `destructive-ghost` and `link` | Has `ink` |
| Chip | 32, muted text when off | 36 or 30, full text |
| Switch | 40×24 | 50×30 |
| Segmented control | Width of the labels; two columns when they don't fit | Fills the row; scrolls sideways when they don't fit |
| Text field | 44, with a border | 48, border only on focus or error |
| Habit ring | Plain inside | Tinted inside |
| Missed day in the ring | Faded | Not faded |
| Streak chip | 24, dark text, flame tinted at 25% | 26, colored bold text, solid flame |
| Week strip | Inside a card, selected day sunken | No card, selected day on `surface` with a dot |
| Principle of the day | Hidden with a crossed eye | Folded with a chevron |
| Banner | Radius `xl`, 36 disc | Radius `lg`, 32 disc |
| Toast | Second line in muted text, no icon on a plain one | One line, always an icon |
| Sheet grabber | 40×4 | 38×5 |
| Tab bar | 64, accent icon, count badges | 62, ink icon and a dot, no badges |
| Large text sizes | Mostly `typeScale` | 48, 36, 26, 20 and 16, outside `typeScale` |

### `docs/design.md` and the apps

| The spec says | The apps do |
|---|---|
| Dialogs up to 560px | The web has three widths: 420, 560 and 720 |
| The principle's eyebrow is "From the book" | Today says "Principle of the day"; "From the book" is on the quote cards |
| Display sizes come from `typeScale` | The web also sets 24, 26, 28, 30, 36 and 48 by hand |
