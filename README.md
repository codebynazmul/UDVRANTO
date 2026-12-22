# UDVRANTO Studio Website

## How to add a new app

1. **Add image assets** in `public/apps/<slug>/` (square app icon, plus optional screenshots).
2. **Add one app object** to the `APPS` array in `src/data/apps.ts` using a permanent lowercase hyphenated `slug`, `platform: "Android"`, and `privacyUrl: "https://privacy.udvranto.com/<slug>"`.
3. **Run the build check** (`npm run check:apps` or `npm run build`). Routes (`/apps`, `/apps/<slug>`), `sitemap.xml`, metadata, and JSON-LD update automatically with no additional code changes.

## Pre-publish checklist

Before switching an app's `status` to `"live"` and deploying:

- [ ] Real Google Play Store URL (`https://play.google.com/store/apps/details?id=...`) is filled in for `playStoreUrl`.
- [ ] App icon and any desired screenshots are added in `public/` and referenced in `src/data/apps.ts`.
- [ ] `privacyUrl` (`https://privacy.udvranto.com/<slug>`) opens cleanly in a new tab with the live privacy policy.
- [ ] No `"TODO"` placeholder text remains in any field (`npm run build` will fail automatically if a `live` app still contains `"TODO"`).
- [ ] Load `/apps` and `/apps/<slug>` in an incognito browser window (and test an unknown slug like `/apps/does-not-exist` to verify the 404 page).

---

# note for masud ibn musa

##
1. have to add cloudflare i am not a robot checkbox
2. add an ai assistant

## Recruitment administration

Provision the initial Founder through the deployment environment by setting
`RECRUITMENT_ADMIN_PASSWORD` to a strong, unique password and
`RECRUITMENT_ADMIN_EMAIL` to the Founder’s email address. Sign in at
`/admin/recruitment` and create individual staff accounts from the Team tab.
Existing administrator accounts can still sign in with their stored credentials.

### Recruitment storage

Set `RECRUITMENT_DATABASE_URL` to a PostgreSQL connection string in local
development and all production workers. Use the same database across workers
and give the service account permission to create the recruitment tables on
first access. Applications, private CVs, and sessions live in that database.
Use a pooled connection string for serverless deployments and include the
database in the deployment’s backups.

To migrate an existing file-backed deployment, stop writes and back up its
`.data/recruitment` directory (or its former temporary storage directory).
On a trusted host, set `RECRUITMENT_LEGACY_DIR` to the backup directory and
start the app against the new, empty PostgreSQL database. Request `/careers`
to import the records and CVs in one transaction. Verify the imported records,
then remove `RECRUITMENT_LEGACY_DIR` and start the new deployment. If a listed CV
is missing, import fails and the database is left ready for a corrected retry.
Existing sign-ins expire during the migration and staff sign in again.

Schedule a daily GET request to `/api/recruitment/maintenance` with
`Authorization: Bearer <CRON_SECRET>` and set the same `CRON_SECRET` on the
deployment. This purges expired applications and their CVs when the site is
idle. Recruitment reads also purge expired records before serving them.

The public upload limit is 4 MiB per CV. Optional per-client request limits
use `TRUSTED_CLIENT_IP_HEADER` only when your ingress overwrites that header
with the client IP before forwarding requests. Shared limits still apply
when the header is unset.

### Verification

Run `npm run lint`, `npm run check:types`, and `npm run build` before release.
To test the built recruitment API, set `TEST_RECRUITMENT_DATABASE_URL` to a
disposable PostgreSQL database and run `npm run test:recruitment` after the build.
The test runner starts the standalone app on loopback with synthetic data and
creates and drops its own schema.

## Site assistant

Set `GEMINI_API_KEY` on the server to enable live replies. The assistant uses
`gemini-3.5-flash-lite` by default. Set `GEMINI_MODEL` only if the deployment
needs a different primary model. Live replies use the same PostgreSQL
connection as the shared request limiter. If Gemini or the limiter is
unavailable, the widget can still show basic help about services and contacting
the studio.

Greetings and a few common questions get fixed replies from `src/lib/chat-help.ts`
without a Gemini call. Run `npm run test:chat` after changing them.

If live chat requests return `cf-mitigated: challenge`, look up the matching
request in Cloudflare Security Events. An interstitial challenge returns HTML
where the widget expects a text stream. For browser API traffic that needs a
challenge, use [Turnstile pre-clearance](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/)
and retain request rate limits. On Vercel, verify that the Git commit author is
connected to a member of the project team so production deploys can run.
Developed by Udvranto Studio.
