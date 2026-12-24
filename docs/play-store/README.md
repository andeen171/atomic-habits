# Google Play release kit

Everything the Play Console asks for, ready to paste or upload, and the steps to put Atomic in
internal or closed testing (TTK-1233).

| File | What it is |
| --- | --- |
| [`listing.en-US.md`](listing.en-US.md), [`listing.pt-BR.md`](listing.pt-BR.md) | App name, short and full description, release notes |
| [`data-safety.md`](data-safety.md) | Answers for *App content*: data safety, ads, app access, content rating, target audience |
| [`privacy-policy.md`](privacy-policy.md) | Privacy policy draft (Play needs a public URL) |
| `graphics/icon-512.png` | App icon, 512 × 512 |
| `graphics/<locale>/feature-graphic.png` | Feature graphic, 1024 × 500 |
| `graphics/<locale>/phone/*.png` | 7 phone screenshots, 1080 × 1920 (9:16) |

The screenshots come from the mobile app's web export with *Explore with sample data*, at 360 × 640
and 3× density, light theme except the habit detail and Insights (dark). To redo them after a UI
change: `npx expo export --platform web` in `apps/native`, serve the output with a single-page
fallback, and capture the same routes (`/`, `/habits`, `/habit/demo-habit-read`, `/insights`,
`/tasks`, `/journal`, `/identity`) with Playwright.

The listing leaves the book's title out of the app name and descriptions on purpose: Play rejects
metadata that uses another work's name in a way that suggests an endorsement.

## Signing: the upload key

Play builds are signed with **our own upload key**, the same `ANDROID_KEYSTORE_*` repository
secrets that `android.yml` already reads ([`deploy/railway.md` §5](../../deploy/railway.md)).
With Play App Signing (the default for new apps) Google re-signs the app with its own app signing
key, so:

- keep the keystore and its passwords in a password manager: Google can reset a lost **upload**
  key, but only after a support request;
- the Google sign-in Android OAuth client needs **both** SHA-1 fingerprints: the upload key's
  (printed in every release run's summary) and the app signing key's (Play Console → *Test and
  release → App integrity*). Add the second as another Android client for `dev.andeen.atomic`
  and append its id to the server's `GOOGLE_CLIENT_IDS`;
- an APK sideloaded from `android-preview` and the Play build cannot update each other (different
  signatures). Testers uninstall the preview once.

EAS Build (`eas.json` → `production`) stays available as an alternative, but then EAS holds the
key; this kit uses the GitHub workflow so the key and builds stay in this repository's setup.

## Steps (owner)

1. **Server first.** `ATOMIC_SERVER_URL` must be the final `https://sync.<domain>`: release builds
   bake it in, and changing it later means a new build for everyone. The workflow refuses to run
   without it.
2. **Upload key.** Create the keystore and add the four `ANDROID_KEYSTORE_*` secrets
   (`deploy/railway.md` §5).
3. **Bundle.** *Actions → Android release (Play Store) → Run workflow*. Leave `version_code`
   empty to use the run number, or give one higher than the last upload. Download the
   `atomic-<version>-<code>` artifact (.aab). Bump `expo.version` in `apps/native/app.json` for
   a new version name.
4. **Play Console account.** A developer account (a one-time fee, US$25 at the time of writing, and identity verification).
   Personal accounts created after November 2023 must, at the time of writing, run a **closed test with at least 12
   testers for 14 days** before they can apply for production; internal testing has no such wait.
5. **Create the app:** name `Atomic: Habits & Journal`, default language, *App*, *Free*.
6. **App content:** fill the forms from [`data-safety.md`](data-safety.md), with the privacy
   policy URL and the account deletion URL.
7. **Store listing:** paste from the listing files, upload `icon-512.png`, the feature graphic and
   the phone screenshots, for en-US and pt-BR. Category: *Productivity*.
8. **Release:** *Test and release → Testing → Internal testing* (or *Closed testing*) → *Create
   release* → upload the .aab → release notes from the listing file → add testers → roll out.
9. **Google sign-in:** add the app signing key's SHA-1 (step above) before testers try "Continue
   with Google".

Done when the app is in internal or closed testing (TTK-1233).
