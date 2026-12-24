# Play Console answers: data safety, content and policies

Draft answers for the Play Console forms under *Policy and programs → App content*, taken from
[`reference/privacy`](https://atomic-habits-docs.vercel.app/reference/privacy/) and the code. The
owner reviews and submits each form; Google holds the developer to what it says.

## Privacy policy

Play needs a public URL. The docs' privacy page is the technical basis, not the policy itself
(it says so), so the policy is a page of its own that names the operator of Atomic Cloud as the
controller. [`privacy-policy.md`](privacy-policy.md) is a draft. The same URL goes in the server's
`PRIVACY_URL`, which the apps link to.

## Data safety

**Does the app collect or share user data?** Yes (only when the user creates an account; without
one nothing leaves the device).

**Is all collected data encrypted in transit?** Yes (HTTPS).

**Can users request deletion?** Yes: *Delete account* in the app, and the web page below.

**Account deletion URL** (required for apps with accounts):
`https://atomic-habits-docs.vercel.app/guides/account/#your-data` (or a page on the final domain
that explains the same steps).

| Data type (Play's names) | Collected | Shared | Optional | Purpose |
| --- | --- | --- | --- | --- |
| Personal info → Name | Yes | No | Yes (account is optional) | Account management |
| Personal info → Email address | Yes | No | Yes | Account management, app functionality (verification and password reset) |
| Photos and videos → Photos | Yes | No | Yes (photo backup switch) | App functionality (backup and sync) |
| App activity → Other user-generated content (habits, tasks, journal, trackers) | Yes | No | Yes | App functionality (backup and sync) |
| App info and performance | No | — | — | — |
| Device or other IDs | No | — | — | — |
| Location | No | — | — | — |
| Financial info | No (Play builds show the plan status only, no checkout) | — | — | — |

Notes for the form:

- **Shared:** No. Railway, Turso, Cloudflare, Resend and Google sign-in act as processors for
  the operator, which Play does not count as sharing.
- **Ephemeral processing:** not applicable; synced data is stored.
- The server keeps the IP address and a device label of signed-in sessions for the device list
  (expires after 30 days without use). Play has no separate data type for IP addresses used this
  way; it is not used for location.
- No ads, no analytics SDK, no tracking. Google Sign-In only runs when the user taps it.

## Ads

No, the app does not contain ads.

## App access

Everything works without an account ("Explore with sample data" on the first screen loads demo
data). If the reviewer should see sync, give them a test account on Atomic Cloud in this form.

## Content rating (IARC questionnaire)

Category: *Utility, productivity, communication or other*. No violence, sexual content, profanity,
drugs, gambling or user-to-user interaction (data is private to the account). Expected rating:
Everyone / Livre.

## Target audience

18+ (or 13+). Not designed for children, so the Families policy does not apply.

## Other declarations

- **Health apps:** the app is a habit tracker, not a medical or health-service app. Answer that it
  does not offer health features covered by the declaration, unless Play's current wording puts
  habit trackers in scope.
- **Financial features:** none.
- **Government apps:** no.
- **News app:** no.
- **Permissions:** the libraries add `CAMERA`, `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED` and
  storage permissions capped at Android 12 (`maxSdkVersion 32`). There is no `READ_MEDIA_IMAGES`
  (photos come from the system photo picker), so the photo and video permissions declaration
  does not apply. Check the list Play shows for the uploaded bundle anyway.
