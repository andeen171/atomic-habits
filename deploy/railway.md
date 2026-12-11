# Atomic Cloud on Railway + Turso

A managed alternative to the Oracle VM recipe in [README.md](README.md): no server to patch, about
**US$5 a month** (Railway Hobby, which includes US$5 of usage) plus the domain. The database lives
in Turso, photos in Cloudflare R2, and nothing is written to the container's disk, so the Railway
service needs **no volume**.

| Piece | Where | Cost |
| --- | --- | --- |
| Server | Railway, one service built from `apps/server/Dockerfile` | Hobby plan, US$5/month including US$5 of usage |
| Database | Turso (libSQL), with its own point-in-time restore | Free plan (restore window: the last 24 hours) |
| Photos | Cloudflare R2 bucket | 10 GB free, then US$0.015/GB-month |
| Email | Resend | Free tier (100/day) |
| Web app | Vercel (the `atomic-habits-web` project) | Free |
| DNS | Cloudflare | Free |
| Uptime | UptimeRobot on `/healthz` | Free |
| AI beta | Off at first (the local model needs ~1 GB of RAM) | — |

Not used here: the Oracle VM, Caddy (Railway terminates TLS), Litestream and its backup bucket
(Turso keeps its own history), `backup.sh` and `restore.sh` (they work on a local SQLite file).

## 1. Accounts (owner)

1. **Domain** with DNS on Cloudflare. The API will be `sync.<domain>`, the web app `app.<domain>`.
2. **Turso.** Create a database in the region closest to the Railway region you pick, then a
   token for it: `turso db create atomic` and `turso db tokens create atomic`. The URL looks like
   `libsql://atomic-<org>.turso.io`.
3. **Cloudflare R2.** One bucket (`atomic-blobs`) and one R2 API token with *Object Read & Write*
   on that bucket only. Endpoint: `https://<account-id>.r2.cloudflarestorage.com`.
4. **Resend.** Verify `<domain>` as a sending domain (SPF and DKIM records in Cloudflare) and
   create an API key with *Sending access* only. Without email there is no account verification
   and no password reset.
5. **Google sign-in** (optional). OAuth client ids in Google Cloud: a *Web application* with the
   JavaScript origin `https://app.<domain>`, and an *Android* client for package
   `dev.andeen.atomic` with the **SHA-1 of the release key** (step 5 below), not the debug key.
6. **Railway.** Hobby plan.

## 2. The Railway service

1. *New project → Deploy from GitHub repo →* this repository. Keep the **root directory** at the
   repository root: the image needs `packages/core` too.
2. In the service's **Variables**, add `RAILWAY_DOCKERFILE_PATH=apps/server/Dockerfile` so Railway
   builds the server image (Railway reads this variable; see its Dockerfile docs).
3. In **Settings**:
   - *Healthcheck path*: `/healthz` (200 while the database answers);
   - *Watch paths*: `apps/server/**`, `packages/core/**`, `bun.lock`, `package.json`, so a change
     to the web or native app does not redeploy the server;
   - *Replicas*: **1**. Rate limits and the AI queue live in memory, so more replicas would each
     keep their own;
   - *Networking*: generate a domain first to test, then add the custom domain `sync.<domain>`
     and create the `CNAME` that Railway shows in Cloudflare (**DNS only**, grey cloud).
4. No volume: with Turso and `BLOB_STORAGE=s3` the container writes nothing that must survive a
   redeploy.

## 3. Variables

Generate the secrets with `openssl rand -base64 32` (auth) and `openssl rand -hex 32` (metrics).
Every optional feature switches on only when all of its variables are set, and the server stops at
start-up, naming what is missing, when a feature is half configured.

```dotenv
RAILWAY_DOCKERFILE_PATH=apps/server/Dockerfile
NODE_ENV=production
# PORT is set by Railway; the server reads it.

DATABASE_URL=libsql://atomic-<org>.turso.io
DATABASE_AUTH_TOKEN=<turso token>

BETTER_AUTH_SECRET=<openssl rand -base64 32>
BETTER_AUTH_URL=https://sync.<domain>
APP_WEB_URL=https://app.<domain>
CORS_ORIGINS=https://app.<domain>
# Railway's edge puts the caller's address in X-Real-IP (Railway docs, public networking).
CLIENT_IP_HEADER=x-real-ip
METRICS_TOKEN=<openssl rand -hex 32>
PRIVACY_URL=<page>
TERMS_URL=<page>

EMAIL_PROVIDER=resend
RESEND_API_KEY=<key>
EMAIL_FROM=Atomic <no-reply@<domain>>

BLOB_STORAGE=s3
S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
S3_BUCKET=atomic-blobs
S3_ACCESS_KEY_ID=<r2 key id>
S3_SECRET_ACCESS_KEY=<r2 secret>
S3_REGION=auto

# Optional, once the client ids exist: web first, then Android.
GOOGLE_CLIENT_IDS=<web id>,<android id>
```

Leave `AI_*` and `STRIPE_*` unset: AI stays off and everyone gets `DEFAULT_PLAN` (Pro) while
billing is off. Migrations run on every start.

## 4. Check it

```bash
curl -s https://sync.<domain>/healthz            # {"ok":true,"db":"ok",...}
curl -s https://sync.<domain>/trpc/meta | head -c 400
```

Then sign up from the web app, confirm the verification email arrives, and upload a photo (it
should appear under `u/<userId>/` in the R2 bucket).

## 5. Point the apps at it

Only after `sync.<domain>` answers: release builds bake this URL in, so changing it later means
new builds for everyone.

- **GitHub** → *Settings → Secrets and variables → Actions → Variables*:
  `ATOMIC_SERVER_URL=https://sync.<domain>` (the Android and desktop workflows read it).
- **Vercel** (`atomic-habits-web`): `VITE_SERVER_URL=https://sync.<domain>`, then add the custom
  domain `app.<domain>`.
- **Android release key.** Create it once and keep a copy in your password manager; an APK signed
  with another key cannot update the installed app:

  ```bash
  keytool -genkeypair -v -keystore atomic-release.jks -alias atomic \
    -keyalg RSA -keysize 4096 -validity 10000
  base64 -w0 atomic-release.jks   # → ANDROID_KEYSTORE_BASE64
  ```

  Repository **secrets**: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`,
  `ANDROID_KEY_ALIAS` (`atomic`), `ANDROID_KEY_PASSWORD`. The next *Android APK* run prints the
  key's SHA-1 (public) for the Google Android client. Phones with a preview signed by the debug
  key must uninstall it once before installing the new one.

## 6. Uptime and restore

- UptimeRobot keyword monitor on `https://sync.<domain>/healthz`, keyword `"ok":true`, alert when
  missing (see README §6).
- Restore drill: in Turso, restore the database to a point a few minutes back into a **new**
  database (`turso db create atomic-restore --from-db atomic --timestamp 2027-01-01T00:00:00Z`;
  the free plan reaches back 24 hours, paid plans further), point a second
  Railway environment at it, and check `/healthz` and a sign-in. The live database is never
  touched.
