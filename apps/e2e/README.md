# e2e

End-to-end tests of the apps and versioned screenshots of every web screen, with
[Playwright](https://playwright.dev), and screenshots of the Android app.

```bash
bun install
cd apps/e2e
bun install:browsers   # once: downloads Chromium
bun e2e                # tests of apps/web
bun e2e:native         # smoke test of apps/native
bun capture            # takes the screenshots of screens/ again
```

Each command builds the app and starts what it needs, on ports of its own (`servers.ts`). Nothing has
to be running before, and nothing here reads your `.env` files.

`bun e2e -g "sync"` runs one test and `bun e2e:ui` opens Playwright's interface. A failed test leaves
a trace in `dist/`; open it with `bunx playwright show-trace <file>`.

## Tests

`tests/web` covers one flow per file against the production build, and `sync.e2e.ts` uses two
browsers and the real sync server. `tests/native` opens the web build of the Expo app and creates a
habit: it runs the same screens, navigation and store as a phone, but not the native storage,
notifications or haptics.

To add a test, create `tests/web/<flow>.e2e.ts` and start from `openEmpty` or `openSample` of
`app.ts`. They set the clock to a fixed day (`NOW`), in English and in the São Paulo time zone.

- Find elements by role, label or text. Add a `data-testid` only when there is no other way.
- Never use `force`: it skips the wait for animations. For a visually hidden radio or checkbox, click
  the text of its label, as a person does.
- To test a change made right before the page closes, use `reloadRightAfter`: it stops the clock, so
  the app's regular write (200 ms later) never runs.
- The suffix is `.e2e.ts`, never `.test.ts`, so `bun test` does not pick the files up.
- If a test finds a bug, fix the app or open an issue. Do not bend the test.

## Screenshots

`screens/manifest.json` lists each screen with its route, its state and its files:
`screens/<set>/<id>.png`. Other tools refer to the `id`, so rename one with care.

Every combination of viewport, theme and language would be about 880 pictures that mostly repeat
each other. There are four sets instead:

| Set | Screens |
| --- | --- |
| `desktop-en-light` (1440×900) | all |
| `mobile-pt-BR-dark` (390×844) | all |
| `desktop-pt-BR-dark` | the ones marked `variants` |
| `mobile-en-light` | the ones marked `variants` |

The two full sets differ in language and theme, so every screen appears once in each language, theme
and viewport. The variants show the main layouts in the other language and theme: Portuguese is longer
and breaks lines that English does not.

A page is as tall as its content; a dialog or a menu keeps the size of the window.

To add a screenshot, add an entry to `capture/screens.ts` (`open` has the clicks that lead to the
state), run `bun capture` and look at the picture. The command deletes files that left the list, and
fails if one is missing. To work on a single screen, use `bun capture -g "<id>"`.

Two runs on the same machine give the same bytes: the clock, the sample data and the time zone are
fixed, animations are off, and each picture waits for the fonts and for two equal frames. Another
machine can have another emoji font, which changes the pixels. For that reason CI does not run the
capture, and it is best to take all the pictures again on the same machine.

Not captured, because the local server has no email, Google sign-in, billing or AI model: password
reset, email confirmation, the paid plan and its notices, and AI suggestions. The sample data has no
photos, so the photo viewer is missing too.

### The Android app

`screens/native-en-light` and `screens/native-pt-BR-dark` have every screen of the Android app that
needs no account. `screens/native-manifest.json` describes them like `manifest.json` does the web. A
screen that exists on both has the same `id`, so `native-en-light/today.png` and
`mobile-en-light/today.png` show the same thing: same sample data, same day, same 390 px width.

They come from the standalone APK (package `dev.andeen.atomic`) on an Android emulator, driven by
`agent-device`. `bun capture` does not touch them, and CI does not take them.

1. Install the APK of the `android-preview` release on an emulator with nothing else on it. **The
   capture erases the app's data.** The current pictures are from `atomic-a3b8f91.apk`, on a Pixel 7
   with Android 16 (API 36).
2. Run, in `apps/e2e`, with `adb` in the `PATH`:

   ```bash
   AGENT_DEVICE=<path to agent-device> bun capture/native.ts native-en-light
   AGENT_DEVICE=<path to agent-device> bun capture/native.ts native-pt-BR-dark
   ```

   Each set takes about 40 minutes. To take some screens only, add a regular expression for the ids:
   `bun capture/native.ts native-en-light '^habit-'`.
3. Look at every picture. The cards of the app can stop on top of each other after a launch: take
   that screen again, or accept it as what the app shows.

`capture/native.ts` has the list of screens and the taps that lead to each. While it runs, the
emulator has a window 390 dp wide, the clock of the web captures, the language and the theme of the
set, and a status bar without notifications. The window has 2 px per dp and the picture is scaled
down to 390 px, because at 1 px per dp the app cuts the last word of some texts. One case is left:
`not-found` in Portuguese says "Página não encontrada" at the emulator's own size. For a page, the
window grows until nothing scrolls, up to 2,350 dp; a taller page is several shots joined. The app
opens once to measure a page and once more to take the picture. At the end, the window, the clock and
the status bar go back to normal; the language and the theme stay as they were in the last set. The
animations stay on, because with them off the cards of Today overlap. For the same reason the script
folds and opens the principle card of Today, which puts the cards back in place.

When the app opens with "Atomic couldn't save on this device", the script says so and opens it again.

What differs from the web set:

- `palette`, `shortcuts` and `habits-archived-empty` do not exist on the phone app.
- `auth-error` and everything after signing in need a server.
- `habit-day-entries`, `identity-menu`, `identity-evidence`, `journal-filter-habit` and
  `settings-demo` exist only here.
- The emulator has a hardware keyboard, so the on-screen one never shows.
