# e2e

End-to-end tests of the apps, and versioned screenshots of every web screen, with
[Playwright](https://playwright.dev).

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
photos, so the photo viewer is missing too. The native app is not captured.
